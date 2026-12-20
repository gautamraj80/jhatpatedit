"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import Icon from "./Icon";

const LINKS = [
  { href: "/", label: "Photo editor", exact: true },
  { href: "/tools/remove-background", label: "Remove background" },
  { href: "/tools/images-to-pdf", label: "Images to PDF" },
  { href: "/tools/pdf-merge", label: "Merge PDF" },
  { href: "/tools/pdf-compress", label: "Compress PDF" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand" aria-label="JhatpatEdit home">
          <span className="brand-mark">
            <Icon name="zap" size={18} />
          </span>
          <span>
            Jhatpat<span className="brand-accent">Edit</span>
          </span>
        </Link>
        <nav aria-label="Main" className="nav">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={(link.exact ? pathname === link.href : pathname.startsWith(link.href)) ? "nav-link active" : "nav-link"}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
