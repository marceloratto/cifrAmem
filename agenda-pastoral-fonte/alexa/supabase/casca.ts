// @ts-nocheck
// Skill "Agenda Pastoral" para a Alexa — Edge Function da Supabase (Deno).
// ARQUIVO GERADO por alexa/gerar-supabase.js a partir de alexa/supabase/casca.ts e alexa/lambda/*.js. Não editar à mão.
//
// Segredo necessário (Supabase › Edge Functions › Secrets):
//   AGENDA_ALEXA_SKILL_ID = o Skill ID da skill (amzn1.ask.skill....)
// Na função, desligar "Verify JWT" (a Alexa não manda login da Supabase; a origem é conferida abaixo).

/*__MODULOS__*/

// ---------- Conferência de que o pedido veio da Alexa (exigência da Amazon para endpoints HTTPS)
// 1) endereço do certificado: https://s3.amazonaws.com/echo.api/...   2) certificado válido, para echo-api.amazon.com,
// encadeado até uma raiz conhecida   3) assinatura do corpo (Signature-256)   4) horário do pedido (até 150 s)   5) Skill ID.

const RAIZES = /^(Amazon Root CA [1-4]|Starfield Services Root Certificate Authority - G2|Starfield Class 2 Certification Authority|DigiCert Global Root (CA|G2|G3)|DigiCert High Assurance EV Root CA)$/;

function b64(s: string): Uint8Array { const b = atob(s.replace(/\s+/g, '')); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

// DER mínimo: lê um elemento (tag, onde começa o conteúdo, onde termina)
function el(u: Uint8Array, p: number) {
  const tag = u[p]; let len = u[p + 1], h = 2;
  if (len & 0x80) { const n = len & 0x7f; len = 0; for (let i = 0; i < n; i++) len = len * 256 + u[p + 2 + i]; h = 2 + n; }
  return { tag, ini: p, c: p + h, fim: p + h + len };
}
function filhos(u: Uint8Array, e: any) { const L = []; let p = e.c; while (p < e.fim) { const x = el(u, p); L.push(x); p = x.fim; } return L; }
const hex = (u: Uint8Array, e: any) => Array.from(u.slice(e.c, e.fim)).map(b => b.toString(16).padStart(2, '0')).join('');
const txt = (u: Uint8Array, e: any) => new TextDecoder().decode(u.slice(e.c, e.fim));

function hora(u: Uint8Array, e: any): number {
  const s = txt(u, e);
  const m = e.tag === 0x17 ? /^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/.exec(s) : /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/.exec(s);
  if (!m) throw new Error('data do certificado');
  let y = +m[1]; if (e.tag === 0x17) y += y < 50 ? 2000 : 1900;
  return Date.UTC(y, +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
}
// nome do certificado: CN; se não houver (raízes antigas), a unidade (OU) ou a organização (O)
function nomeCN(u: Uint8Array, e: any): string {
  const A: Record<string, string> = {};
  for (const rdn of filhos(u, e)) for (const atv of filhos(u, rdn)) { const [oid, v] = filhos(u, atv); A[hex(u, oid)] = txt(u, v); }
  return A['550403'] || A['55040b'] || A['55040a'] || '';
}

const ALG: Record<string, any> = {
  '2a864886f70d01010b': { imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, ver: { name: 'RSASSA-PKCS1-v1_5' } },
  '2a864886f70d01010c': { imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-384' }, ver: { name: 'RSASSA-PKCS1-v1_5' } },
  '2a864886f70d01010d': { imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-512' }, ver: { name: 'RSASSA-PKCS1-v1_5' } },
  '2a8648ce3d040302': { ec: 'SHA-256' },
  '2a8648ce3d040303': { ec: 'SHA-384' },
};
const CURVA: Record<string, string> = { '2a8648ce3d030107': 'P-256', '2b81040022': 'P-384' };

// Certificado PEM -> partes que interessam
function lerCert(pem: string) {
  const u = b64(pem.replace(/-----[^-]+-----/g, ''));
  const [tbs, alg, sig] = filhos(u, el(u, 0));
  let T = filhos(u, tbs); if (T[0].tag === 0xa0) T = T.slice(1);
  const [, , emissor, validade, sujeito, spki, ...resto] = T;
  const [nb, na] = filhos(u, validade);
  const dns: string[] = [];
  const ext = resto.find(x => x.tag === 0xa3);
  if (ext) for (const e of filhos(u, filhos(u, ext)[0])) {
    const F = filhos(u, e);
    if (hex(u, F[0]) === '551d11') { const os = F[F.length - 1], gn = el(u, os.c); for (const n of filhos(u, gn)) if (n.tag === 0x82) dns.push(txt(u, n)); }
  }
  const spkiF = filhos(u, spki), spkiAlg = filhos(u, spkiF[0]);
  const bit = el(u, sig.ini);
  return {
    tbs: u.slice(tbs.ini, tbs.fim), alg: hex(u, filhos(u, alg)[0]), sig: u.slice(bit.c + 1, bit.fim),
    emissor: nomeCN(u, emissor), sujeito: nomeCN(u, sujeito), ini: hora(u, nb), fim: hora(u, na), dns,
    spki: u.slice(spki.ini, spki.fim), chaveAlg: hex(u, spkiAlg[0]), curva: spkiAlg[1] && spkiAlg[1].tag === 0x06 ? hex(u, spkiAlg[1]) : '',
  };
}

// assinatura ECDSA em DER -> formato bruto (r||s) que o WebCrypto usa
function ecBruto(d: Uint8Array, n: number): Uint8Array {
  const [r, s] = filhos(d, el(d, 0)), out = new Uint8Array(2 * n);
  const pos = (e: any, o: number) => { let v = d.slice(e.c, e.fim); while (v.length > n && v[0] === 0) v = v.slice(1); out.set(v, o + n - v.length); };
  pos(r, 0); pos(s, n); return out;
}

// confere que "filho" foi assinado pela chave de "pai"
async function assinadoPor(filho: any, pai: any): Promise<boolean> {
  const a = ALG[filho.alg]; if (!a) return false;
  if (a.ec) {
    const curva = CURVA[pai.curva]; if (!curva) return false;
    const k = await crypto.subtle.importKey('spki', pai.spki, { name: 'ECDSA', namedCurve: curva }, false, ['verify']);
    return crypto.subtle.verify({ name: 'ECDSA', hash: a.ec }, k, ecBruto(filho.sig, curva === 'P-256' ? 32 : 48), filho.tbs);
  }
  const k = await crypto.subtle.importKey('spki', pai.spki, a.imp, false, ['verify']);
  return crypto.subtle.verify(a.ver, k, filho.sig, filho.tbs);
}

const CADEIAS = new Map<string, any[]>();
async function origemAlexa(req: Request, corpo: string, env: any, opc: any = {}): Promise<string> {
  const url = req.headers.get('SignatureCertChainUrl') || '', sig = req.headers.get('Signature-256') || '';
  if (!url || !sig) return 'sem assinatura';
  let u: URL; try { u = new URL(url); } catch { return 'endereço do certificado'; }
  if (!opc.testeUrl && (u.protocol !== 'https:' || u.hostname.toLowerCase() !== 's3.amazonaws.com' || !u.pathname.startsWith('/echo.api/') || (u.port && u.port !== '443'))) return 'endereço do certificado';
  let C = CADEIAS.get(u.href);
  if (!C) {
    const r = await fetch(u.href); if (!r.ok) return 'baixar certificado';
    const P = (await r.text()).match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g) || [];
    C = P.map(lerCert); if (!C.length) return 'certificado vazio';
    if (CADEIAS.size > 20) CADEIAS.clear();
    CADEIAS.set(u.href, C);
  }
  const agora = opc.agora || Date.now(), f = C[0];
  if (agora < f.ini || agora > f.fim) return 'certificado vencido';
  if (!f.dns.includes('echo-api.amazon.com')) return 'certificado de outro site';
  for (let i = 0; i < C.length - 1; i++) if (!(await assinadoPor(C[i], C[i + 1]))) return 'cadeia de certificados';
  const ult = C[C.length - 1];
  if (!opc.testeRaiz && !RAIZES.test(ult.emissor)) return 'raiz desconhecida: ' + ult.emissor;
  const k = await crypto.subtle.importKey('spki', f.spki, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify({ name: 'RSASSA-PKCS1-v1_5' }, k, b64(sig), new TextEncoder().encode(corpo)))) return 'assinatura não confere';
  const ts = Date.parse(env && env.request && env.request.timestamp);
  if (!ts || Math.abs(agora - ts) > 150000) return 'pedido fora do horário';
  return '';
}

async function tratar(req: Request, opc: any = {}): Promise<Response> {
  if (req.method !== 'POST') return new Response('Agenda Pastoral — skill da Alexa.', { status: 200 });
  const corpo = await req.text();
  let env: any; try { env = JSON.parse(corpo); } catch { return new Response('JSON inválido', { status: 400 }); }
  const erro = await origemAlexa(req, corpo, env, opc);
  if (erro) { console.log('pedido recusado:', erro); return new Response('Pedido recusado', { status: 400 }); }
  const id = (env.context && env.context.System && env.context.System.application && env.context.System.application.applicationId) || (env.session && env.session.application && env.session.application.applicationId);
  const meu = opc.skillId || Deno.env.get('AGENDA_ALEXA_SKILL_ID') || '';
  if (!meu || id !== meu) { console.log('Skill ID diferente:', id); return new Response('Skill ID', { status: 400 }); }
  const r = await require('./skill').responder(env);
  return new Response(JSON.stringify(r), { headers: { 'Content-Type': 'application/json;charset=UTF-8' } });
}

if (typeof Deno !== 'undefined' && Deno.serve && !globalThis.__TESTE__) Deno.serve(req => tratar(req));
globalThis.__agendaAlexa = { tratar, lerCert, origemAlexa, responder: (e: any) => require('./skill').responder(e) };
