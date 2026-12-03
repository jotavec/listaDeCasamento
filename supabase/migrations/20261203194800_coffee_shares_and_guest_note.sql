alter table public.gift_payment_reports add column guest_note text check (char_length(guest_note) <= 500);
grant insert (guest_note) on public.gift_payment_reports to anon, authenticated;
update public.gift_stories set price_cents = 70000, allows_half = true where scene_key = 'cafe';
