alter table public.gift_stories
  add column fixed_share_cents integer,
  add constraint gift_fixed_share_valid check (
    fixed_share_cents is null or
    (share_count = 1 and fixed_share_cents > 0 and fixed_share_cents < price_cents)
  );

create or replace view public.gift_checkout_catalog with (security_invoker = true) as
  select id, title, price_cents, false as is_story, false as allows_half, 1 as share_count,
         null::integer as fixed_share_cents from public.gifts
  union all
  select id, title, price_cents, true as is_story, share_count = 2 as allows_half, share_count,
         fixed_share_cents from public.gift_stories where published;

update public.gift_stories
set title = 'O verdadeiro segredo do “felizes para sempre”',
    caption = 'Dizem que o amor supera tudo, mas ninguém testou o limite da pia cheia numa terça-feira à noite. Invista nesse presente e elimine 99% das futuras discussões.',
    price_cents = 445000, share_count = 1, fixed_share_cents = 70000
where scene_key = 'lava-loucas';
