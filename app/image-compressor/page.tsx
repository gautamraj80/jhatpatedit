import ImageCompressor from "@/components/tools/ImageCompressor";
import ToolGuide from "@/components/ToolGuide";
import ToolHeader from "@/components/ToolHeader";
import { pageMetadata } from "@/lib/seo";

const PATH = "/image-compressor";
const DESCRIPTION =
  "Compress images online for free. Reduce JPG, PNG and WebP photos to 20 KB, 50 KB, 100 KB or any size — one or many at once. Your images never leave your device.";

export const metadata = pageMetadata({
  title: "Image Compressor — Compress JPG & PNG to 20 KB, 50 KB, 100 KB Online Free",
  description: DESCRIPTION,
  path: PATH,
  keywords: ["image compressor", "compress image", "reduce image size", "compress jpg", "compress photo to 20kb", "compress image to 50kb", "image size reducer"],
});

export default function Page() {
  return (
    <>
      <ToolHeader title="Image Compressor" lede="Reduce JPG, PNG and WebP images to 20 KB, 50 KB, 100 KB or any size you need — many images at once, free and private." />
      <div className="container">
        <ImageCompressor />
        <ToolGuide
          name="JhatpatEdit Image Compressor"
          description={DESCRIPTION}
          path={PATH}
          howToTitle="How to compress an image"
          steps={[
            { title: "Add your images", text: "Drop one or many JPG, PNG or WebP images, or tap “Choose files” to pick them from your phone or computer." },
            { title: "Choose a target size", text: "Pick 20, 50, 100 KB or type any size. Each image is compressed to the best quality that fits under it." },
            { title: "Download", text: "See the size before and after, then download each image or all of them at once." },
          ]}
          faqs={[
            { q: "How do I compress an image to 20 KB or 50 KB?", a: "Add your image, choose 20 KB or 50 KB as the target size, and download. The tool finds the highest quality that fits under the limit, and can also shrink the dimensions if the image is too large to reach it." },
            { q: "Will compressing reduce the image quality?", a: "Compression removes detail that is hard to see. At sensible sizes the difference is barely visible. Very small targets on large photos will look softer — choosing a smaller maximum dimension usually gives a cleaner result." },
            { q: "Are my images uploaded to a server?", a: "No. Compression happens in your browser on your own device. Your images are never uploaded, sent or stored anywhere." },
            { q: "Can I compress many images at once?", a: "Yes. Add as many images as you like; they are all compressed with the same settings, and you can download them one by one or all together." },
            { q: "Should I choose JPG or WebP?", a: "Choose JPG for application forms and anything that must work everywhere. WebP gives smaller files for websites and modern apps." },
          ]}
        />
      </div>
    </>
  );
}
