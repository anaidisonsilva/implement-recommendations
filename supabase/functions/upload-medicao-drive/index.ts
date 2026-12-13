import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.90.1';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';

const GATEWAY = 'https://connector-gateway.lovable.dev/google_drive';
const campos = { medicao: 'medicao_pdf_url', fotografico: 'relatorio_fotografico_pdf_url' } as const;
const schema = z.object({ medicaoId: z.string().uuid(), tipo: z.enum(['medicao', 'fotografico']) });
const resposta = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return resposta({ error: 'Método não permitido' }, 405);
  try {
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { data: auth, error: authError } = await client.auth.getUser();
    if (authError || !auth.user) return resposta({ error: 'Não autenticado' }, 401);
    const form = await req.formData();
    const parsed = schema.safeParse({ medicaoId: form.get('medicaoId'), tipo: form.get('tipo') });
    if (!parsed.success) return resposta({ error: 'Dados inválidos', details: parsed.error.flatten() }, 400);
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0 || file.size > 10 * 1024 * 1024 || !file.name.toLowerCase().endsWith('.pdf')) return resposta({ error: 'Envie um PDF de até 10 MB.' }, 400);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') return resposta({ error: 'O arquivo não é um PDF válido.' }, 400);
    const { medicaoId, tipo } = parsed.data;
    const { data: medicao, error: me } = await client.from('obra_medicoes').select('*').eq('id', medicaoId).maybeSingle();
    if (me) throw me;
    if (!medicao) return resposta({ error: 'Medição não encontrada' }, 404);
    const { data: obra, error: oe } = await client.from('obras').select('id, prefeitura_id, data_inicio, created_at').eq('id', medicao.obra_id).single();
    if (oe) throw oe;
    const { data: permitido, error: pe } = await client.rpc('user_belongs_to_prefeitura', { _user_id: auth.user.id, _prefeitura_id: obra.prefeitura_id });
    if (pe) throw pe;
    if (!permitido) return resposta({ error: 'Sem permissão para anexar nesta prefeitura.' }, 403);
    const key = Deno.env.get('LOVABLE_API_KEY');
    const driveKey = Deno.env.get('GOOGLE_DRIVE_API_KEY');
    if (!key || !driveKey) return resposta({ error: 'Google Drive não conectado.' }, 503);
    const headers = { Authorization: `Bearer ${key}`, 'X-Connection-Api-Key': driveKey };
    const call = async (path: string, init: RequestInit = {}) => {
      const r = await fetch(`${GATEWAY}${path}`, { ...init, headers: { ...headers, ...init.headers } });
      if (!r.ok) {
        const body = await r.text();
        console.error(`Google Drive [${r.status}]: ${body}`);
        throw new Error(`Google Drive [${r.status}]: ${body}`);
      }
      return r;
    };
    const folder = async (name: string, parent: string) => {
      const safe = name.replace(/['"\\]/g, '').trim();
      const q = encodeURIComponent(`name='${safe}' and mimeType='application/vnd.google-apps.folder' and trashed=false and '${parent}' in parents`);
      const found = await (await call(`/drive/v3/files?q=${q}&fields=files(id)&pageSize=1`)).json();
      if (found.files?.[0]) return found.files[0].id as string;
      const made = await (await call('/drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: safe, mimeType: 'application/vnd.google-apps.folder', parents: [parent] }) })).json();
      return made.id as string;
    };
    const { data: prefeitura, error: pre } = await client.from('prefeituras').select('nome').eq('id', obra.prefeitura_id).single();
    if (pre) throw pre;
    const ano = String(obra.data_inicio || obra.created_at).slice(0, 4);
    const pf = await folder(prefeitura.nome, 'root');
    const af = await folder(ano, pf);
    const of = await folder('Obras', af);
    const wf = await folder(obra.id, of);
    const mf = await folder(`Medição ${medicao.data_medicao} ${medicaoId}`, wf);
    const boundary = `medicao-${crypto.randomUUID()}`;
    const metadata = { name: `${tipo === 'medicao' ? 'Medição' : 'Relatório fotográfico'} - ${file.name}`, mimeType: 'application/pdf', parents: [mf] };
    const body = new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: application/pdf\r\n\r\n`, bytes, `\r\n--${boundary}--`]);
    const uploaded = await (await call('/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${boundary}` }, body })).json();
    let saved = false;
    try {
      await call(`/drive/v3/files/${uploaded.id}/permissions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'reader', type: 'anyone' }) });
      const url = uploaded.webViewLink || `https://drive.google.com/file/d/${uploaded.id}/view`;
      const campo = campos[tipo];
      let update = client.from('obra_medicoes').update({ [campo]: url }).eq('id', medicaoId);
      update = medicao[campo] ? update.eq(campo, medicao[campo]) : update.is(campo, null);
      const { data, error } = await update.select('id').maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('A medição mudou durante o envio. Recarregue e tente novamente.');
      saved = true;
      return resposta({ url, folder: `${prefeitura.nome}/${ano}/Obras/${obra.id}/Medição ${medicao.data_medicao}`, success: true });
    } finally {
      if (!saved) {
        try { await call(`/drive/v3/files/${uploaded.id}`, { method: 'DELETE' }); }
        catch (cleanup) { console.error('Não foi possível remover upload incompleto:', cleanup); }
      }
    }
  } catch (e) {
    return resposta({ error: e instanceof Error ? e.message : 'Não foi possível enviar o PDF.' }, 502);
  }
});