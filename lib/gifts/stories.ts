export const giftSections = [
  { key: "cafe", label: "Café e lanchinhos" },
  { key: "jantar", label: "Jantar a dois" },
  { key: "cantinho", label: "Nosso cantinho" },
  { key: "rotina", label: "A rotina lá de casa" },
  { key: "passeios", label: "Do look à lua de mel" },
] as const;

export type GiftStory = {
  id: string;
  section_key: string;
  position: number;
  scene_key: string;
  title: string;
  price_cents: number;
  share_count: number;
  fixed_share_cents: number | null;
  caption: string;
  published: boolean;
  updated_at: string;
};

export function singleShareCents(gift: Pick<GiftStory, "fixed_share_cents" | "price_cents" | "share_count">): number | null {
  return gift.fixed_share_cents ?? (gift.share_count > 1 ? gift.price_cents / gift.share_count : null);
}

export const STORY_COLUMNS = "id,section_key,position,scene_key,title,price_cents,share_count,fixed_share_cents,caption,published,updated_at";
