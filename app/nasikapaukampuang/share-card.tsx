import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cardSize } from "@/lib/social-metadata";

export async function kampuangCard(caption: string, tagline?: string) {
  const logo = await readFile(join(process.cwd(), "public/nasikapaukampuang/logo.jpg"));
  return new ImageResponse(
    <div style={{ display: "flex", alignItems: "center", width: "100%", height: "100%",
      background: "#fff9f1", color: "#361c19", padding: 90 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Rasterized into the share card. */}
      <img alt="" src={`data:image/jpeg;base64,${logo.toString("base64")}`} width={350} height={350}
        style={{ borderRadius: "50%" }} />
      <div style={{ display: "flex", flexDirection: "column", marginLeft: 66 }}>
        <div style={{ fontSize: 86, fontWeight: 700, letterSpacing: -3 }}>Nasi Kapau</div>
        <div style={{ fontSize: 86, fontWeight: 700, letterSpacing: -3 }}>Kampuang</div>
        {tagline && <div style={{ marginTop: 24, fontSize: 34, fontWeight: 700, color: "#aa0908" }}>{tagline}</div>}
        <div style={{ marginTop: tagline ? 12 : 22, fontSize: tagline ? 30 : 35, color: tagline ? "#725249" : "#aa0908" }}>{caption}</div>
      </div>
    </div>, cardSize,
  );
}
