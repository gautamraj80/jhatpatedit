import { faqJsonLd, webAppJsonLd, type Faq } from "@/lib/seo";

/**
 * Readable content under a tool: how-to steps and an FAQ. This is what search engines
 * understand a page by. Also emits JSON-LD (WebApplication + FAQPage) for rich results.
 */
export default function ToolGuide({
  name,
  description,
  path,
  howToTitle,
  steps,
  faqs,
}: {
  name: string;
  description: string;
  path: string;
  howToTitle: string;
  steps: { title: string; text: string }[];
  faqs: Faq[];
}) {
  const jsonLd = [webAppJsonLd({ name, description, path }), faqJsonLd(faqs)];
  return (
    <>
      <section className="section guide">
        <div className="section-head">
          <h2>{howToTitle}</h2>
        </div>
        <ol className="guide-steps">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="guide-step-number">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section guide">
        <div className="section-head">
          <h2>Frequently asked questions</h2>
        </div>
        <div className="faq-list">
          {faqs.map((faq) => (
            <details key={faq.q} className="faq">
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Structured data for search engines; contains only page text, never user data. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
