alter table public.gift_stories
  add column allows_half boolean not null default false,
  add constraint evenly_split_gift check (not allows_half or price_cents % 2 = 0);

create or replace view public.gift_checkout_catalog with (security_invoker = true) as
  select id, title, price_cents, false as is_story, false as allows_half from public.gifts
  union all
  select id, title, price_cents, true as is_story, allows_half from public.gift_stories where published;

update public.gift_stories set
  title = 'O verdadeiro pilar deste casamento',
  caption = 'Porque o amor constrói um lar, mas é a air fryer que garante o jantar em quinze minutos. Ajude a salvar o nosso relacionamento.',
  price_cents = 65000,
  allows_half = true
where scene_key = 'airfryer';
