// UI-objeto: varal de cartões de vocabulário pendurados com pregadores,
// sobre parede de estudo. Virar o cartão, responder e marcar qualidade.
export const paginaHTML = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 534 — Idiomas</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Verdana,Geneva,sans-serif;color:#33302a;
background:linear-gradient(#f3e9d2,#e9dcc0);min-height:100vh}
.quarto{max-width:1080px;margin:0 auto;padding:24px 16px 44px}
h1{margin:0;font-size:30px} .sub{color:#8a7a5c;margin:4px 0 6px}
.placar{display:inline-block;background:#33302a;color:#fdf6e3;border-radius:4px;padding:6px 14px;font-size:15px}
.varal{position:relative;margin-top:8px}
.corda{height:46px}
.cartoes{display:flex;flex-wrap:wrap;gap:26px 20px;padding:0 6px}
.cartao{width:150px;min-height:170px;background:#fffdf4;border:1px solid #d8c9a8;border-radius:4px;
box-shadow:0 8px 16px #0003;padding:26px 12px 12px;position:relative;cursor:pointer;text-align:center;
transition:transform .25s}
.cartao:nth-child(odd){transform:rotate(-1.6deg)} .cartao:nth-child(even){transform:rotate(1.4deg)}
.cartao:hover{transform:rotate(0) translateY(3px)}
.pregador{position:absolute;top:-16px;left:50%;transform:translateX(-50%);width:14px;height:34px;
background:linear-gradient(#d9a441,#b97f26);border-radius:3px;box-shadow:inset 0 0 0 2px #0002}
.pregador:after{content:"";position:absolute;left:2px;right:2px;top:14px;height:3px;background:#8a5f1a}
.tema{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#2e7d6b}
.frente{font-size:25px;font-weight:bold;margin:8px 0 4px}
.verso{display:none;font-size:19px;color:#c0392b;margin:6px 0}
.exemplo{display:none;font-size:13px;font-style:italic;color:#6b6250;line-height:1.45}
.cartao.virado .verso,.cartao.virado .exemplo{display:block}
.cartao.virado .dica{display:none}
.dica{font-size:12px;color:#b3a582;margin-top:10px}
.vencido{outline:3px solid #c0392b55}
.botoes{display:none;gap:6px;justify-content:center;margin-top:10px}
.cartao.virado .botoes{display:flex}
button{font:inherit;font-size:13px;cursor:pointer;border:0;border-radius:4px;padding:6px 10px;color:#fff}
.sei{background:#2e7d6b}.naosei{background:#c0392b}
.cartao.feito{opacity:.55}
.resposta{margin-top:26px;background:#fffdf4;border:1px solid #d8c9a8;border-radius:4px;padding:16px 18px}
.resposta input{font:inherit;padding:7px 10px;border:1px solid #b9a888;border-radius:4px;width:260px;max-width:70%}
.resposta button{background:#33302a;font-size:15px;padding:8px 16px}
#retorno{margin-left:10px;font-weight:bold}
.rodape{color:#8a7a5c;font-style:italic;margin-top:18px;font-size:14px}
</style></head><body><div class="quarto">
<h1>Idiomas</h1>
<p class="sub">ARA 534 · conversação, vocabulário e imersão — cartões no varal, revisão espaçada local</p>
<p><span class="placar" id="placar">carregando…</span></p>
<div class="varal">
<svg class="corda" width="100%" height="46" preserveAspectRatio="none" viewBox="0 0 1000 46">
<path d="M0 6 Q 500 44 1000 6" fill="none" stroke="#8a7a5c" stroke-width="2.5"/></svg>
<div class="cartoes" id="cartoes"></div>
</div>
<div class="resposta">
<strong>Teste rápido:</strong> como se diz <em id="pergunta">…</em> em português?
<input id="resposta" placeholder="sua resposta (sem acento pode)">
<button id="conferir">Conferir</button><span id="retorno"></span>
</div>
<p class="rodape">Local e privado: nada sai desta máquina · porta 127.0.0.1:5340 · contorno vermelho = vencido hoje</p>
</div>
<script>
let dados=null,feitos=0,totalFila=0,atual=null;
async function carregar(){
  dados=await (await fetch('/api/demo')).json();
  totalFila=dados.stats.vencidosHoje;
  document.getElementById('placar').textContent=
    dados.stats.total+' cartões · '+totalFila+' vencidos hoje · revisados nesta sessão: '+feitos;
  const caixa=document.getElementById('cartoes'); caixa.innerHTML='';
  dados.cartoes.forEach(c=>{
    const el=document.createElement('div');
    el.className='cartao'+(c.vencimento<=dados.hoje?' vencido':'');
    el.innerHTML='<div class="pregador"></div><div class="tema">'+c.tema+'</div>'+
      '<div class="frente">'+c.frente+'</div><div class="verso">'+c.verso+'</div>'+
      '<div class="exemplo">'+c.exemplo+'</div><div class="dica">clique para virar</div>'+
      '<div class="botoes"><button class="naosei">não sei</button><button class="sei">sei ✓</button></div>';
    el.onclick=e=>{if(e.target.tagName!=='BUTTON')el.classList.toggle('virado');};
    el.querySelector('.sei').onclick=()=>revisar(c,5,el);
    el.querySelector('.naosei').onclick=()=>revisar(c,1,el);
    caixa.appendChild(el);
  });
  atual=dados.cartoes.find(c=>c.vencimento<=dados.hoje)||dados.cartoes[0];
  document.getElementById('pergunta').textContent=atual.frente;
}
async function revisar(c,qualidade,el){
  const r=await fetch('/api/revisar',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:c.id,qualidade})});
  const novo=await r.json();
  el.classList.add('feito'); feitos++;
  el.querySelector('.dica').style.display='block';
  el.querySelector('.dica').textContent='próxima revisão: '+novo.vencimento+' ('+novo.intervaloDias+'d)';
  document.getElementById('placar').textContent=
    dados.stats.total+' cartões · '+totalFila+' vencidos hoje · revisados nesta sessão: '+feitos;
}
document.getElementById('conferir').onclick=async()=>{
  const resp=document.getElementById('resposta').value;
  const r=await fetch('/api/responder',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:atual.id,resposta:resp})});
  const d=await r.json();
  const ret=document.getElementById('retorno');
  ret.textContent=d.correto?'✓ Certo!':'✗ Era: '+d.esperado;
  ret.style.color=d.correto?'#2e7d6b':'#c0392b';
};
carregar();
</script></body></html>
`;
