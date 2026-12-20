import Link from "next/link";

import Icon from "./Icon";

/** Full-width strip under the header on every page: the first thing people read. */
export function PrivacyBar() {
  return (
    <div className="privacy-bar" role="note" aria-label="Privacy">
      <div className="privacy-bar-inner">
        <span className="privacy-bar-icon" aria-hidden="true">
          <Icon name="lock" size={16} />
        </span>
        <p>
          <strong>Your files never leave your device.</strong> <span>Nothing is uploaded. Nothing is stored.</span>
        </p>
        <Link href="/#privacy" className="privacy-bar-link">
          How?
        </Link>
      </div>
    </div>
  );
}

const PROMISES = ["No upload", "No storage", "No sign-up"];

/** Large promise card for page headers. */
export function PrivacyPromise({ dark = false }: { dark?: boolean }) {
  return (
    <aside className={dark ? "privacy-promise privacy-promise-dark" : "privacy-promise"} aria-label="Privacy promise">
      <span className="privacy-promise-icon" aria-hidden="true">
        <Icon name="lock" size={26} />
      </span>
      <div>
        <strong className="privacy-promise-title">100% private</strong>
        <p>Your files are processed in your own browser and never sent to any server.</p>
        <ul>
          {PROMISES.map((item) => (
            <li key={item}>
              <Icon name="check" size={15} /> {item}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

const STEPS = [
  { icon: "upload" as const, title: "You choose a file", text: "It is opened inside this browser tab — it is not sent anywhere." },
  { icon: "zap" as const, title: "Your device does the work", text: "Cropping, compressing, background removal and PDFs all run on your phone or computer." },
  { icon: "download" as const, title: "You download the result", text: "Close the tab and everything is gone. We never see, keep or store your files." },
];

/** Home-page section explaining how files stay private, with a way to check it. */
export function PrivacyExplainer() {
  return (
    <section id="privacy" className="section privacy-explainer">
      <div className="privacy-explainer-head">
        <span className="privacy-promise-icon" aria-hidden="true">
          <Icon name="lock" size={26} />
        </span>
        <div>
          <p className="eyebrow">Privacy</p>
          <h2>How we keep your files private</h2>
          <p>Your photos, signatures and documents never leave your device. There is no upload, no server storage and no account.</p>
        </div>
      </div>
      <ol className="privacy-steps">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <span className="privacy-step-number">{index + 1}</span>
            <Icon name={step.icon} size={22} />
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      <p className="privacy-check">
        <strong>Don&apos;t just trust us — check it.</strong> Open your browser&apos;s developer tools (press F12), go to the <em>Network</em> tab, then use any tool.
        You will see no upload of your file.
      </p>
    </section>
  );
}
