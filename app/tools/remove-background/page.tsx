import Link from "next/link";

import { PrivacyPromise } from "@/components/Privacy";

import BackgroundRemover from "@/components/tools/BackgroundRemover";

export const metadata = { title: "Remove background — JhatpatEdit" };

export default function Page() {
  return (
    <>
      <section className="page-header">
        <div className="container tool-header">
          <div>
            <Link href="/tools" className="back-link">
              ← All tools
            </Link>
            <h1>Remove background</h1>
            <p className="page-lede">Put a person on a clean white, light blue or transparent background — or turn a photo of your signature or handwritten page into clean ink on white.</p>
          </div>
          <PrivacyPromise />
        </div>
      </section>
      <div className="container">
        <BackgroundRemover />
      </div>
    </>
  );
}
