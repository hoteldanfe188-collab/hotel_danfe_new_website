// A template is made anew on every page change, so this short fade plays each time.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page">{children}</div>;
}
