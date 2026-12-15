import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { baralhoDemo, conferirResposta, estatisticas, quiz, revisar, HOJE_DEMO } from "./idiomas.ts";
import { demo } from "./demo.ts";
import { paginaHTML } from "./pagina.ts";

function json(res: ServerResponse, status: number, valor: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(valor));
}

async function corpo(req: IncomingMessage): Promise<Record<string, unknown>> {
  const partes: Buffer[] = [];
  for await (const p of req) partes.push(p as Buffer);
  const texto = Buffer.concat(partes).toString("utf8");
  return texto ? (JSON.parse(texto) as Record<string, unknown>) : {};
}

export function criarServidor() {
  const baralho = baralhoDemo();
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1:5340");
    try {
      if (url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(paginaHTML);
      } else if (url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara534", nome: "Idiomas", porta: 5340 });
      } else if (url.pathname === "/api/demo") {
        json(res, 200, { hoje: HOJE_DEMO, cartoes: baralho, stats: estatisticas(baralho), texto: demo() });
      } else if (url.pathname === "/api/quiz") {
        const n = Number(url.searchParams.get("n") ?? 5);
        json(res, 200, { perguntas: quiz(baralho, n, 534).map((p) => ({ frente: p.cartao.frente, opcoes: p.opcoes, correta: p.correta })) });
      } else if (url.pathname === "/api/responder" && req.method === "POST") {
        const { id, resposta } = await corpo(req);
        const cartao = baralho.find((c) => c.id === id);
        if (!cartao) return json(res, 404, { erro: `cartão não encontrado: ${String(id)}` });
        json(res, 200, { correto: conferirResposta(cartao, String(resposta ?? "")), esperado: cartao.verso });
      } else if (url.pathname === "/api/revisar" && req.method === "POST") {
        const { id, qualidade } = await corpo(req);
        const i = baralho.findIndex((c) => c.id === id);
        if (i < 0) return json(res, 404, { erro: `cartão não encontrado: ${String(id)}` });
        baralho[i] = revisar(baralho[i], Number(qualidade));
        json(res, 200, baralho[i]);
      } else {
        json(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
    }
  });
}

export function serve(): void {
  criarServidor().listen(5340, "127.0.0.1", () =>
    console.log("ARA 534 — Idiomas em http://127.0.0.1:5340 (Ctrl+C para sair)"));
}
