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
          faqs={[
            { q: "How do I resize an image in cm?", a: "Choose “cm” as the unit and type the width and height, for example 3.5 × 4.5 cm. The resolution (DPI) decides how many pixels that is — at 300 DPI, 3.5 cm is 413 pixels. The DPI is saved in the file so it prints at that size." },
            { q: "What is DPI?", a: "DPI (dots per inch) links pixels to a printed size. 300 DPI is standard print quality; screens only care about pixels." },
            { q: "Does resizing reduce quality?", a: "Making an image smaller keeps it sharp. Making it larger than the original cannot add detail, so it may look soft." },
            { q: "Will my image be stretched?", a: "Not with “Keep proportions” on — the height follows the width (or the other way round). Turn it off only if you need an exact width and height." },
            { q: "Is my image uploaded?", a: "No. Resizing happens in your browser on your own device. Nothing is uploaded or stored." },
          ]}
        />
      </div>
    </>
  );
}
