import ImagesToPdf from "@/components/tools/ImagesToPdf";
import ToolGuide from "@/components/ToolGuide";
import ToolHeader from "@/components/ToolHeader";
import { pageMetadata } from "@/lib/seo";

const PATH = "/tools/images-to-pdf";
const DESCRIPTION =
  "Convert JPG and PNG images to PDF online for free. Combine any number of photos or scans into one PDF, reorder and rotate them, choose A4 or Letter. Nothing is uploaded.";

export const metadata = pageMetadata({
  title: "JPG to PDF — Combine Images into One PDF Online Free",
  description: DESCRIPTION,
  path: PATH,
  keywords: ["jpg to pdf", "image to pdf", "convert images to pdf", "combine images into pdf", "photo to pdf", "png to pdf"],
});

export default function Page() {
  return (
    <>
      <ToolHeader title="Images to PDF" lede="Combine any number of photos or scans into one PDF — reorder, rotate and choose the page size." />
      <div className="container">
        <ImagesToPdf />
        <ToolGuide
          name="JhatpatEdit Images to PDF"
          description={DESCRIPTION}
          path={PATH}
          howToTitle="How to convert images to PDF"
          steps={[
            { title: "Add your images", text: "Drop JPG, PNG or WebP images — as many as you need. Add more at any time." },
            { title: "Arrange them", text: "Reorder, rotate or remove images, then choose page size, orientation, margins and file size." },
            { title: "Create and download", text: "Press “Create PDF”. Each image becomes one page, in the order shown." },
          ]}
          faqId="images-to-pdf"
        />
      </div>
    </>
  );
}
