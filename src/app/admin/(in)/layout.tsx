import { Shell } from "@/components/admin/Shell";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/hotel";
export default async function InsideLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const { rows } = await (await db()).query("select count(*)::int as n from enquiries where status = 'new'");
  return <Shell owner={user.role === "owner"} name={user.name} fresh={rows[0].n}>{children}</Shell>;
}
