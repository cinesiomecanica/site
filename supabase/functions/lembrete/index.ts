// Lembretes do Músculo do dia (notificações no celular e no computador, Web Push).
// Publicar com "Verify JWT" DESLIGADO: a função confere o login aqui dentro; o disparo por hora (pg_cron) se identifica com o segredo guardado em push_segredos.
// As chaves do servidor de avisos (VAPID) são criadas pela própria função na primeira chamada e ficam em push_segredos (só o servidor lê).
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as webpush from 'jsr:@negrel/webpush@0.5.0';

const SITE = 'https://cinesiomecanica.com.br';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const resp = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

let servidor: Promise<{ as: webpush.ApplicationServer; publica: string }> | null = null;
function pegarServidor() {
  if (!servidor) servidor = (async () => {
    let { data } = await db.from('push_segredos').select('valor').eq('id', 'vapid').maybeSingle();
    if (!data) {
      const novas = await webpush.exportVapidKeys(await webpush.generateVapidKeys({ extractable: true }));
      await db.from('push_segredos').upsert({ id: 'vapid', valor: novas }, { onConflict: 'id', ignoreDuplicates: true });
      ({ data } = await db.from('push_segredos').select('valor').eq('id', 'vapid').maybeSingle());
    }
    const chaves = await webpush.importVapidKeys(data!.valor, { extractable: false });
    const as = await webpush.ApplicationServer.new({ contactInformation: 'mailto:contato@cinesiomecanica.com.br', vapidKeys: chaves });
    return { as, publica: await webpush.exportApplicationServerKey(chaves) };
  })().catch((e) => { servidor = null; throw e; });
  return servidor;
}

let ultimoErro = '';
type Insc = { endpoint: string; usuario: string; p256dh: string; auth: string; hora: number; fuso: number; ultimo_dia: number | null };
// devolve 'ok', 'sumiu' (a inscrição não existe mais: apagada) ou 'erro'
async function avisar(i: Insc, aviso: { titulo: string; corpo: string; url: string }) {
  const { as } = await pegarServidor();
  try {
    await as.subscribe({ endpoint: i.endpoint, keys: { p256dh: i.p256dh, auth: i.auth } })
      .pushTextMessage(JSON.stringify(aviso), { urgency: webpush.Urgency.High, ttl: 43200, topic: 'musculo-do-dia' });
    return 'ok';
  } catch (e) {
    if (e instanceof webpush.PushMessageError && e.isGone()) { await db.from('push_inscricoes').delete().eq('endpoint', i.endpoint); return 'sumiu'; }
    ultimoErro = String(e); console.error('aviso', ultimoErro); return 'erro';
  }
}

async function temAcesso(usuario: string) {
  const { data } = await db.auth.admin.getUserById(usuario);
  const email = data?.user?.email?.toLowerCase(); if (!email) return false;
  const { data: adm } = await db.from('admins').select('email').eq('email', email).maybeSingle(); if (adm) return true;
  const { data: a } = await db.from('assinantes').select('valido_ate').eq('email', email).maybeSingle();
  return !!a && new Date(a.valido_ate).getTime() > Date.now();
}

// roda de hora em hora: avisa quem pediu aquela hora (no fuso da pessoa), ainda não foi avisado no dia e tem tarefa esperando
async function registrar(i: Insc, motivo: string, detalhe = '') {
  try { await db.from('push_registro').insert({ usuario: i.usuario, endpoint_fim: i.endpoint.slice(-16), motivo, detalhe: detalhe.slice(0, 300) }); } catch (_) { /* registro é só diagnóstico */ }
}
async function disparar() {
  const { data: lista } = await db.from('push_inscricoes').select('*');
  const agora = Date.now(); let enviados = 0, vistos = 0; const motivos = new Map<string, string>(); const cache = new Map<string, { titulo: string; corpo: string; url: string } | null>();
  for (const i of (lista ?? []) as Insc[]) {
    const local = agora - i.fuso * 60000, dia = Math.floor(local / 86400000), hora = new Date(local).getUTCHours();
    if (hora !== i.hora || i.ultimo_dia === dia) continue; vistos++;
    if (!cache.has(i.usuario)) {
      let aviso = null, motivo = 'sem acesso';
      if (await temAcesso(i.usuario)) { motivo = 'sem tarefa esperando';
        const { data } = await db.from('musculo_dia').select('estado').eq('usuario', i.usuario).maybeSingle();
        const l = data?.estado?.lemb ?? { novo: 0, rev: null };   // quem ainda não começou: há um músculo novo esperando
        const novo = l.novo != null && l.novo <= dia, rev = l.rev != null && l.rev <= dia;
        if (!data) motivo = 'sem progresso na conta'; else if (!data.estado?.lemb) motivo = 'progresso sem datas de lembrete';
        if (novo || rev) aviso = { titulo: 'Músculo do dia', corpo: novo && rev ? 'Um músculo novo e uma revisão esperam por você.' : novo ? 'Seu músculo novo de hoje está pronto.' : 'Hora de lembrar um músculo que você já viu.', url: data?.estado?.onde || SITE + '/teste/musculo/' };
      }
      cache.set(i.usuario, aviso); if (!aviso) motivos.set(i.usuario, motivo);
    }
    const aviso = cache.get(i.usuario);
    if (aviso) { const r = await avisar(i, aviso); if (r === 'ok') enviados++; await registrar(i, r === 'ok' ? 'enviado' : r === 'sumiu' ? 'inscrição expirada (apagada)' : 'erro no envio', ultimoErro); }
    else await registrar(i, motivos.get(i.usuario) || 'sem tarefa esperando');
    await db.from('push_inscricoes').update({ ultimo_dia: dia }).eq('endpoint', i.endpoint);
  }
  return { vistos, enviados };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return resp({ erro: 'método' }, 405);
  let b: Record<string, unknown> = {}; try { b = await req.json(); } catch (_) { /* corpo vazio */ }
  try {
    if (b.acao === 'disparar') {
      const { data: s } = await db.from('push_segredos').select('valor').eq('id', 'cron').maybeSingle();
      if (!s || req.headers.get('x-cron') !== s.valor) return resp({ erro: 'não autorizado' }, 401);
      return resp(await disparar());
    }
    const jwt = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: quem } = await db.auth.getUser(jwt); const u = quem?.user;
    if (!u) return resp({ erro: 'Faça login de novo.' }, 401);
    if (b.acao === 'chave') return resp({ chave: (await pegarServidor()).publica });
    if (b.acao === 'assinar') {
      const sub = b.sub as { endpoint?: string; keys?: { p256dh?: string; auth?: string } } | undefined;
      const hora = Math.round(Number(b.hora)), fuso = Math.round(Number(b.fuso));
      if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || sub.endpoint.length > 2000 || !sub.keys?.p256dh || !sub.keys?.auth || !(hora >= 0 && hora <= 23) || !(fuso >= -840 && fuso <= 720)) return resp({ erro: 'dados inválidos' }, 400);
      if (!(await temAcesso(u.id))) return resp({ erro: 'sem acesso' }, 403);
      const { count } = await db.from('push_inscricoes').select('endpoint', { count: 'exact', head: true }).eq('usuario', u.id);
      if ((count ?? 0) >= 8) await db.from('push_inscricoes').delete().eq('usuario', u.id);   // no máximo 8 aparelhos por conta
      const { error } = await db.from('push_inscricoes').upsert({ endpoint: sub.endpoint, usuario: u.id, p256dh: sub.keys.p256dh, auth: sub.keys.auth, hora, fuso }, { onConflict: 'endpoint' });
      return error ? resp({ erro: error.message }, 500) : resp({ ok: true });
    }
    if (b.acao === 'status') {
      const { data: insc } = await db.from('push_inscricoes').select('hora,fuso,ultimo_dia,criado').eq('usuario', u.id).eq('endpoint', String(b.endpoint ?? '')).maybeSingle();
      const { data: reg } = await db.from('push_registro').select('quando,motivo,detalhe').eq('usuario', u.id).order('quando', { ascending: false }).limit(5);
      const { data: est } = await db.from('musculo_dia').select('estado').eq('usuario', u.id).maybeSingle();
      return resp({ inscrito: !!insc, insc, registro: reg ?? [], lemb: est?.estado?.lemb ?? null });
    }
    if (b.acao === 'cancelar') { await db.from('push_inscricoes').delete().eq('usuario', u.id).eq('endpoint', String(b.endpoint ?? '')); return resp({ ok: true }); }
    if (b.acao === 'teste') {
      const { data: l } = await db.from('push_inscricoes').select('*').eq('usuario', u.id).eq('endpoint', String(b.endpoint ?? ''));
      if (!l?.length) return resp({ erro: 'Este aparelho não está inscrito.' }, 404);
      return resp({ resultado: await avisar(l[0] as Insc, { titulo: 'Músculo do dia', corpo: 'Lembrete de teste: é assim que o aviso vai chegar.', url: String(b.onde ?? SITE + '/teste/musculo/') }) });
    }
    return resp({ erro: 'ação desconhecida' }, 400);
  } catch (e) { console.error(e); return resp({ erro: String(e) }, 500); }
});
