import { baralhoDemo, estatisticas, quiz, revisar, vencidos, HOJE_DEMO } from "./idiomas.ts";

export function demo(): string {
  const baralho = baralhoDemo();
  const stats = estatisticas(baralho);
  const fila = vencidos(baralho);
  const perguntas = quiz(baralho, 5, 534);
  const revisado = revisar(baralho[0], 5); // apple, qualidade 5
  const esquecido = revisar(baralho[1], 1); // bread, qualidade 1
  const linhas = [
    "ARA 534 — Idiomas (demo determinística, offline)",
    `Baralho de exemplo (inglês → pt-BR): ${stats.total} cartões · temas: ${Object.entries(stats.porTema).map(([t, n]) => `${t} ${n}`).join(", ")}`,
    `Vencidos hoje (${HOJE_DEMO}): ${stats.vencidosHoje} — ${fila.map((c) => c.frente).join(", ")}`,
    `Próximos 7 dias (vencimentos/dia): ${stats.proximos7Dias.join(" ")}`,
    `Revisão SM-2: apple qualidade 5 → intervalo ${revisado.intervaloDias} dia(s), facilidade ${revisado.facilidade}, vence ${revisado.vencimento}`,
    `Revisão SM-2: bread qualidade 1 → recomeça, intervalo ${esquecido.intervaloDias} dia, vence ${esquecido.vencimento}`,
    "Quiz (seed 534, 5 perguntas):",
    ...perguntas.map((p, i) => `  ${i + 1}. ${p.cartao.frente} → ${p.opcoes.map((o, j) => `${j === p.correta ? "*" : ""}${o}`).join(" | ")}`),
  ];
  return linhas.join("\n") + "\n";
}
