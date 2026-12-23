/* eslint-disable @next/next/no-img-element -- These images are embedded in static share cards. */
import { join } from "node:path";
import sharp from "sharp";
import type { CSSProperties } from "react";
import NemuWordmark from "../NemuWordmark";
import { cardSize } from "@/lib/social-metadata";
import { FiArrowUpRight, FiGlobe, FiShoppingBag } from "react-icons/fi";

const canvas = { ...cardSize, display: "flex", fontFamily: "Geist", alignItems: "center" };
const stack: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "flex-start" };
const headline = { fontSize: 84, fontWeight: 800, letterSpacing: -4, lineHeight: 1.06 };
const green = "#04462e";
const ivory = "#fcfae9";

async function asset(name: string, width: number, height = width) {
  const png = await sharp(join(process.cwd(), "public", name)).resize(width, height).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

function Brand({ icon, challenge = false }: { icon: string; challenge?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", fontWeight: 400, letterSpacing: 0, color: challenge ? "white" : "#24282b" }}>
      <img src={icon} width={66} height={66} alt="" style={{ marginRight: 14 }} />
      <NemuWordmark width={172} />
      {!challenge && <span style={{ marginLeft: 24, paddingLeft: 24, fontSize: 36, borderLeft: "2px solid #c5c0d9" }}>Link Bio</span>}
    </div>
  );
}

export async function landingCard() {
  const [icon, studio] = await Promise.all([asset("favicon.svg", 140), asset("hero-studio-koleksi.webp", 176)]);
  return (
    <div style={{ ...canvas, justifyContent: "space-between", background: "#f5f3ff", color: "#201931", padding: "0 76px" }}>
      <div style={{ ...stack, ...headline, fontSize: 73, letterSpacing: -3 }}>
        <Brand icon={icon} />
        <div style={{ marginTop: 65 }}>Semua tautanmu.</div>
        <div>Satu halaman</div>
        <div style={{ color: "#6840ee" }}>gratis.</div>
      </div>
      <div style={{ ...stack, background: "#6a43ec", padding: 26, borderRadius: 42, alignItems: "center", transform: "rotate(5deg)", boxShadow: "0px 22px 45px #3c1f942b" }}>
        <img src={studio} width={116} height={116} alt="" style={{ borderRadius: 58, border: "4px solid #fff" }} />
        <div style={{ color: "white", fontSize: 32, fontWeight: 800, margin: "12px 0 24px" }}>Studio Keramik</div>
        {["Koleksi terbaru", "Kunjungi toko"].map((label, i) => (
          <div key={label} style={{ display: "flex", width: 325, alignItems: "center", justifyContent: "space-between", marginBottom: 12, padding: "20px 18px", borderRadius: 16, fontSize: 24, background: "white" }}>
            {i ? <FiGlobe /> : <FiShoppingBag />}{label}<FiArrowUpRight />
          </div>
        ))}
      </div>
    </div>
  );
}

export async function priceCard() {
  const [icon, camera] = await Promise.all([asset("cekhargadisini-logo.svg", 144), asset("showcase-camera.webp", 570, 630)]);
  return (
    <div style={{ ...canvas, backgroundColor: "#7c3aed", color: "white" }}>
      <div style={{ ...stack, width: 630, paddingLeft: 72 }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 38, fontWeight: 800 }}>
          <img src={icon} alt="" width={68} height={68} style={{ backgroundColor: "white", padding: 9, borderRadius: 16, marginRight: 18 }}/>
          Cek Harga di Sini
        </div>
        <div style={{ ...headline, marginTop: 56 }}>Cek harga</div>
        <div style={{ ...headline, color: "#ffe78b" }}>lewat foto.</div>
        <div style={{ marginTop: 36, fontSize: 31 }}>Gratis, pakai AI.</div>
      </div>
      <img src={camera} alt="" width={570} height={630} />
    </div>
  );
}

export async function challengeCard() {
  const icon = await asset("favicon.svg", 140);
  return (
    <div style={{ ...canvas, padding: "0 72px", justifyContent: "space-between", backgroundImage: "linear-gradient(135deg, #120c25, #321263 72%, #5520b5)", color: "white" }}>
      <div style={{ ...stack }}>
        <Brand icon={icon} challenge />
        <div style={{ ...headline, marginTop: 50, color: "#cbb6ff" }}>1 Juta Views</div>
        <div style={headline}>Challenge</div>
        <div style={{ fontSize: 32, marginTop: 34 }}>Views organik · Maksimal 30 hari</div>
      </div>
      <div style={{ ...stack, justifyContent: "center", alignItems: "center", width: 440, height: 440, borderRadius: 220, backgroundImage: "radial-gradient(circle at 35% 25%, #966bff, #6522d5 52%, #361379 85%)", border: "2px solid #ad8dfb", transform: "rotate(-7deg)" }}>
        <div style={{ fontSize: 28, letterSpacing: 6 }}>HADIAH</div>
        <div style={{ ...headline, fontSize: 58, marginTop: 10, letterSpacing: -2 }}>Rp1.000.000</div>
      </div>
    </div>
  );
}

const serif = { fontFamily: "DM Serif Display", fontSize: 96, letterSpacing: -3, lineHeight: 1.08 };

export async function bakwanCard() {
  const [logo, bowl] = await Promise.all([
    asset("bakwansurabaya/logo.jpg", 240),
    asset("bakwansurabaya/bakwan.jpg", 540, 630),
  ]);
  return (
    <div style={{ ...canvas, background: "linear-gradient(170deg, #c41900, #760016)", color: "#fff" }}>
      <div style={{ ...stack, width: 660, paddingLeft: 68 }}>
        <img src={logo} alt="" width={142} height={142} style={{ borderRadius: 71 }} />
        <div style={{ ...headline, fontSize: 90, marginTop: 28 }}>Bakwan</div>
        <div style={{ ...headline, fontSize: 90 }}>Surabaya</div>
        <div style={{ fontWeight: 800, fontSize: 34, color: "#fff16a", marginTop: 26 }}>Denpasar, Bali</div>
        <div style={{ fontSize: 26, marginTop: 6 }}>Gatsu Barat · Teuku Umar · Hayam Muruk</div>
      </div>
      <img src={bowl} alt="" width={540} height={630} />
    </div>
  );
}

export async function haoCard() {
  const [logo, grill] = await Promise.all([
    asset("haoshaokao/logo.jpg", 146),
    asset("haoshaokao/grill-sate-sapi-tenderloin.jpg", 540, 630),
  ]);
  return (
    <div style={{ ...canvas, backgroundColor: "#fbf7ed", color: "#351c18" }}>
      <div style={{ ...stack, width: 660, paddingLeft: 66 }}>
        <img src={logo} alt="" width={124} height={124} style={{ borderRadius: 62 }} />
        <div style={{ ...headline, fontSize: 76, color: "#ab191f", marginTop: 32 }}>HAO Shaokao</div>
        <div style={{ fontSize: 38, marginTop: 8, fontWeight: 800 }}>by Chef Audrey</div>
        <div style={{ fontSize: 28, marginTop: 3 }}>MasterChef Indonesia S7</div>
        <div style={{ fontSize: 30, marginTop: 32, borderTop: "2px solid #d7c7b6", paddingTop: 22 }}>Meruya, Jakarta Barat</div>
        <div style={{ fontSize: 28, marginTop: 4 }}>Setiap hari, 12.00–00.00 WIB</div>
      </div>
      <img src={grill} alt="" width={540} height={630} />
    </div>
  );
}

export async function sarvenaCard() {
  const logo = await asset("sarvenacafe/logo.jpg", 512);
  return (
    <div style={{ ...canvas, backgroundColor: green, color: ivory, padding: "0 78px" }}>
      <img src={logo} alt="" width={376} height={376} style={{ borderRadius: 188, border: "2px solid #bcbf9c" }} />
      <div style={{ ...stack, marginLeft: 78 }}>
        <div style={{ fontSize: 27, letterSpacing: 7 }}>PEKANBARU</div>
        <div style={{ ...serif, marginTop: 18 }}>Sarvena Cafe</div>
        <div style={{ marginTop: 40, borderTop: "1px solid #90a88b", paddingTop: 32, fontSize: 34 }}>Jl. Arifin Ahmad No. 6 &amp; 7</div>
        <div style={{ marginTop: 10, fontSize: 31 }}>Setiap hari, 08.00–00.00 WIB</div>
      </div>
    </div>
  );
}

// Public catalog thumbnails. Keep the menu card usable when the photo host is offline.
async function menuPhoto(id: string) {
  try {
    const response = await fetch(`https://s3.ap-southeast-3.amazonaws.com/s3-production-nemu-ai/products/${id}.jpg`, {
      signal: AbortSignal.timeout(5000), cache: "force-cache",
    });
    if (!response.ok) return null;
    const jpeg = await sharp(await response.arrayBuffer()).resize(300, 300).jpeg({ quality: 94 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function menuCard() {
  const [latte, cake, logo] = await Promise.all([
    menuPhoto("2717d405-320d-4b51-a210-0570bf5817dc"),
    menuPhoto("fdac4465-6352-421c-a400-80b71ad843e7"),
    asset("sarvenacafe/logo.jpg", 512),
  ]);
  return (
    <div style={{ ...canvas, backgroundColor: ivory, color: green, padding: "0 76px", justifyContent: "space-between" }}>
      <div style={{ ...stack }}>
        <div style={{ fontSize: 27, letterSpacing: 6 }}>SARVENA CAFE</div>
        <div style={{ ...serif, fontSize: 112, marginTop: 28 }}>Menu &amp;</div>
        <div style={{ ...serif, fontSize: 112 }}>Harga</div>
        <div style={{ fontSize: 33, marginTop: 31 }}>Makanan, kue, dan minuman</div>
      </div>
      {latte && cake ? (
        <div style={{ display: "flex", width: 510, height: 510 }}>
          <img src={latte} alt="" width={326} height={326} style={{ borderRadius: 163 }} />
          <img src={cake} alt="" width={304} height={304} style={{ position: "absolute", right: 0, bottom: 0, border: `10px solid ${ivory}`, borderRadius: 152 }} />
        </div>
      ) : <img src={latte || cake || logo} alt="" width={435} height={435} style={{ borderRadius: 218 }} />}
    </div>
  );
}
