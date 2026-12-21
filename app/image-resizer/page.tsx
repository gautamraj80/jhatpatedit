import ImageResizer from "@/components/tools/ImageResizer";
import ToolGuide from "@/components/ToolGuide";
import ToolHeader from "@/components/ToolHeader";
import { pageMetadata } from "@/lib/seo";

const PATH = "/image-resizer";
const DESCRIPTION =
  "Resize images online for free in pixels, percent, centimetres, millimetres or inches. Keep proportions, set DPI and compare before and after — your images never leave your device.";

export const metadata = pageMetadata({
  title: "Image Resizer — Resize Images in Pixels, CM, MM, Inches or % Online Free",
  description: DESCRIPTION,
  path: PATH,
  keywords: ["image resizer", "resize image", "resize photo", "resize image in cm", "resize image in pixels", "change image size", "photo resizer online"],
});

export default function Page() {
  return (
    <>
      <ToolHeader title="Image Resizer" lede="Change the size of any image in pixels, percent, cm, mm or inches — keep its proportions and save it at the right DPI." />
      <div className="container">
        <ImageResizer />
        <ToolGuide
          name="JhatpatEdit Image Resizer"
          description={DESCRIPTION}
          path={PATH}
          howToTitle="How to resize an image"
          steps={[
            { title: "Add your image", text: "Drop a JPG, PNG or WebP image or pick one from your phone or computer." },
            { title: "Enter the new size", text: "Type a width or height in px, %, cm, mm or inches. With “Keep proportions” on, the other side adjusts automatically." },
            { title: "Compare and download", text: "Switch to Compare to check the result against the original, then download it." },
          ]}
          faqId="image-resizer"
        />
      </div>
    </>
  );
}
