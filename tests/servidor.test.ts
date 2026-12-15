import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";

const servidor = criarServidor();
let base = "";
before(async () => {
  await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

test("health e UI", async () => {
  const h = await (await fetch(base + "/api/health")).json();
  assert.equal(h.agente, "ara534");
  assert.equal(h.porta, 5340);
  const html = await (await fetch(base + "/")).text();
  assert.match(html, /Idiomas/);
  assert.match(html, /varal/i);
});

test("api demo traz cartões e stats", async () => {
  const d = await (await fetch(base + "/api/demo")).json();
  assert.equal(d.cartoes.length, 12);
  assert.equal(d.stats.vencidosHoje, 6);
});

test("api responder confere sem acento", async () => {
  const r = await fetch(base + "/api/responder", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: "c01", resposta: "maca" }),
  });
  const d = await r.json();
  assert.equal(d.correto, true);
  assert.equal(d.esperado, "maçã");
});

test("api revisar aplica SM-2 e 404 para id inválido", async () => {
  const r = await fetch(base + "/api/revisar", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: "c02", qualidade: 1 }),
  });
  const d = await r.json();
  assert.equal(d.intervaloDias, 1);
  assert.equal(d.vencimento, "2026-12-16");
  const r404 = await fetch(base + "/api/revisar", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: "zz", qualidade: 5 }),
  });
  assert.equal(r404.status, 404);
});
