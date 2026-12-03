import { unstable_cache } from "next/cache";
import { publicClient } from "@/lib/supabase/public";
import { STORY_COLUMNS, type GiftStory } from "./stories";

export const getPublicGifts = unstable_cache(async (): Promise<GiftStory[]> => {
  const { data, error } = await publicClient().from("gift_stories")
    .select(STORY_COLUMNS).eq("published", true).order("position").order("id");
  if (error) throw new Error("Não foi possível carregar os presentes.");
  return data ?? [];
}, ["public-gift-stories-v3"], { tags: ["gifts"], revalidate: 60 });
