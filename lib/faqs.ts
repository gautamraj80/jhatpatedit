import type { Faq } from "./seo";

/** All FAQs, grouped by tool, shown on /faq. `id` is the anchor each tool page links to (/faq#id). */
export const FAQ_GROUPS: { id: string; title: string; href: string; faqs: Faq[] }[] = [
  {
    id: "photo-editor",
    title: "Photo & signature editor",
    href: "/",
    faqs: [
      { q: "What size should a photo be for an online application form?", a: "Many Indian application forms ask for a passport-size photo of about 3.5 × 4.5 cm or 200 × 230 pixels, as a JPG of 20–50 KB. Requirements differ between forms, so always check your notification and type its exact size here." },
      { q: "How do I resize my signature to 10–20 KB?", a: "Choose the Signature preset (140 × 60 px, 10–20 KB), crop around the signature and download. For a photo of a signature on paper, first use Remove background → Signature / document to make the paper clean white." },
      { q: "Can I resize a photo in centimetres?", a: "Yes. Set the unit to cm, type the width and height (for example 3.5 × 4.5) and the DPI. The DPI is written into the file so it reports the correct print size." },
      { q: "Why is my file below the minimum KB?", a: "Small images compress very well. Raise the dimensions or the maximum size, or choose PNG — some forms reject files below a minimum such as 20 KB." },
      { q: "Is my photo uploaded anywhere?", a: "No. Everything happens in your browser on your own device. Your photo is never uploaded or stored." },
    ],
  },
  {
    id: "image-compressor",
    title: "Image compressor",
    href: "/image-compressor",
    faqs: [
      { q: "How do I compress an image to 20 KB or 50 KB?", a: "Add your image, choose 20 KB or 50 KB as the target size, and download. The tool finds the highest quality that fits under the limit, and can also shrink the dimensions if the image is too large to reach it." },
      { q: "Will compressing reduce the image quality?", a: "Compression removes detail that is hard to see. At sensible sizes the difference is barely visible. Very small targets on large photos will look softer — choosing a smaller maximum dimension usually gives a cleaner result." },
      { q: "Are my images uploaded to a server?", a: "No. Compression happens in your browser on your own device. Your images are never uploaded, sent or stored anywhere." },
      { q: "Can I compress many images at once?", a: "Yes. Add as many images as you like; they are all compressed with the same settings, and you can download them one by one or all together." },
      { q: "Should I choose JPG or WebP?", a: "Choose JPG for application forms and anything that must work everywhere. WebP gives smaller files for websites and modern apps." },
    ],
  },
  {
    id: "image-resizer",
    title: "Image resizer",
    href: "/image-resizer",
    faqs: [
      { q: "How do I resize an image in cm?", a: "Choose “cm” as the unit and type the width and height, for example 3.5 × 4.5 cm. The resolution (DPI) decides how many pixels that is — at 300 DPI, 3.5 cm is 413 pixels. The DPI is saved in the file so it prints at that size." },
      { q: "What is DPI?", a: "DPI (dots per inch) links pixels to a printed size. 300 DPI is standard print quality; screens only care about pixels." },
      { q: "Does resizing reduce quality?", a: "Making an image smaller keeps it sharp. Making it larger than the original cannot add detail, so it may look soft." },
      { q: "Will my image be stretched?", a: "Not with “Keep proportions” on — the height follows the width (or the other way round). Turn it off only if you need an exact width and height." },
      { q: "Is my image uploaded?", a: "No. Resizing happens in your browser on your own device. Nothing is uploaded or stored." },
    ],
  },
  {
    id: "remove-background",
    title: "Remove background",
    href: "/tools/remove-background",
    faqs: [
      { q: "How do I make a passport photo with a white background?", a: "Choose “Person photo”, add your photo and select White. Then use “Resize for a form” to crop it to the required size, such as 3.5 × 4.5 cm or 200 × 230 pixels." },
      { q: "Can it clean up a photo of my signature?", a: "Yes. Choose “Signature / document”. It keeps the ink and turns the paper clean white or transparent, even with shadows or uneven light. You can also make the ink pure black or blue." },
      { q: "Does it work for objects or products?", a: "“Person photo” is made for photos of people. For objects it may not be accurate." },
      { q: "Is my photo uploaded?", a: "No. Background removal runs in your browser on your own device. Your photo is never uploaded or stored." },
    ],
  },
  {
    id: "images-to-pdf",
    title: "Images to PDF",
    href: "/tools/images-to-pdf",
    faqs: [
      { q: "How many images can I combine?", a: "As many as your device can handle — typically dozens of photos. Choose “Smaller PDF” to keep the file size low." },
      { q: "What page size should I use?", a: "A4 is standard in India and most countries. “Same as image” makes each page exactly the size of its photo." },
      { q: "Can I make the PDF smaller?", a: "Yes — the “Smaller PDF” option resizes and compresses photos. For an existing PDF, use Compress PDF." },
      { q: "Are my images uploaded?", a: "No. The PDF is created in your browser on your own device." },
    ],
  },
  {
    id: "pdf-compress",
    title: "Compress PDF",
    href: "/tools/pdf-compress",
    faqs: [
      { q: "How much smaller will my PDF get?", a: "Scanned PDFs often shrink by 70–90%. PDFs that are mostly text are already small and may not get smaller — the tool tells you and keeps your original." },
      { q: "How do I get my PDF under 100 KB or 1 MB?", a: "Start with “Balanced”. If it is still too big, choose “Smallest file”. For very large scans, fewer pages or Images to PDF with “Smaller PDF” also help." },
      { q: "Will I still be able to select text?", a: "No. To shrink the file, pages are turned into images, so text can't be selected or searched afterwards. Keep your original as well." },
      { q: "Is my PDF uploaded?", a: "No. Compression happens in your browser on your own device." },
    ],
  },
  {
    id: "pdf-merge",
    title: "Merge PDF",
    href: "/tools/pdf-merge",
    faqs: [
      { q: "Is there a limit on files or pages?", a: "No fixed limit — it depends on your device's memory. Typical sets of certificates and mark sheets merge in seconds." },
      { q: "Can I merge password-protected PDFs?", a: "No. Protected PDFs can't be read; remove the password first." },
      { q: "Will the quality change?", a: "No. Pages are copied as they are, so text stays sharp and selectable." },
      { q: "Are my files uploaded?", a: "No. Merging happens in your browser on your own device." },
    ],
  },
];
