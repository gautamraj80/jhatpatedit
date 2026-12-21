import Link from "next/link";

import Icon from "@/components/Icon";
import ToolHeader from "@/components/ToolHeader";
import { FAQ_GROUPS } from "@/lib/faqs";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "FAQ — Compress, Resize Photos & Signatures, Remove Background, PDF Tools",
  description:
    "Answers to common questions: how to compress an image to 20 KB or 50 KB, resize a photo in cm, make a passport photo with a white background, and compress or merge PDFs.",
  path: "/faq",
});

export default function FaqPage() {
  const allFaqs = FAQ_GROUPS.flatMap((group) => group.faqs);
  return (
    <>
      <ToolHeader back={false} title="Frequently asked questions" lede="Everything about resizing photos and signatures, compressing images, removing backgrounds and working with PDFs." />
      <div className="container faq-page">
        <nav className="faq-jump" aria-label="Jump to a tool">
          {FAQ_GROUPS.map((group) => (
            <a key={group.id} href={`#${group.id}`} className="chip">
              {group.title}
            </a>
          ))}
        </nav>

        {FAQ_GROUPS.map((group) => (
          <section key={group.id} id={group.id} className="faq-group">
            <div className="section-head">
              <h2>{group.title}</h2>
              <Link href={group.href} className="link-arrow">
                Open tool <Icon name="arrow" size={15} />
              </Link>
            </div>
            <div className="faq-list">
              {group.faqs.map((faq) => (
                <details key={faq.q} className="faq">
                  <summary>{faq.q}</summary>
                  <p>{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* FAQ structured data, so questions can appear as rich results in search. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(allFaqs)).replace(/</g, "\\u003c") }} />
    </>
  );
}
