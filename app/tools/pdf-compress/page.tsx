import PdfCompress from "@/components/tools/PdfCompress";
import ToolGuide from "@/components/ToolGuide";
import ToolHeader from "@/components/ToolHeader";
import { pageMetadata } from "@/lib/seo";

const PATH = "/tools/pdf-compress";
const DESCRIPTION =
  "Compress PDF files online for free. Reduce the size of scanned PDFs to fit upload limits like 1 MB, 500 KB or 100 KB. Your PDF never leaves your device.";

export const metadata = pageMetadata({
  title: "Compress PDF — Reduce PDF Size Online Free (to 1 MB, 500 KB, 100 KB)",
  description: DESCRIPTION,
  path: PATH,
  keywords: ["compress pdf", "reduce pdf size", "pdf compressor", "compress pdf to 100kb", "compress pdf to 1mb", "pdf size reducer"],
});

export default function Page() {
  return (
    <>
      <ToolHeader title="Compress PDF" lede="Shrink a scanned PDF so it fits the upload limit." />
      <div className="container">
        <PdfCompress />
        <ToolGuide
          name="JhatpatEdit Compress PDF"
          description={DESCRIPTION}
          path={PATH}
          howToTitle="How to compress a PDF"
          steps={[
            { title: "Add your PDF", text: "Drop the PDF you want to make smaller." },
            { title: "Choose a level", text: "“Smallest file” for strict limits, “Balanced” for most uses, “Best quality” when text must stay crisp." },
            { title: "Download", text: "See the size before and after, then download the compressed PDF." },
          ]}
          faqs={[
            { q: "How much smaller will my PDF get?", a: "Scanned PDFs often shrink by 70–90%. PDFs that are mostly text are already small and may not get smaller — the tool tells you and keeps your original." },
            { q: "How do I get my PDF under 100 KB or 1 MB?", a: "Start with “Balanced”. If it is still too big, choose “Smallest file”. For very large scans, fewer pages or Images to PDF with “Smaller PDF” also help." },
            { q: "Will I still be able to select text?", a: "No. To shrink the file, pages are turned into images, so text can't be selected or searched afterwards. Keep your original as well." },
            { q: "Is my PDF uploaded?", a: "No. Compression happens in your browser on your own device." },
          ]}
        />
      </div>
    </>
  );
}
