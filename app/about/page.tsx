import Link from "next/link";

import Icon from "@/components/Icon";
import ToolHeader from "@/components/ToolHeader";
import { pageMetadata } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const metadata = pageMetadata({
  title: "About",
  description:
    "JhatpatEdit is a free, independent set of photo, signature and PDF tools made in India. Everything runs in your browser — your files are never uploaded.",
  path: "/about",
});

const PRINCIPLES = [
  { title: "Private by design", text: "Files are processed on your own device and never uploaded. Our security settings make the browser block connections to other servers." },
  { title: "Free, no sign-up", text: "No accounts, no watermarks, no limits on how many files you process." },
  { title: "Honest results", text: "We always show the real size of what you download. If a size limit can't be reached, we say so instead of pretending." },
  { title: "Made for real forms", text: "Sizes in pixels, cm, mm or inches, target sizes in KB, and presets for common photo and signature requirements." },
];

export default function AboutPage() {
  return (
    <>
      <ToolHeader back={false} title="About JhatpatEdit" lede="Quick, private tools to get photos, signatures and documents ready — jhatpat, which means “in a flash”." />
      <div className="container">
        <article className="legal">
          <h2>Why JhatpatEdit exists</h2>
          <p>
            Online application forms are strict: a photo of exactly 3.5 × 4.5 cm, a signature between 10 and 20 KB, all certificates in one PDF under 1 MB. Getting there
            usually means installing apps or uploading personal photos and ID documents to websites you know nothing about.
          </p>
          <p>
            JhatpatEdit does these jobs in a few seconds — and does them on <strong>your</strong> device, so your documents stay with you. It is an independent project made in
            India. It is not a government website and is not linked to any exam or recruitment body.
          </p>

          <h2>How it works</h2>
          <p>
            Every tool runs inside your web browser. When you choose a file, your browser opens it, edits it and creates the result — nothing is sent to a server. Even
            background removal uses an AI model that runs on your phone or computer. Read the full <Link href="/privacy">Privacy Policy</Link>.
          </p>
        </article>

        <section className="section">
          <div className="section-head">
            <h2>What we stand for</h2>
          </div>
          <ul className="principles">
            {PRINCIPLES.map((p) => (
              <li key={p.title}>
                <Icon name="check" size={20} />
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>Our tools</h2>
          </div>
          <ul className="about-tools">
            {TOOLS.map((tool) => (
              <li key={tool.href}>
                <Link href={tool.href}>
                  <Icon name={tool.icon} size={18} /> <strong>{tool.title}</strong>
                </Link>
                <span>{tool.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="section legal">
          <h2>Contact</h2>
          <p>A contact address will be added here soon.</p>
        </section>
      </div>
    </>
  );
}
