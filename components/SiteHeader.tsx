"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { TOOLS } from "@/lib/tools";

import Icon from "./Icon";

// Desktop bar. A link is active when the current path matches one of its paths.
const LINKS = [
  { href: "/", label: "Photo editor", match: ["/"] },
  { href: "/image-compressor", label: "Compress image", match: ["/image-compressor"] },
  { href: "/image-resizer", label: "Resize image", match: ["/image-resizer"] },
  { href: "/tools/remove-background", label: "Remove background", match: ["/tools/remove-background"] },
  { href: "/tools", label: "PDF & all tools", match: ["=/tools", "/tools/images-to-pdf", "/tools/pdf-"] },
];

// "=path" matches exactly, "/" matches only the home page, anything else matches as a prefix.
function isActive(pathname: string, match: string[]) {
  return match.some((m) => (m.startsWith("=") ? pathname === m.slice(1) : m === "/" ? pathname === "/" : pathname.startsWith(m)));
}

// Phone menu: every tool, grouped, plus the info pages.
const MENU_GROUPS = [
  { title: "Image tools", links: TOOLS.filter((t) => t.group === "image") },
  { title: "PDF tools", links: TOOLS.filter((t) => t.group === "pdf") },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close when the page changes.
  useEffect(() => setOpen(false), [pathname]);

  // While open: Esc closes it, and the page behind doesn't scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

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
            <Link key={link.label} href={link.href} className={isActive(pathname, link.match) ? "nav-link active" : "nav-link"}>
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name={open ? "x" : "menu"} size={24} />
        </button>
      </div>

      {open && <div className="menu-backdrop" aria-hidden="true" onClick={() => setOpen(false)} />}
      <nav id="mobile-menu" className={open ? "mobile-menu open" : "mobile-menu"} aria-label="Tools" hidden={!open}>
        {MENU_GROUPS.map((group) => (
          <div key={group.title} className="mobile-menu-group">
            <p className="mobile-menu-title">{group.title}</p>
            {group.links.map((tool) => (
              <Link key={tool.href} href={tool.href} className={pathname === tool.href ? "mobile-menu-link active" : "mobile-menu-link"} onClick={() => setOpen(false)}>
                <span className="mobile-menu-icon">
                  <Icon name={tool.icon} size={18} />
                </span>
                <span>
                  <strong>{tool.title}</strong>
                  <small>{tool.text}</small>
                </span>
              </Link>
            ))}
          </div>
        ))}
        <div className="mobile-menu-footer">
          <Link href="/faq" onClick={() => setOpen(false)}>
            FAQ
          </Link>
          <Link href="/about" onClick={() => setOpen(false)}>
            About
          </Link>
          <Link href="/privacy" onClick={() => setOpen(false)}>
            Privacy Policy
          </Link>
        </div>
      </nav>
    </header>
  );
}
