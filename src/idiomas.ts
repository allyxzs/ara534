// Núcleo de idiomas: cartões de vocabulário, revisão espaçada (SM-2
// simplificado), quiz determinístico e checagem de resposta tolerante.
// Só biblioteca padrão do Node; nenhum dado sai da máquina.

export interface Cartao {
  id: string;
  frente: string; // palavra na língua-alvo
  verso: string; // tradução pt-BR
  exemplo: string;
  tema: string;
  repeticoes: number;
  facilidade: number; // ease factor SM-2
  intervaloDias: number;
  vencimento: string; // ISO yyyy-mm-dd
}

export const HOJE_DEMO = "2026-12-15";

export function baralhoDemo(): Cartao[] {
  const base: Array<[string, string, string, string]> = [
    ["apple", "maçã", "I eat an apple every morning.", "comida"],
    ["bread", "pão", "The bread is still warm.", "comida"],
    ["coffee", "café", "She drinks coffee without sugar.", "comida"],
    ["train", "trem", "The train leaves at nine.", "viagem"],
    ["ticket", "passagem / ingresso", "I bought a ticket to Lisbon.", "viagem"],
    ["map", "mapa", "This map shows the old town.", "viagem"],
    ["morning", "manhã", "Good morning, how are you?", "rotina"],
    ["tomorrow", "amanhã", "See you tomorrow at work.", "rotina"],
    ["yesterday", "ontem", "Yesterday it rained all day.", "rotina"],
    ["book", "livro", "This book is about the sea.", "estudo"],
    ["question", "pergunta", "That is a good question.", "estudo"],
    ["answer", "resposta", "Her answer was very clear.", "estudo"],
  ];
  const venc = ["2026-12-15", "2026-12-15", "2026-12-16", "2026-12-15", "2026-12-17", "2026-12-20",
    "2026-12-15", "2026-12-18", "2026-12-15", "2026-12-19", "2026-12-15", "2026-12-21"];
  return base.map(([frente, verso, exemplo, tema], i) => ({
    id: `c${String(i + 1).padStart(2, "0")}`, frente, verso, exemplo, tema,
    repeticoes: i % 3, facilidade: 2.5, intervaloDias: [0, 1, 6][i % 3], vencimento: venc[i],
  }));
}

export function normalizar(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, " ");
}

export function distancia(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[m][n];
}

/** Aceita a tradução exata (sem acento/caixa), uma das alternativas com
 *  "/" ou erro de digitação de 1 letra em palavras com 5+ letras. */
export function conferirResposta(cartao: Cartao, resposta: string): boolean {
  const r = normalizar(resposta);
  if (!r) return false;
  return cartao.verso.split("/").some((alt) => {
    const alvo = normalizar(alt);
    return r === alvo || (alvo.length >= 5 && distancia(r, alvo) <= 1);
  });
}

export function somarDias(iso: string, dias: number): string {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** SM-2 simplificado: qualidade 0–5 (<3 = errou, recomeça amanhã). */
export function revisar(cartao: Cartao, qualidade: number, hoje: string = HOJE_DEMO): Cartao {
  if (!Number.isInteger(qualidade) || qualidade < 0 || qualidade > 5)
    throw new Error(`qualidade fora da faixa 0–5: ${qualidade}`);
  const c = { ...cartao };
  if (qualidade < 3) {
    c.repeticoes = 0;
    c.intervaloDias = 1;
  } else {
    c.repeticoes += 1;
    c.intervaloDias = c.repeticoes === 1 ? 1 : c.repeticoes === 2 ? 6 : Math.round(cartao.intervaloDias * c.facilidade);
  }
  c.facilidade = Math.max(1.3, Math.round((c.facilidade + (0.1 - (5 - qualidade) * (0.08 + (5 - qualidade) * 0.02))) * 100) / 100);
  c.vencimento = somarDias(hoje, c.intervaloDias);
  return c;
}

export function vencidos(cartoes: Cartao[], hoje: string = HOJE_DEMO): Cartao[] {
  return cartoes.filter((c) => c.vencimento <= hoje);
}

export interface Stats {
  total: number; vencidosHoje: number; porTema: Record<string, number>;
  proximos7Dias: number[]; // vencimentos por dia a partir de hoje
}

export function estatisticas(cartoes: Cartao[], hoje: string = HOJE_DEMO): Stats {
  const porTema: Record<string, number> = {};
  for (const c of cartoes) porTema[c.tema] = (porTema[c.tema] ?? 0) + 1;
  const proximos7Dias = Array.from({ length: 7 }, (_, i) =>
    cartoes.filter((c) => c.vencimento === somarDias(hoje, i)).length);
  return { total: cartoes.length, vencidosHoje: vencidos(cartoes, hoje).length, porTema, proximos7Dias };
}

// Gerador pseudoaleatório determinístico (mulberry32) para o quiz.
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Pergunta { cartao: Cartao; opcoes: string[]; correta: number }

export function quiz(cartoes: Cartao[], n: number = 5, seed: number = 534): Pergunta[] {
  if (n < 1 || n > cartoes.length) throw new Error(`n fora da faixa 1–${cartoes.length}: ${n}`);
  const rand = rng(seed);
  const embaralhados = [...cartoes];
  for (let i = embaralhados.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [embaralhados[i], embaralhados[j]] = [embaralhados[j], embaralhados[i]];
  }
  return embaralhados.slice(0, n).map((cartao) => {
    const erradas = embaralhados.filter((c) => c.id !== cartao.id).slice(0, 3).map((c) => c.verso);
    const opcoes = [...erradas];
    const correta = Math.floor(rand() * 4);
    opcoes.splice(correta, 0, cartao.verso);
    return { cartao, opcoes, correta };
  });
}

export function buscar(cartoes: Cartao[], termo: string): Cartao[] {
  const t = normalizar(termo);
  return cartoes.filter((c) => normalizar(c.frente).includes(t) || normalizar(c.verso).includes(t) || normalizar(c.tema).includes(t));
}
