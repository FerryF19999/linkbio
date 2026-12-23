type Product = {
  id: string;
  name: string;
  description?: string;
  price: string | number;
  promoActive?: boolean;
  promoPrice?: string | number;
  thumbnail?: string;
  habisHariIni?: boolean;
  statusBeli?: { availability?: string };
};

type StoreResponse = {
  data?: { websiteAktif?: boolean; menuGroups?: { name: string | null; products: Product[] }[] };
};

// Display only the public catalog fields, never the full storefront response.
export function cafeSections(response: StoreResponse) {
  const store = response?.data;
  if (!store?.websiteAktif || !Array.isArray(store.menuGroups)) return [];
  return store.menuGroups.flatMap((group) => {
    if (!Array.isArray(group?.products)) return [];
    const name = group.name?.trim() || (store.menuGroups?.length === 1 ? "Semua menu" : "Lainnya");
    const items = group.products.flatMap((item) => {
      if (!item?.id || !item.name) return [];
      const value = item.promoActive && item.promoPrice != null ? item.promoPrice : item.price;
      const price = Number(value);
      if (value == null || value === "" || !Number.isFinite(price) || price < 0) return [];
      const photo = item.thumbnail?.startsWith("https://s3.ap-southeast-3.amazonaws.com/s3-production-nemu-ai/products/")
        ? item.thumbnail : null;
      return [{
        id: item.id,
        name: item.name,
        description: item.description,
        photo,
        price,
        soldOut: item.habisHariIni || item.statusBeli?.availability === "https://schema.org/OutOfStock",
      }];
    });
    return items.length ? [{ name, items }] : [];
  });
}

export type CafeStore = "sarvena-cafe" | "guten-morgen-tomang" | "nasi-kapau-kampuang" | "bakwan-surabaya";

export async function getCafeMenu(store: CafeStore) {
  try {
    const response = await fetch(`https://api.nemu-ai.com/api/public/store/${store}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    return response.ok ? cafeSections(await response.json()) : [];
  } catch {
    // The menu page can still send visitors to the shop if the feed is offline.
    return [];
  }
}
