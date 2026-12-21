import Link from "next/link";

import { webAppJsonLd } from "@/lib/seo";

import Icon from "./Icon";

/**
 * Readable content under a tool: how-to steps plus a link to this tool's questions on /faq.
 * Also emits WebApplication JSON-LD so search engines know the page is a free web app.
 */
export default function ToolGuide({
  name,
  description,
  path,
  howToTitle,
  steps,
  faqId,
}: {
  name: string;
  description: string;
  path: string;
  howToTitle: string;
  steps: { title: string; text: string }[];
  faqId: string;
}) {
  return (
    <>
      <section className="section guide">
        <div className="section-head">
          <h2>{howToTitle}</h2>
          <Link href={`/faq#${faqId}`} className="link-arrow">
            Questions? Read the FAQ <Icon name="arrow" size={15} />
          </Link>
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

      {/* Structured data for search engines; contains only page text, never user data. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd({ name, description, path })).replace(/</g, "\\u003c") }} />
    </>
  );
}
