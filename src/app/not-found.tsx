import Link from "next/link";
export default function NotFound() {
  return (
    <main className="band narrow">
      <h1>Page not found</h1>
      <p>The page may have moved, or the address may have a typing mistake.</p>
      <p><Link className="button" href="/">Go to the home page</Link></p>
    </main>
  );
}
