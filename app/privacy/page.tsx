import Link from "next/link";

import ToolHeader from "@/components/ToolHeader";
import { pageMetadata } from "@/lib/seo";

const UPDATED = "21 December 2026";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "JhatpatEdit's privacy policy: your photos, signatures and PDFs are processed in your own browser and are never uploaded, stored or shared. No accounts, no cookies, no tracking.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <ToolHeader back={false} title="Privacy Policy" lede={`How JhatpatEdit handles your files and data. Last updated ${UPDATED}.`} />
      <div className="container">
        <article className="legal">
          <div className="legal-summary">
            <h2>The short version</h2>
            <ul>
              <li>
                <strong>Your files never leave your device.</strong> Photos, signatures and PDFs are processed inside your browser. They are never uploaded to us or to anyone else.
              </li>
              <li>
                <strong>We store nothing about you.</strong> No accounts, no sign-up, no cookies, no tracking or advertising scripts.
              </li>
              <li>
                <strong>Your browser enforces this.</strong> Our security settings tell the browser to block connections to any other server while you use the tools.
              </li>
            </ul>
          </div>

          <h2>1. Who we are</h2>
          <p>
            JhatpatEdit (<strong>www.jhatpatedit.in</strong>) is an independent website offering free tools to edit photos and signatures, remove backgrounds, convert images to
            PDF, and merge or compress PDFs. It is not a government website and is not affiliated with any exam, recruitment body or government department.
          </p>

          <h2>2. Your files</h2>
          <p>
            When you choose a file in any of our tools, it is opened and processed by your own browser on your own phone or computer. This includes cropping, resizing,
            compressing, background removal (which uses an AI model that runs on your device) and creating, merging or compressing PDFs.
          </p>
          <ul>
            <li>Your files are <strong>not uploaded</strong> to our servers or to any third party.</li>
            <li>Your files, file names and file details (such as photo metadata) are <strong>not stored, logged, viewed or shared</strong> by us.</li>
            <li>Results exist only in your browser&apos;s memory until you download them. Closing or reloading the page removes them.</li>
          </ul>
          <p>
            You can check this yourself: open your browser&apos;s developer tools (press F12), go to the <em>Network</em> tab and use any tool — you will see that your file is
            not sent anywhere.
          </p>

          <h2>3. Information we do not collect</h2>
          <p>We do not ask for, collect or store your name, email address, phone number, ID documents or any other personal details. There are no user accounts.</p>

          <h2>4. Cookies, storage and tracking</h2>
          <p>
            JhatpatEdit does not set cookies, does not use your browser&apos;s local storage, and does not include analytics, advertising or social-media tracking scripts. Our
            fonts and tool files (including the background-removal model) are served from our own website, so loading a page does not contact other companies.
          </p>

          <h2>5. Hosting and technical logs</h2>
          <p>
            The website is hosted by Vercel Inc. Like any web host, Vercel automatically processes basic technical information needed to deliver web pages — such as your IP
            address, browser type and the time of the request — for security and to keep the service running. This information is about page requests only; it never includes
            the files you process. It is handled under{" "}
            <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">
              Vercel&apos;s privacy policy
            </a>
            . We do not use it to identify you or for advertising.
          </p>

          <h2>6. Browser extensions</h2>
          <p>
            Extensions you install in your own browser can read the pages you visit, including ours. That is outside our control — if you are handling sensitive documents,
            you may prefer a private window with extensions turned off.
          </p>

          <h2>7. Children</h2>
          <p>JhatpatEdit does not knowingly collect information from anyone, including children, because it does not collect personal information at all.</p>

          <h2>8. Changes to this policy</h2>
          <p>
            If we change how JhatpatEdit works in a way that affects your privacy, we will update this page and the date at the top. We will never start uploading your files
            without clearly saying so first.
          </p>

          <h2>9. Contact</h2>
          <p>
            A contact address will be added here soon. Meanwhile, you can read more <Link href="/about">about JhatpatEdit</Link> or see{" "}
            <Link href="/#privacy">how we keep your files private</Link>.
          </p>
        </article>
      </div>
    </>
  );
}
