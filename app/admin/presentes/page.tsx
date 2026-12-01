import Link from "next/link";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { createClient } from "@/lib/supabase/server";
import { giftSections, STORY_COLUMNS, type GiftStory } from "@/lib/gifts/stories";
import { StoryEditor } from "@/components/admin/StoryEditor";
import styles from "@/components/admin/StoryEditor.module.css";

export default async function GiftsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("gift_stories").select(STORY_COLUMNS).order("position");
  const gifts: GiftStory[] = data ?? [];
  return <main className={styles.page}>
    <h1>Lista de presentes</h1>
    <nav><Link href="/casamento#presentes">Ver no site ↗</Link><Link href="/admin/presentes/arquivo">Catálogo anterior com fotos</Link></nav>
    {error ? <p role="alert">Não foi possível carregar a lista.</p> : giftSections.map(section =>
      <section key={section.key}><h2>{section.label}</h2>
        {gifts.filter(gift => gift.section_key === section.key).map(gift =>
          <StoryEditor key={gift.id} gift={gift} />)}
      </section>)}
  </main>;
}
