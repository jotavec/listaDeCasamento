insert into public.gift_stories (section_key, position, scene_key, title, caption, price_cents, share_count)
select 'passeios', coalesce(max(position), 0) + 1, 'guarda-roupa',
       'Guarda-roupa (90% Jéssica e 10% João)',
       'O acervo fashion da Jéssica exige estrutura de shopping center, enquanto o João se contenta com três camisas e uma gaveta no fundo. Ajude a garantir que o João tenha pelo menos onde pendurar a camisa do trabalho.',
       900000, 9
from public.gift_stories where section_key = 'passeios'
on conflict (scene_key) do nothing;
