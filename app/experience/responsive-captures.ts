// Responsive derivatives of reviewed local captures. Keep original paths for
// high-density displays, case studies, original links and enlarged previews.
const captureWidths: Readonly<Record<string, number>> = {
  "/projects/fitflow-real-interface.webp": 1200,
  "/projects/mizan-live-dashboard.webp": 1440,
};

export function captureSrcSet(src: string): string | undefined {
  const width = captureWidths[src];
  if (!width) return undefined;
  const stem = src.slice(0, -5);
  return `${stem}-720.webp 720w, ${stem}-960.webp 960w, ${src} ${width}w`;
}

export const featuredCaptureSizes = "(max-width: 680px) calc(100vw - 40px), (max-width: 820px) calc(100vw - 48px), 620px";
