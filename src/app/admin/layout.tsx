import type { Metadata } from "next";
import "./admin.css";
export const metadata: Metadata = { title: { default: "Admin", template: "%s | Danfe admin" }, robots: { index: false, follow: false } };
// Sets the dark or light theme before anything is painted.
const theme = `try{var t=localStorage.getItem("danfe-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin"><script dangerouslySetInnerHTML={{ __html: theme }} /><div className="backdrop" aria-hidden="true" />{children}</div>;
}
