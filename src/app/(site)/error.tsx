"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="band narrow">
      <h1>Something went wrong</h1>
      <p>The page could not load. Please try again in a moment.</p>
      <p><button className="button" onClick={reset}>Try again</button></p>
    </section>
  );
}
