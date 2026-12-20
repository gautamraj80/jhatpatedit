import Link from "next/link";

import { PrivacyPromise } from "@/components/Privacy";

import ImagesToPdf from "@/components/tools/ImagesToPdf";

export const metadata = { title: "Images to PDF — JhatpatEdit" };

export default function Page() {
  return (
    <>
      <section className="page-header">
        <div className="container tool-header">
          <div>
            <Link href="/tools" className="back-link">
              ← All tools
            </Link>
            <h1>Images to PDF</h1>
            <p className="page-lede">Combine any number of photos or scans into one PDF — reorder, rotate and choose the page size.</p>
          </div>
          <PrivacyPromise />
        </div>
      </section>
      <div className="container">
        <ImagesToPdf />
      </div>
    </>
  );
}
