alter table public.gift_stories
  add column share_count integer not null default 1,
  add constraint gift_share_count_valid check (
    share_count >= 1 and price_cents % nullif(share_count, 0) = 0
  );

update public.gift_stories set share_count = 2 where allows_half;

create or replace view public.gift_checkout_catalog with (security_invoker = true) as
  select id, title, price_cents, false as is_story, false as allows_half, 1 as share_count
    from public.gifts
  union all
  select id, title, price_cents, true as is_story, share_count = 2 as allows_half, share_count
    from public.gift_stories where published;

update public.gift_stories
set title = 'Território de guerra: whey versus brigadeiro',
    caption = 'A Jéssica precisa de espaço para as frutas, o leite e a vitamina no pós-treino. Já o João garante que a dieta vai começar na segunda. E precisa gelar os doces até lá. Ajude a manter a paz nesse lar.',
    price_cents = 370000,
    share_count = 5
where scene_key = 'geladeira';
