import PdfMerge from "@/components/tools/PdfMerge";
import ToolGuide from "@/components/ToolGuide";
import ToolHeader from "@/components/ToolHeader";
import { pageMetadata } from "@/lib/seo";

const PATH = "/tools/pdf-merge";
const DESCRIPTION =
  "Merge PDF files online for free. Combine certificates, mark sheets and documents into one PDF in the order you choose. Your files never leave your device.";

export const metadata = pageMetadata({
  title: "Merge PDF — Combine PDF Files into One Online Free",
  description: DESCRIPTION,
  path: PATH,
  keywords: ["merge pdf", "combine pdf", "join pdf files", "merge pdf online free", "combine pdf files into one"],
});

export default function Page() {
  return (
    <>
      <ToolHeader title="Merge PDF" lede="Combine several PDFs into one, in the order you choose." />
      <div className="container">
        <PdfMerge />
        <ToolGuide
          name="JhatpatEdit Merge PDF"
          description={DESCRIPTION}
          path={PATH}
          howToTitle="How to merge PDF files"
          steps={[
            { title: "Add your PDFs", text: "Drop two or more PDF files. Each shows its page count and size." },
            { title: "Put them in order", text: "Move files up or down until the order is right; remove any you don't need." },
            { title: "Merge and download", text: "Press “Merge PDFs” and download one combined PDF." },
          ]}
          faqs={[
            { q: "Is there a limit on files or pages?", a: "No fixed limit — it depends on your device's memory. Typical sets of certificates and mark sheets merge in seconds." },
            { q: "Can I merge password-protected PDFs?", a: "No. Protected PDFs can't be read; remove the password first." },
            { q: "Will the quality change?", a: "No. Pages are copied as they are, so text stays sharp and selectable." },
            { q: "Are my files uploaded?", a: "No. Merging happens in your browser on your own device." },
          ]}
        />
      </div>
    </>
  );
}
