import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cardSize } from "@/lib/social-metadata";

export async function kampuangCard(caption: string) {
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
        <div style={{ marginTop: 22, fontSize: 35, color: "#aa0908" }}>{caption}</div>
      </div>
    </div>, cardSize,
  );
}
