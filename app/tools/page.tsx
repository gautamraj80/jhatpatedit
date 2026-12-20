import Link from "next/link";

import Icon from "@/components/Icon";
import { PrivacyPromise } from "@/components/Privacy";

export const metadata = { title: "Free tools — JhatpatEdit" };

const TOOLS = [
  { href: "/", icon: "image" as const, title: "Photo & signature editor", text: "Crop, rotate, brighten and compress your photo, signature or thumb impression to the size the form asks for." },
  { href: "/tools/remove-background", icon: "image" as const, title: "Remove background", text: "White or transparent background for passport photos — or clean up a signature or handwritten page." },
  { href: "/tools/images-to-pdf", icon: "file" as const, title: "Images to PDF", text: "Combine as many photos or scans as you like into one PDF." },
  { href: "/tools/pdf-merge", icon: "merge" as const, title: "Merge PDFs", text: "Put certificates, mark sheets and ID proofs into one PDF in the right order." },
  { href: "/tools/pdf-compress", icon: "compress" as const, title: "Compress PDF", text: "Make scanned documents small enough for the upload limit." },
];

export default function ToolsPage() {
  return (
    <>
      <section className="page-header">
        <div className="container tool-header">
          <div>
            <h1>Free tools for your application</h1>
            <p className="page-lede">Get your documents ready for any recruitment form. Everything runs in your browser.</p>
          </div>
          <PrivacyPromise />
        </div>
      </section>
      <div className="container">
        <div className="tools-grid">
          {TOOLS.map((tool) => (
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
      </div>
    </>
  );
}
