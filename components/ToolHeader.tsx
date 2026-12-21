import Link from "next/link";

/** Standard header for a tool page: optional back link, the H1 (main search keywords) and a short lede. */
export default function ToolHeader({ title, lede, back = true }: { title: string; lede: string; back?: boolean }) {
  return (
    <section className="page-header">
      <div className="container">
        {back && (
          <Link href="/tools" className="back-link">
            ← All tools
          </Link>
        )}
        <h1>{title}</h1>
        <p className="page-lede">{lede}</p>
      </div>
    </section>
  );
}
