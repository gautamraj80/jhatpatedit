import Link from "next/link";

import Icon from "@/components/Icon";
import { PrivacyExplainer, PrivacyPromise } from "@/components/Privacy";

import ImageEditor from "@/components/tools/ImageEditor";

const MORE_TOOLS = [
  { href: "/tools/remove-background", icon: "image" as const, title: "Remove background", text: "White or transparent background for passport photos — or clean up a signature or handwritten page." },
  { href: "/tools/images-to-pdf", icon: "file" as const, title: "Images to PDF", text: "Combine as many photos or scans as you like into one PDF." },
  { href: "/tools/pdf-merge", icon: "merge" as const, title: "Merge PDFs", text: "Combine certificates and mark sheets into one PDF, in the order you choose." },
  { href: "/tools/pdf-compress", icon: "compress" as const, title: "Compress PDF", text: "Shrink scanned documents so they fit the upload limit." },
];

export default function HomePage() {
  return (
    <>
      <section className="page-header tool-home-header">
        <div className="container tool-header">
          <div>
            <p className="eyebrow">Photo &amp; signature editor · free · no sign-up</p>
            <h1>
              Form-ready photos, <em>jhatpat.</em>
            </h1>
            <p className="page-lede">Crop, adjust and compress your photo, signature or thumb impression to the exact size a form asks for — then compare before and after.</p>
          </div>
          <PrivacyPromise dark />
        </div>
      </section>

      <div className="container">
        <ImageEditor />

        <section className="section">
          <div className="section-head">
            <div>
              <h2>More free tools</h2>
              <p>All of them run entirely in your browser.</p>
            </div>
          </div>
          <div className="tools-grid tools-grid-2">
            {MORE_TOOLS.map((tool) => (
              <Link key={tool.href} href={tool.href} className="tool-card">
                <span className="tool-icon">
                  <Icon name={tool.icon} size={22} />
                </span>
                <h3>{tool.title}</h3>
                <p>{tool.text}</p>
                <span className="link-arrow">
                  Open tool <Icon name="arrow" size={15} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <PrivacyExplainer />
      </div>
    </>
  );
}
