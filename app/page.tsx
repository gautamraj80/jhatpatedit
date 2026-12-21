import Link from "next/link";

import Icon from "@/components/Icon";
import { PrivacyExplainer } from "@/components/Privacy";
import ImageEditor from "@/components/tools/ImageEditor";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

const PATH = "/";
const DESCRIPTION =
  "Free online photo and signature resizer for application forms. Crop and resize to 3.5 × 4.5 cm or 200 × 230 px, compress to 20–50 KB, set DPI and compare before and after — nothing is uploaded.";

export const metadata = pageMetadata({
  title: "Photo & Signature Resizer for Online Forms — Resize to 20–50 KB, 3.5 × 4.5 cm",
  description: DESCRIPTION,
  path: PATH,
  keywords: ["photo resizer", "signature resizer", "passport size photo", "resize photo to 50kb", "resize signature 20kb", "photo resize in cm", "photo for online form"],
});

const MORE_TOOLS = TOOLS.filter((tool) => tool.href !== "/");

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
          <div className="tools-grid">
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

        <ToolGuide
          name="JhatpatEdit Photo & Signature Editor"
          description={DESCRIPTION}
          path={PATH}
          howToTitle="How to resize a photo or signature for a form"
          steps={[
            { title: "Add your photo or signature", text: "Drop a JPG, PNG or WebP image, or pick one from your phone's gallery or camera." },
            { title: "Pick the form's size", text: "Choose a preset (passport photo, 3.5 × 4.5 cm, signature, thumb impression) or type your own size in px, cm, mm or inches and a maximum KB." },
            { title: "Crop, compare and download", text: "Drag the crop box, check the result in Compare, and download a file that matches the form's limits." },
          ]}
          faqs={[
            { q: "What size should a photo be for an online application form?", a: "Many Indian application forms ask for a passport-size photo of about 3.5 × 4.5 cm or 200 × 230 pixels, as a JPG of 20–50 KB. Requirements differ between forms, so always check your notification and type its exact size here." },
            { q: "How do I resize my signature to 10–20 KB?", a: "Choose the Signature preset (140 × 60 px, 10–20 KB), crop around the signature and download. For a photo of a signature on paper, first use Remove background → Signature / document to make the paper clean white." },
            { q: "Can I resize a photo in centimetres?", a: "Yes. Set the unit to cm, type the width and height (for example 3.5 × 4.5) and the DPI. The DPI is written into the file so it reports the correct print size." },
            { q: "Why is my file below the minimum KB?", a: "Small images compress very well. Raise the dimensions or the maximum size, or choose PNG — some forms reject files below a minimum such as 20 KB." },
            { q: "Is my photo uploaded anywhere?", a: "No. Everything happens in your browser on your own device. Your photo is never uploaded or stored." },
          ]}
        />

        <PrivacyExplainer />
      </div>
    </>
  );
}
