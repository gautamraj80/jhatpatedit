import Link from "next/link";

import { TOOLS } from "@/lib/tools";

import Icon from "./Icon";

const COLUMNS = [
  { title: "Image tools", links: TOOLS.filter((t) => t.group === "image").map((t) => ({ href: t.href, label: t.title })) },
  { title: "PDF tools", links: TOOLS.filter((t) => t.group === "pdf").map((t) => ({ href: t.href, label: t.title })) },
  {
    title: "JhatpatEdit",
    links: [
      { href: "/about", label: "About" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/tools", label: "All tools" },
    ],
  },
];

const FACTS = ["Free — no sign-up, no watermark", "Works on phones and computers", "Sizes in px, cm, mm or inches", "Presets are guides — check your form"];

const PROMISES = ["No upload", "No storage", "No sign-up"];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      {/* The promise, one last time, big enough to remember. */}
      <div className="footer-promise">
        <div className="footer-promise-inner">
          <span className="footer-promise-icon" aria-hidden="true">
            <Icon name="lock" size={24} />
          </span>
          <p className="footer-promise-text">
            Your files <em>never</em> leave your device.
          </p>
          <ul className="footer-promise-list" aria-label="Privacy">
            {PROMISES.map((item) => (
              <li key={item}>
                <Icon name="check" size={14} /> {item}
              </li>
            ))}
          </ul>
          <Link href="/#privacy" className="footer-promise-link">
            See how <Icon name="arrow" size={15} />
          </Link>
        </div>
      </div>

      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand" aria-label="JhatpatEdit home">
            <span className="brand-mark">
              <Icon name="zap" size={18} />
            </span>
            <span>
              Jhatpat<span className="brand-accent">Edit</span>
            </span>
          </Link>
          <p>Quick, private tools to get your photos, signatures and documents ready for any application form — right in your browser.</p>
        </div>

        <nav className="footer-cols" aria-label="Footer">
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h4>{column.title}</h4>
              <ul>
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4>Good to know</h4>
            <ul className="footer-facts">
              {FACTS.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} JhatpatEdit · Made in India · An independent tool, not affiliated with any exam or government body.
        </p>
        <a href="#top" className="footer-top">
          Back to top <Icon name="up" size={15} />
        </a>
      </div>

      <p className="footer-wordmark" aria-hidden="true">
        jhatpat.
      </p>
    </footer>
  );
}
