import { readFileSync, writeFileSync } from "node:fs";
import { baralhoDemo, buscar, estatisticas, quiz, revisar, vencidos, type Cartao } from "./idiomas.ts";
import { demo } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { serve } from "./servidor.ts";

const VERSAO = "1.0.0";
const AJUDA = `ARA 534 — Idiomas (local e privado, só stdlib do Node)

Uso: ara534 <comando> [args]
  demo                       demonstração determinística offline
  serve                      interface web em http://127.0.0.1:5340
  grafico [arquivo]          SVG de vencimentos (padrão: stdout)
  fila                       cartões vencidos hoje no baralho de exemplo
  quiz [n]                   quiz determinístico (seed 534)
  buscar <termo>             busca no baralho de exemplo
  revisar <id> <qualidade>   SM-2: ex.: revisar c01 5
  stats                      estatísticas do baralho
  baralho <arquivo.json>     estatísticas de um baralho seu
  --version | --help
`;

const args = process.argv.slice(2);
const cmd = args[0] ?? "--help";
try {
  switch (cmd) {
    case "--version": case "version": console.log("ara534", VERSAO); break;
    case "--help": case "-h": case "help": console.log(AJUDA); break;
    case "demo": process.stdout.write(demo()); break;
    case "serve": serve(); break;
    case "grafico":
      if (args[1]) writeFileSync(args[1], graficoSVG()); else process.stdout.write(graficoSVG());
      break;
    case "fila":
      for (const c of vencidos(baralhoDemo())) console.log(`${c.id} ${c.frente} → ${c.verso} [${c.tema}] vence ${c.vencimento}`);
      break;
    case "quiz": {
      const perguntas = quiz(baralhoDemo(), Number(args[1] ?? 5), 534);
      perguntas.forEach((p, i) => {
        console.log(`${i + 1}. ${p.cartao.frente}`);
        p.opcoes.forEach((o, j) => console.log(`   ${"abcd"[j]}) ${o}${j === p.correta ? "  ← correta" : ""}`));
      });
      break;
    }
    case "buscar": {
      const achados = buscar(baralhoDemo(), args[1] ?? "");
      if (!achados.length) console.log("nada encontrado");
      for (const c of achados) console.log(`${c.id} ${c.frente} → ${c.verso} [${c.tema}]`);
      break;
    }
    case "revisar": {
      const cartao = baralhoDemo().find((c) => c.id === args[1]);
      if (!cartao) throw new Error(`cartão não encontrado: ${args[1] ?? ""}`);
      const novo = revisar(cartao, Number(args[2] ?? 5));
      console.log(`${novo.frente}: intervalo ${novo.intervaloDias} dia(s), facilidade ${novo.facilidade}, vence ${novo.vencimento}`);
      break;
    }
    case "stats": case "baralho": {
      const cartoes: Cartao[] = cmd === "baralho"
        ? (JSON.parse(readFileSync(args[1], "utf8")) as Cartao[])
        : baralhoDemo();
      const s = estatisticas(cartoes);
      console.log(`${s.total} cartões · ${s.vencidosHoje} vencidos hoje`);
      console.log("por tema:", Object.entries(s.porTema).map(([t, n]) => `${t} ${n}`).join(", "));
      console.log("próximos 7 dias:", s.proximos7Dias.join(" "));
      break;
    }
    default:
      console.error(`comando desconhecido: ${cmd}\n\n${AJUDA}`);
      process.exit(2);
  }
} catch (e) {
  console.error("erro:", e instanceof Error ? e.message : String(e));
  process.exit(1);
}
