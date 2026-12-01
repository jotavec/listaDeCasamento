"use client";

import { useActionState } from "react";
import { saveStory } from "@/app/admin/presentes/actions";
import { formatPrice } from "@/lib/gifts/shared";
import type { GiftStory } from "@/lib/gifts/stories";
import styles from "./StoryEditor.module.css";

export function StoryEditor({ gift }: { gift: GiftStory }) {
  const [message, action, busy] = useActionState(saveStory, null);
  return <details className={styles.editor}>
    <summary>{gift.title} · {formatPrice(gift.price_cents)}{!gift.published && " · Oculto"}</summary>
    <form action={action} key={gift.updated_at}>
      <input type="hidden" name="id" value={gift.id} />
      <input type="hidden" name="updated_at" value={gift.updated_at} />
      <label>Título<input name="title" required minLength={2} maxLength={120} defaultValue={gift.title} /></label>
      <label>Legenda<textarea name="caption" required maxLength={320} rows={3} defaultValue={gift.caption} /></label>
      <label>Valor (R$)<input name="price" required inputMode="decimal" defaultValue={(gift.price_cents / 100).toFixed(2).replace(".", ",")} /></label>
      <label className={styles.check}><input type="checkbox" name="published" defaultChecked={gift.published} /> Mostrar na lista</label>
      <button disabled={busy}>{busy ? "Salvando…" : "Salvar alterações"}</button>
      {message && <span role="status">{message.message}</span>}
    </form>
  </details>;
}
