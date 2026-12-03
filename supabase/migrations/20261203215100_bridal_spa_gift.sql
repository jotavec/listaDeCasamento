insert into public.gift_stories (section_key, position, scene_key, title, caption, price_cents)
select 'passeios', coalesce(max(position), 0) + 1, 'spa-da-noiva',
       'Spa day da noiva',
       'Organizar uma festa exige nervos de aço. Garanta uma massagem relaxante para a noiva recuperar a paz interior depois de conferir mil planilhas, fornecedores e os palpites do João.',
       90000
from public.gift_stories where section_key = 'passeios'
on conflict (scene_key) do nothing;
