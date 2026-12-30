import { Shell } from "@/components/admin/Shell";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/hotel";
export default async function InsideLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const { rows } = await (await db()).query("select id, name, phone, item_name, count(*) over ()::int as n from enquiries where status = 'new' order by created_at limit 1");
  return <Shell owner={user.role === "owner"} name={user.name} fresh={rows[0]?.n ?? 0} next={rows[0] && { id: rows[0].id, name: rows[0].name, phone: rows[0].phone, about: rows[0].item_name || "General question" }}>{children}</Shell>;
}
