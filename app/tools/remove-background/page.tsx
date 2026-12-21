import BackgroundRemover from "@/components/tools/BackgroundRemover";
import ToolGuide from "@/components/ToolGuide";
import ToolHeader from "@/components/ToolHeader";
import { pageMetadata } from "@/lib/seo";

const PATH = "/tools/remove-background";
const DESCRIPTION =
  "Remove the background from a photo online for free — white, light blue or transparent background for passport photos, or clean up a photo of your signature. Runs on your device; nothing is uploaded.";

export const metadata = pageMetadata({
  title: "Remove Background from Photo — White Background for Passport Photos & Signatures",
  description: DESCRIPTION,
  path: PATH,
  keywords: ["remove background", "background remover", "white background photo", "passport photo white background", "signature background remover", "transparent background"],
});

export default function Page() {
  return (
    <>
      <ToolHeader title="Remove background" lede="Put a person on a clean white, light blue or transparent background — or turn a photo of your signature or handwritten page into clean ink on white." />
      <div className="container">
        <BackgroundRemover />
        <ToolGuide
          name="JhatpatEdit Background Remover"
          description={DESCRIPTION}
          path={PATH}
          howToTitle="How to remove a background"
          steps={[
            { title: "Choose what's in the photo", text: "“Person photo” for passport photos and selfies, or “Signature / document” for ink on paper." },
            { title: "Pick the new background", text: "White, light blue, any colour or transparent. Fine-tune the edges with the sliders and compare before and after." },
            { title: "Download or resize", text: "Download the result, or press “Resize for a form” to set the exact size and KB in the photo editor." },
          ]}
          faqs={[
            { q: "How do I make a passport photo with a white background?", a: "Choose “Person photo”, add your photo and select White. Then use “Resize for a form” to crop it to the required size, such as 3.5 × 4.5 cm or 200 × 230 pixels." },
            { q: "Can it clean up a photo of my signature?", a: "Yes. Choose “Signature / document”. It keeps the ink and turns the paper clean white or transparent, even with shadows or uneven light. You can also make the ink pure black or blue." },
            { q: "Does it work for objects or products?", a: "“Person photo” is made for photos of people. For objects it may not be accurate." },
            { q: "Is my photo uploaded?", a: "No. Background removal runs in your browser on your own device. Your photo is never uploaded or stored." },
          ]}
        />
      </div>
    </>
  );
}
