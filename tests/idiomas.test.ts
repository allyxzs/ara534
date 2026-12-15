import { test } from "node:test";
import assert from "node:assert/strict";
import { baralhoDemo, buscar, conferirResposta, distancia, estatisticas, normalizar, quiz, revisar, somarDias, vencidos } from "../src/idiomas.ts";
import { demo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("baralho de exemplo tem 12 cartões em 4 temas", () => {
  const b = baralhoDemo();
  assert.equal(b.length, 12);
  assert.deepEqual(estatisticas(b).porTema, { comida: 3, viagem: 3, rotina: 3, estudo: 3 });
});

test("vencidos hoje são 6", () => {
  assert.equal(vencidos(baralhoDemo()).length, 6);
  assert.equal(estatisticas(baralhoDemo()).vencidosHoje, 6);
});

test("normalizar tira acento e caixa", () => {
  assert.equal(normalizar("  MaçÃ "), "maca");
  assert.equal(distancia("maca", "maca"), 0);
  assert.equal(distancia("livro", "livra"), 1);
});

test("conferirResposta aceita sem acento, alternativa e 1 erro de digitação", () => {
  const b = baralhoDemo();
  assert.ok(conferirResposta(b[0], "maca"));
  assert.ok(conferirResposta(b[4], "ingresso")); // ticket: passagem / ingresso
  assert.ok(conferirResposta(b[9], "livra")); // book→livro, 1 letra
  assert.ok(!conferirResposta(b[0], "banana"));
  assert.ok(!conferirResposta(b[0], ""));
});

test("SM-2: qualidade 5 avança, qualidade 1 recomeça", () => {
  const b = baralhoDemo();
  const ok = revisar(b[0], 5);
  assert.equal(ok.repeticoes, 1);
  assert.equal(ok.intervaloDias, 1);
  assert.equal(ok.vencimento, "2026-12-16");
  assert.equal(ok.facilidade, 2.6);
  const erro = revisar(b[1], 1);
  assert.equal(erro.repeticoes, 0);
  assert.equal(erro.intervaloDias, 1);
  assert.throws(() => revisar(b[0], 9));
});

test("SM-2: terceira repetição multiplica pela facilidade", () => {
  const c = { ...baralhoDemo()[2], repeticoes: 2, intervaloDias: 6, facilidade: 2.5 };
  const r = revisar(c, 4);
  assert.equal(r.repeticoes, 3);
  assert.equal(r.intervaloDias, 15);
});

test("somarDias cruza o mês", () => {
  assert.equal(somarDias("2026-12-15", 6), "2026-12-21");
  assert.equal(somarDias("2026-12-31", 1), "2027-01-01");
});

test("quiz determinístico com seed 534", () => {
  const a = quiz(baralhoDemo(), 5, 534);
  const b = quiz(baralhoDemo(), 5, 534);
  assert.deepEqual(a.map((p) => p.cartao.id), b.map((p) => p.cartao.id));
  for (const p of a) {
    assert.equal(p.opcoes.length, 4);
    assert.equal(p.opcoes[p.correta], p.cartao.verso);
  }
  assert.throws(() => quiz(baralhoDemo(), 99));
});

test("buscar acha por frente, verso e tema", () => {
  assert.equal(buscar(baralhoDemo(), "apple").length, 1);
  assert.equal(buscar(baralhoDemo(), "manha").length, 2); // manhã + amanhã
  assert.equal(buscar(baralhoDemo(), "viagem").length, 3);
});

test("demo e gráfico determinísticos", () => {
  assert.equal(demo(), demo());
  assert.match(demo(), /12 cartões/);
  assert.match(demo(), /Vencidos hoje \(2026-12-15\): 6/);
  assert.equal(graficoSVG(), graficoSVG());
  assert.ok(graficoSVG().startsWith("<svg"));
});
