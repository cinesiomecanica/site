-- Cinesiomecânica: assinantes, administradores e cofre de conteúdo
create table if not exists public.assinantes (
  email text primary key check (email = lower(email)),
  plano text not null default 'manual',
  valido_ate timestamptz not null,
  origem text default 'manual',
  ref text,
  obs text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create table if not exists public.admins (email text primary key check (email = lower(email)));
alter table public.assinantes enable row level security;
alter table public.admins enable row level security;

create or replace function public.eh_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admins where email = lower(coalesce(auth.jwt()->>'email','')));
$$;
create or replace function public.tem_acesso() returns boolean
language sql stable security definer set search_path = public as $$
  select public.eh_admin() or exists(
    select 1 from public.assinantes
    where email = lower(coalesce(auth.jwt()->>'email','')) and valido_ate > now());
$$;
revoke all on function public.eh_admin() from public, anon;
revoke all on function public.tem_acesso() from public, anon;
grant execute on function public.eh_admin() to authenticated;
grant execute on function public.tem_acesso() to authenticated;

grant select, insert, update, delete on public.assinantes to authenticated;
grant select on public.admins to authenticated;

drop policy if exists "ve a propria assinatura" on public.assinantes;
create policy "ve a propria assinatura" on public.assinantes for select to authenticated
  using (email = lower(coalesce(auth.jwt()->>'email','')) or public.eh_admin());
drop policy if exists "admin insere" on public.assinantes;
create policy "admin insere" on public.assinantes for insert to authenticated with check (public.eh_admin());
drop policy if exists "admin altera" on public.assinantes;
create policy "admin altera" on public.assinantes for update to authenticated using (public.eh_admin()) with check (public.eh_admin());
drop policy if exists "admin apaga" on public.assinantes;
create policy "admin apaga" on public.assinantes for delete to authenticated using (public.eh_admin());
drop policy if exists "admin ve admins" on public.admins;
create policy "admin ve admins" on public.admins for select to authenticated using (public.eh_admin());

insert into public.admins (email) values ('contato@cinesiomecanica.com.br'), ('matheusgarrido97@icloud.com')
  on conflict do nothing;

-- cofre privado com as fichas e textos
insert into storage.buckets (id, name, public) values ('conteudo', 'conteudo', false)
  on conflict (id) do update set public = false;
drop policy if exists "assinante le conteudo" on storage.objects;
create policy "assinante le conteudo" on storage.objects for select to authenticated
  using (bucket_id = 'conteudo' and public.tem_acesso());

-- Músculo do dia: progresso e ritmo de cada pessoa (uma linha por conta). Criado em 11/12/2026.
create table if not exists public.musculo_dia (
  usuario uuid primary key references auth.users(id) on delete cascade,
  estado jsonb not null default '{}'::jsonb check (pg_column_size(estado) < 200000),
  atualizado timestamptz not null default now()
);
alter table public.musculo_dia enable row level security;
revoke all on public.musculo_dia from anon;
grant select, insert, update on public.musculo_dia to authenticated;
drop policy if exists "le o proprio progresso" on public.musculo_dia;
create policy "le o proprio progresso" on public.musculo_dia for select to authenticated using (usuario = auth.uid());
drop policy if exists "cria o proprio progresso" on public.musculo_dia;
create policy "cria o proprio progresso" on public.musculo_dia for insert to authenticated with check (usuario = auth.uid() and public.tem_acesso());
drop policy if exists "atualiza o proprio progresso" on public.musculo_dia;
create policy "atualiza o proprio progresso" on public.musculo_dia for update to authenticated using (usuario = auth.uid()) with check (usuario = auth.uid() and public.tem_acesso());

-- Lembretes do Músculo do dia (11/12/2026): inscrições de aviso por aparelho e segredos do servidor. Só a função "lembrete" (chave de serviço) lê e grava.
create table if not exists public.push_inscricoes (
  endpoint text primary key,
  usuario uuid not null references auth.users(id) on delete cascade,
  p256dh text not null, auth text not null,
  hora smallint not null default 8 check (hora between 0 and 23),
  fuso smallint not null default 180,
  ultimo_dia integer,
  criado timestamptz not null default now()
);
alter table public.push_inscricoes enable row level security;
revoke all on public.push_inscricoes from anon, authenticated;
create table if not exists public.push_segredos (id text primary key, valor jsonb not null);
alter table public.push_segredos enable row level security;
revoke all on public.push_segredos from anon, authenticated;
insert into public.push_segredos (id, valor) values ('cron', to_jsonb(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))) on conflict (id) do nothing;

-- Agendamento dos lembretes (11/12/2026): de hora em hora, no minuto 5, o banco chama a função "lembrete" (publicada com "Verify JWT" desligado; ela confere o segredo abaixo).
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;
select cron.schedule('musculo-do-dia-lembretes', '5 * * * *', $cron$ select net.http_post(url := 'https://aerupdmyhpqyjddfhzlu.supabase.co/functions/v1/lembrete', headers := jsonb_build_object('Content-Type','application/json','x-cron',(select valor #>> '{}' from public.push_segredos where id = 'cron')), body := '{"acao":"disparar"}'::jsonb) $cron$);

-- Diagnóstico dos lembretes (13/12/2026): cada tentativa diária fica registrada (enviado, sem tarefa, sem acesso, erro); só o servidor grava, a pessoa vê as suas pela função.
create table if not exists public.push_registro (id bigserial primary key, quando timestamptz not null default now(), usuario uuid not null references auth.users(id) on delete cascade, endpoint_fim text, motivo text not null, detalhe text);
alter table public.push_registro enable row level security;
revoke all on public.push_registro from anon, authenticated;
-- a chamada de hora em hora espera até 30 s pela função (o padrão do pg_net é 5 s, curto para a primeira chamada do dia)
select cron.unschedule('musculo-do-dia-lembretes');
select cron.schedule('musculo-do-dia-lembretes', '5 * * * *', $cron$ select net.http_post(url := 'https://aerupdmyhpqyjddfhzlu.supabase.co/functions/v1/lembrete', headers := jsonb_build_object('Content-Type','application/json','x-cron',(select valor #>> '{}' from public.push_segredos where id = 'cron')), body := '{"acao":"disparar"}'::jsonb, timeout_milliseconds := 30000) $cron$);
