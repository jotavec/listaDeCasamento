-- The animated catalog coexists with the original list and its payment history.
create table public.gift_stories (
  id uuid primary key default gen_random_uuid(),
  section_key text not null,
  position smallint not null check (position > 0),
  scene_key text not null unique check (scene_key ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(trim(title)) between 2 and 120),
  price_cents integer not null check (price_cents between 1 and 100000000),
  caption text not null check (char_length(trim(caption)) between 1 and 320),
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (section_key, position)
);
alter table public.gift_stories enable row level security;
revoke all on public.gift_stories from anon, authenticated;
grant select on public.gift_stories to anon, authenticated;
grant update (title, price_cents, caption, published) on public.gift_stories to authenticated;
create policy "Read published gift stories" on public.gift_stories for select to anon, authenticated using (published);
create policy "Admins read all gift stories" on public.gift_stories for select to authenticated using ((select public.can_access_sensitive_data()));
create policy "Admins edit gift stories" on public.gift_stories for update to authenticated using ((select public.can_access_sensitive_data())) with check ((select public.can_access_sensitive_data()));
create trigger gift_stories_updated_at before update on public.gift_stories for each row execute function public.touch_gift_updated_at();

alter table public.gift_payment_reports add column story_id uuid references public.gift_stories(id) on delete set null;
alter table public.gift_payment_reports add constraint single_gift_source check (num_nonnulls(gift_id, story_id) <= 1);
create index gift_reports_story_idx on public.gift_payment_reports (story_id) where story_id is not null;
grant insert (story_id) on public.gift_payment_reports to anon, authenticated;

create view public.gift_checkout_catalog with (security_invoker = true) as
  select id, title, price_cents, false as is_story from public.gifts
  union all
  select id, title, price_cents, true as is_story from public.gift_stories where published;
revoke all on public.gift_checkout_catalog from public, anon, authenticated;
grant select on public.gift_checkout_catalog to anon, authenticated;

insert into public.gift_stories (section_key,position,scene_key,title,price_cents,caption) values
('cafe', 1, 'cafe', 'Cafeteira dos bons-dias', 18000, 'O João acordou às sete. O bom humor dele só apareceu na segunda xícara.'),
('cafe', 2, 'misto', 'Sanduicheira do casal', 12000, 'Ele puxou o misto, o queijo esticou e a Jéssica decidiu que aquela metade era dela.'),
('cafe', 3, 'airfryer', 'Cota da air fryer', 15000, 'Mesa posta, vela acesa e nuggets congelados. O chef pede que respeitem o menu degustação.'),
('cafe', 4, 'geladeira', 'Cota da geladeira', 30000, 'A dieta começa segunda. Até lá, precisamos de espaço para guardar a torta.'),
('jantar', 1, 'faqueiro', 'Faqueiro para o nosso miojo', 13000, 'Três minutos de preparo. Quatro talheres à mesa. O miojo nunca foi tão bem recebido.'),
('jantar', 2, 'panela-eletrica', 'Panela elétrica do jantar', 25000, 'A gente sujou três panelas tentando fazer o jantar. A elétrica resolveu tudo e ainda deixou os dois se achando chefs.'),
('jantar', 3, 'churrasco', 'Kit do churrasqueiro', 17000, 'O João já tem o avental, a pose e a opinião sobre o ponto da carne. Faltava o pegador.'),
('jantar', 4, 'lava-loucas', 'Cota da lava-louças', 35000, 'Terminamos o jantar com uma pia até o teto. Agora o único copo que a gente pega é o do brinde.'),
('jantar', 5, 'frigideira', 'Frigideira antiaderente', 11000, 'Ele disse “já vou” sem tirar os olhos do celular. A sobrancelha dela subiu. A frigideira também.'),
('cantinho', 1, 'cama-bau', 'Cota da cama-baú', 25000, '“Amor, onde você vai guardar essas bolsas?” A Jéssica levantou o colchão: assunto encerrado.'),
('cantinho', 2, 'travesseiros', 'Dupla de travesseiros', 10000, 'Começou com um boa-noite. Terminou com pena no cabelo e os dois jurando que foi o outro que começou.'),
('cantinho', 3, 'blackout', 'Persiana blackout', 20000, 'Domingo, seis da manhã, e o sol já está no quarto. O João puxou a persiana e devolveu o domingo pra gente.'),
('cantinho', 4, 'ar-condicionado', 'Cota do ar-condicionado', 40000, 'O João colocou no 24. Depois no 20. No 14, a Jéssica já estava procurando passagem de volta do Polo Norte.'),
('cantinho', 5, 'cinema', 'Noite de cinema no sofá', 7500, 'O João topou assistir à ficção científica. Agora a Jéssica quer saber como o ronco viaja tão bem no espaço.'),
('rotina', 1, 'cesto', 'Cesto de roupa suja', 6000, 'Na prova da Jéssica, cama, cadeira e chão valem zero. O João já pediu recuperação.'),
('rotina', 2, 'aspirador', 'Aspirador contra os pelos', 16000, 'A gente aspirou o sofá inteiro. O cachorro subiu, sacudiu o pelo e pediu o segundo round.'),
('rotina', 3, 'lavadora', 'Cota da máquina de lavar', 30000, 'A montanha de roupa já dava pra ver da rua. A máquina chegou antes que alguém batizasse o morro.'),
('rotina', 4, 'toalhas', 'Jogo de toalhas de banho', 14000, 'Ela pronta, bolsa no ombro. Ele de toalha: “Só falta pôr a roupa”. O relógio atrás dele é testemunha.'),
('passeios', 1, 'espelho', 'Espelho de corpo inteiro', 21000, 'Primeiro look: lindo. Segundo: lindo. Terceiro: lindo. O João mantém o parecer e aguarda sentado.'),
('passeios', 2, 'penteadeira', 'Cota da penteadeira iluminada', 25000, 'A Jéssica acertou o delineado de primeira. O João, que veio chamar pra sair, sentou pra ver o resto.'),
('passeios', 3, 'vaso', 'Vaso para as flores da Jéssica', 8000, 'A Jéssica pediu um vaso. O João lembrou até das flores. Esse dia merece ficar registrado.'),
('passeios', 4, 'gramado', 'Chocolate quente em Gramado', 9000, 'Dois chocolates quentes, duas mãos geladas e o João perguntando se dá pra pedir o inverno pra viagem.');
