type GroupableLink = { url: string; icon: string; kind?: string };

export function groupNemuLinks<T extends GroupableLink>(links: T[]) {
  // Respect headings and order explicitly set by the administrator.
  if (links.some((link) => link.kind === "collection")) return [{ title: "", links }];
  const social = new Set(["instagram", "tiktok", "linkedin", "youtube", "facebook", "x", "threads", "whatsapp"]);
  const groups = [
    { title: "Untuk bisnis", links: [] as T[] },
    { title: "Unduh NEMU", links: [] as T[] },
    { title: "Jelajahi NEMU", links: [] as T[] },
    { title: "Kreator & komunitas", links: [] as T[] },
    { title: "Ikuti NEMU", links: [] as T[] },
  ];
  for (const link of links) {
    let index = 2;
    try {
      const url = new URL(link.url);
      if (social.has(link.icon)) index = 4;
      else if (url.hostname === "play.google.com" || url.hostname === "apps.apple.com") index = 1;
      else if (url.hostname === "seller.nemu-ai.com" || url.hostname === "onboarding.nemu-ai.com") index = 0;
      else if (url.protocol === "mailto:" || url.pathname === "/challenge") index = 3;
    } catch { /* Keep incomplete links visible in the general section. */ }
    groups[index].links.push(link);
  }
  return groups.filter((group) => group.links.length > 0);
}
