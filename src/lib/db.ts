import { schema, sampleRooms } from "./schema.ts";

type Row = Record<string, any>;
export type Queryable = {
  query<T extends Row = Row>(text: string, params?: unknown[]): Promise<{ rows: T[] }>;
};
export type Database = Queryable & {
  transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T>;
  close(): Promise<void>;
};

async function openPostgres(url: string): Promise<Database> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 5 });
  pool.on("error", (e) => console.error("Database connection lost:", e.message));
  const transaction: Database["transaction"] = async (fn) => {
    const client = await pool.connect();
    try {
      await client.query("begin");
      const result = await fn(client as unknown as Queryable);
      await client.query("commit");
      return result;
    } catch (e) {
      await client.query("rollback").catch(() => {});
      throw e;
    } finally {
      client.release();
    }
  };
  // The lock stops two servers that start together from both creating tables.
  await transaction(async (tx) => {
    await tx.query("select pg_advisory_xact_lock(7264001)");
    await tx.query(schema + sampleRooms);
  });
  return { query: (text, params) => pool.query(text, params) as any, transaction, close: () => pool.end() };
}

export async function openLocal(dir?: string): Promise<Database> {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = await PGlite.create(dir);
  await db.exec(schema + sampleRooms);
  return {
    query: (text, params) => db.query(text, params) as any,
    transaction: (fn) => db.transaction((tx) => fn(tx as unknown as Queryable)) as any,
    close: () => db.close(),
  };
}

const store = globalThis as unknown as { hotelDb?: Promise<Database> };

export function getDb(): Promise<Database> {
  if (!store.hotelDb) {
    const url = process.env.DATABASE_URL;
    if (!url && process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL is not set. The site needs a Postgres database once it is online. See README.md.");
    }
    store.hotelDb = url ? openPostgres(url) : openLocal(".data");
    // Forget a failed connection so that the next visit tries again.
    store.hotelDb.catch(() => { store.hotelDb = undefined; });
  }
  return store.hotelDb;
}
