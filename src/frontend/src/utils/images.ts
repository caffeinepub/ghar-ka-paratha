import type { MenuItem } from '../backend';

const IMAGE_MAP: Record<string, string> = {
  'aloo_paratha.jpg': '/assets/generated/menu-aloo-paratha.dim_800x600.png',
  'paneer_paratha.jpg': '/assets/generated/menu-paneer-paratha.dim_800x600.png',
  'gobi_paratha.jpg': '/assets/generated/menu-gobi-paratha.dim_800x600.png',
  'methi_paratha.jpg': '/assets/generated/menu-methi-paratha.dim_800x600.png',
  'plain_roti.jpg': '/assets/generated/menu-plain-roti.dim_800x600.png',
};

export function getMenuItemImage(item: MenuItem): string {
  if (item.imageUrl && IMAGE_MAP[item.imageUrl]) {
    return IMAGE_MAP[item.imageUrl];
  }
  
  if (item.imageUrl && item.imageUrl.startsWith('/assets/')) {
    return item.imageUrl;
  }

  const nameLower = item.name.toLowerCase();
  if (nameLower.includes('aloo')) return IMAGE_MAP['aloo_paratha.jpg'];
  if (nameLower.includes('paneer')) return IMAGE_MAP['paneer_paratha.jpg'];
  if (nameLower.includes('gobi')) return IMAGE_MAP['gobi_paratha.jpg'];
  if (nameLower.includes('methi')) return IMAGE_MAP['methi_paratha.jpg'];
  if (nameLower.includes('roti')) return IMAGE_MAP['plain_roti.jpg'];

  return IMAGE_MAP['aloo_paratha.jpg'];
}
