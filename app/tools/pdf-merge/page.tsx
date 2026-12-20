import Link from "next/link";

import { PrivacyPromise } from "@/components/Privacy";

import PdfMerge from "@/components/tools/PdfMerge";

export const metadata = { title: "Merge PDFs — JhatpatEdit" };

export default function Page() {
  return (
    <>
      <section className="page-header">
        <div className="container tool-header">
          <div>
            <Link href="/tools" className="back-link">
              ← All tools
            </Link>
            <h1>Merge PDFs</h1>
            <p className="page-lede">Combine several PDFs into one, in the order you choose.</p>
          </div>
          <PrivacyPromise />
        </div>
      </section>
      <div className="container">
        <PdfMerge />
      </div>
    </>
  );
}
