import type { Metadata } from "next";
import { AddUserForm, LinkForm } from "@/components/admin/TeamForms";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/hotel";
import { removeUser } from "../actions";
export const metadata: Metadata = { title: "Team" };
export default async function Team() {
  const me = await requireUser("owner"), { rows } = await (await db()).query("select id, name, email, role from users order by id");
  return (
    <>
      <div className="head"><h1>Team</h1></div>
      <div className="two">
        <div className="glass panel flat"><ul className="items">{rows.map((u) => <li key={u.id} className="person"><div><strong>{u.name}</strong><small>{u.email}, {u.role === "owner" ? "owner" : "staff"}</small></div>{u.id !== me.id && <div className="buttons"><LinkForm id={u.id} /><details><summary>Remove</summary><form action={removeUser}><input type="hidden" name="id" value={u.id} /><button className="button red">Yes, remove {u.name}</button></form></details></div>}</li>)}</ul></div>
        <div className="glass panel"><h2>Add a person</h2><AddUserForm /></div>
      </div>
    </>
  );
}
