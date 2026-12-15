import { baralhoDemo, estatisticas, somarDias, HOJE_DEMO } from "./idiomas.ts";

/** SVG dos vencimentos dos próximos 7 dias, gerado pelo próprio código. */
export function graficoSVG(): string {
  const stats = estatisticas(baralhoDemo());
  const W = 820, H = 460, base = 380, topo = 110;
  const max = Math.max(...stats.proximos7Dias, 1);
  const dias = ["hoje", "+1d", "+2d", "+3d", "+4d", "+5d", "+6d"];
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<rect width="${W}" height="${H}" fill="#fdf6e3"/>`,
    `<text x="40" y="44" font-family="Verdana,sans-serif" font-size="24" fill="#33302a">ARA 534 — cartões vencendo por dia</text>`,
    // varal decorativo
    `<path d="M30 78 Q 410 118 790 78" fill="none" stroke="#8a7a5c" stroke-width="2"/>`,
  ];
  stats.proximos7Dias.forEach((n, i) => {
    const x = 56 + i * 102, largura = 64;
    const h = n === 0 ? 3 : Math.round((n * (base - topo)) / max);
    const cor = i === 0 ? "#c0392b" : "#2e7d6b";
    partes.push(`<rect x="${x}" y="${base - h}" width="${largura}" height="${h}" rx="4" fill="${cor}"/>`);
    partes.push(`<text x="${x + largura / 2}" y="${base - h - 8}" text-anchor="middle" font-family="Verdana,sans-serif" font-size="16" fill="#33302a">${n}</text>`);
    partes.push(`<text x="${x + largura / 2}" y="${base + 24}" text-anchor="middle" font-family="Verdana,sans-serif" font-size="15" fill="#33302a">${dias[i]}</text>`);
    partes.push(`<text x="${x + largura / 2}" y="${base + 44}" text-anchor="middle" font-family="Verdana,sans-serif" font-size="12" fill="#8a7a5c">${somarDias(HOJE_DEMO, i).slice(5)}</text>`);
  });
  partes.push(`<line x1="40" y1="${base}" x2="780" y2="${base}" stroke="#33302a" stroke-width="2"/>`);
  partes.push(`<text x="40" y="446" font-family="Verdana,sans-serif" font-size="14" fill="#8a7a5c">Baralho de exemplo local · ${stats.total} cartões · ${stats.vencidosHoje} vencidos hoje (${HOJE_DEMO})</text>`);
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
