import Link from "next/link";

import { PrivacyPromise } from "@/components/Privacy";

import PdfCompress from "@/components/tools/PdfCompress";

export const metadata = { title: "Compress PDF — JhatpatEdit" };

export default function Page() {
  return (
    <>
      <section className="page-header">
        <div className="container tool-header">
          <div>
            <Link href="/tools" className="back-link">
              ← All tools
            </Link>
            <h1>Compress PDF</h1>
            <p className="page-lede">Shrink a PDF so it fits the upload limit.</p>
          </div>
          <PrivacyPromise />
        </div>
      </section>
      <div className="container">
        <PdfCompress />
      </div>
    </>
  );
}
