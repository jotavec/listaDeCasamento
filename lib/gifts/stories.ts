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
  allows_half: boolean;
  caption: string;
  published: boolean;
  updated_at: string;
};

export const STORY_COLUMNS = "id,section_key,position,scene_key,title,price_cents,allows_half,caption,published,updated_at";
