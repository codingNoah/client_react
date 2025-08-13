import { GlobalWorkerOptions, getDocument, type PDFDocumentProxy } from "pdfjs-dist";

// Configure worker for pdfjs (Vite-friendly URL)
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

export async function generatePdfThumbnail(file: File, targetWidth = 320): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf: PDFDocumentProxy = await getDocument({ data: arrayBuffer }).promise;
  const page = await pdf.getPage(1);

  const viewport = page.getViewport({ scale: 1 });
  const scale = targetWidth / viewport.width;
  const scaledViewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context not available");

  canvas.width = Math.ceil(scaledViewport.width);
  canvas.height = Math.ceil(scaledViewport.height);

  await page.render({ canvasContext: ctx, viewport: scaledViewport, background: "#ffffff" }).promise;

  const dataUrl = canvas.toDataURL("image/png");
  pdf.cleanup();
  return dataUrl;
}

