import { ImageResponse } from "next/og";
import sharp from "sharp";
import { join } from "node:path";

export const dynamic = "force-static";

export async function GET() {
  // Next's OG renderer needs PNG rather than the profile's transparent WebP.
  const wordmark = await sharp(join(process.cwd(), "public/gutenmorgen/wordmark.webp"))
    .png().toBuffer();

  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      width: "100%", height: "100%", backgroundColor: "#f4eee5", color: "#211d19",
    }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Rendered to a PNG, not browser HTML. */}
      <img src={`data:image/png;base64,${wordmark.toString("base64")}`} width={800} height={141} alt="Guten Mørgen Coffee Lab & Shop" />
      <div style={{ display: "flex", alignItems: "center", marginTop: 68, fontSize: 40 }}>
        <div style={{ width: 72, height: 2, backgroundColor: "#9a826a", marginRight: 28 }} />
        Menu &amp; Lokasi Cabang
        <div style={{ width: 72, height: 2, backgroundColor: "#9a826a", marginLeft: 28 }} />
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
