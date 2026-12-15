# ARA 534 — Idiomas

![Demo do ARA 534](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 534: cartões apple e maçã no varal">

**Conversação, vocabulário e imersão — cartões no varal, revisão espaçada local.**

O ARA 534 é um agente de domínio da família ARA: um treinador de idiomas
determinístico que roda só na sua máquina (TypeScript no Node 22+, apenas
biblioteca padrão, zero dependências). Baralho de vocabulário com revisão
espaçada SM-2 de verdade, quiz com seed fixa e checagem de resposta
tolerante a acentos e a um erro de digitação. Sem integração externa, sem
IA fingida, sem dados ao vivo: o baralho de exemplo é local e editável.

## O que faz

- **Cartões de vocabulário** frente/verso com frase de exemplo e tema
  (comida, viagem, rotina, estudo no baralho de exemplo inglês → pt-BR).
- **Revisão espaçada SM-2 simplificada**: qualidade 0–5 ajusta facilidade,
  repetições e intervalo (1 dia → 6 dias → intervalo × facilidade);
  qualidade < 3 recomeça no dia seguinte.
- **Fila do dia e estatísticas**: vencidos hoje, vencimentos dos próximos
  7 dias e contagem por tema.
- **Quiz determinístico** (seed 534, mulberry32): 4 alternativas por
  pergunta, sempre o mesmo para o mesmo baralho.
- **Resposta tolerante**: ignora acento/caixa, aceita alternativas com
  `/` (ex.: ticket = passagem / ingresso) e 1 letra errada em palavras
  com 5+ letras (distância de Levenshtein).

## Exemplo real (demo determinística)

```console
$ ./bin/ara534 demo
ARA 534 — Idiomas (demo determinística, offline)
Baralho de exemplo (inglês → pt-BR): 12 cartões · temas: comida 3, viagem 3, rotina 3, estudo 3
Vencidos hoje (2026-12-15): 6 — apple, bread, train, morning, yesterday, question
Próximos 7 dias (vencimentos/dia): 6 1 1 1 1 1 1
Revisão SM-2: apple qualidade 5 → intervalo 1 dia(s), facilidade 2.6, vence 2026-12-16
Revisão SM-2: bread qualidade 1 → recomeça, intervalo 1 dia, vence 2026-12-16
Quiz (seed 534, 5 perguntas):
  1. bread → amanhã | resposta | *pão | maçã
  2. tomorrow → pão | resposta | maçã | *amanhã
  3. answer → pão | amanhã | maçã | *resposta
  4. apple → pão | *maçã | amanhã | resposta
  5. map → *mapa | pão | amanhã | resposta
```

![Interface: varal de cartões](assets/print.png)

![Gráfico de vencimentos](assets/grafico.svg)

O `assets/grafico.svg` é gerado pelo próprio código
(`./bin/ara534 grafico assets/grafico.svg`), determinístico byte a byte:
cartões vencendo por dia nos próximos 7 dias (6 hoje, depois 1 por dia).

## Como rodar (CLI)

Requer Node 22.18+ (type stripping nativo). Sem `npm install`.

```bash
./bin/ara534 demo
./bin/ara534 fila
./bin/ara534 quiz 5
./bin/ara534 buscar viagem
./bin/ara534 revisar c01 5
./bin/ara534 stats
./bin/ara534 baralho exemplo/baralho.json
./bin/ara534 grafico assets/grafico.svg
./bin/ara534 --help
```

O baralho de exemplo editável fica em `exemplo/baralho.json` (mesmo
formato aceito pelo comando `baralho`).

## Interface web

```bash
./bin/ara534 serve
# http://127.0.0.1:5340
```

Varal de cartões pendurados com pregadores: clique para virar e ver
tradução e frase de exemplo, marque "sei ✓" ou "não sei" para aplicar o
SM-2 na hora (a próxima revisão aparece no cartão) e use o teste rápido
de digitação. Contorno vermelho = cartão vencido hoje.

## API JSON (só localhost)

| Rota | Descrição |
| --- | --- |
| `GET /api/health` | `{"ok":true,"agente":"ara534","porta":5340}` |
| `GET /api/demo` | cartões, estatísticas e texto da demo |
| `GET /api/quiz?n=5` | perguntas determinísticas com alternativas |
| `POST /api/responder` | `{"id":"c01","resposta":"maca"}` → `{"correto":true}` |
| `POST /api/revisar` | `{"id":"c01","qualidade":5}` → cartão atualizado (SM-2) |

## Testes

```bash
make test    # node --test tests/*.test.ts (14 testes)
make check   # testes + gráfico byte a byte + demo
```

Cobrem baralho/temas, vencidos, normalização e Levenshtein, conferência
de resposta, SM-2 (avanço, recomeço e multiplicação pela facilidade),
quiz determinístico, busca, demo/gráfico e o servidor (health, UI,
demo, responder e revisar via API).

## Privacidade

Tudo roda em `127.0.0.1:5340`, sem rede externa, sem CDN, sem telemetria.
Nenhum dado sai da sua máquina.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja `LICENSE`.
