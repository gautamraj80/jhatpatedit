import Link from "next/link";

import Icon from "@/components/Icon";
import ToolHeader from "@/components/ToolHeader";
import { pageMetadata } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const metadata = pageMetadata({
  title: "Free Online Image & PDF Tools — Compress, Resize, Convert",
  description: "Free online tools to compress and resize images, remove backgrounds, convert images to PDF, and merge or compress PDFs. Everything runs in your browser — nothing is uploaded.",
  path: "/tools",
});

const GROUPS = [
  { key: "image", title: "Image tools" },
  { key: "pdf", title: "PDF tools" },
] as const;

export default function ToolsPage() {
  return (
    <>
      <ToolHeader back={false} title="All free tools" lede="Get photos, signatures and documents ready for any form. Every tool runs in your browser — nothing is uploaded." />
      <div className="container">
        {GROUPS.map((group) => (
          <section key={group.key} className="tools-group">
            <h2>{group.title}</h2>
            <div className="tools-grid">
              {TOOLS.filter((t) => t.group === group.key).map((tool) => (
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
        ))}
      </div>
    </>
  );
}
