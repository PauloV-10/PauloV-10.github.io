/* Controlador local. O relógio é injetado para reproduzir a cascata nos testes.
   O jogo só lê as respostas desta página. O único dado de saída é a origem do diagnóstico. */
function iniciarSimulacao(tempo, movimento) {
  "use strict";
  const {situacoes, fechar, moeda, origem} = Fiscal;
  const porId = id => document.getElementById(id);
  const icone = id => '<svg class="simbolo" aria-hidden="true"><use href="#' + id + '"/></svg>';
  const totalEtapas = situacoes.length;
  const telas = ["inicio", "partida", "suspense", "resultado"];
  let tela = "inicio", escolhas = [], bloqueada = false, total = null;
  let observador = null, vigiaAlertas = null, animandoImpacto = false;
  let esperandoCena = false, pausaManual = false;
  const emoji = sinal => '<span class="emoji" aria-hidden="true">' + sinal + '</span>';
  const curto = centavos => moeda(centavos).replace(/,00$/, "");
  const alarmes = new Set(), quadros = new Set();

  function depois(ms, acao) {
    const id = tempo.depois(() => { alarmes.delete(id); acao(); }, ms);
    alarmes.add(id);
  }
  function quadro(acao) {
    const id = tempo.quadro(agora => { quadros.delete(id); acao(agora); });
    quadros.add(id);
  }
  function cancelarEfeitos() {
    for (const id of alarmes) tempo.cancelar(id);
    for (const id of quadros) tempo.cancelarQuadro(id);
    alarmes.clear();
    quadros.clear();
    if (observador) observador.disconnect();
    observador = null;
    vigiaAlertas?.disconnect();
    vigiaAlertas = null;
    animandoImpacto = false;
    porId("confete")?.remove();
  }
  function mostrar(id) {
    telas.forEach(nome => { porId(nome).hidden = nome !== id; });
    tela = id;
  }
  function orientar(titulo, mensagem) {
    window.scrollTo(0, 0);
    titulo.focus({preventScroll: true});
    porId("aviso").textContent = mensagem;
  }
  function progresso(n) {
    const barra = porId("progresso");
    barra.setAttribute("aria-valuenow", n);
    barra.firstElementChild.style.transform = "scaleX(" + n / totalEtapas + ")";
  }
  function comecar() {
    cancelarEfeitos();
    escolhas = [];
    pausaManual = false;
    total = null;
    porId("resultado").replaceChildren();
    mostrar("partida");
    pergunta();
  }
  function liberarEscolhas() {
    if (tela !== "partida" || !esperandoCena) return;
    esperandoCena = false;
    porId("painel-rodada").classList.add("liberado");
    porId("briefing-texto").hidden = false;
    porId("decidir").hidden = false;
    const titulo = porId("titulo-cena");
    if (document.activeElement === porId("palco")) orientar(titulo, porId("passo").textContent + ". " + titulo.textContent);
  }
  function ajustarPalco() {
    const palco = porId("palco");
    if (!palco) return;
    const parado = movimento.matches || pausaManual;
    palco.classList.toggle("em-ciclo", !parado);
    palco.classList.toggle("pausada", parado);
    const controle = palco.querySelector("button");
    controle.setAttribute("aria-label", parado ? "Animar a cena" : "Pausar a cena");
    controle.title = controle.getAttribute("aria-label");
    if (parado) liberarEscolhas();
  }
  function pergunta() {
    bloqueada = false;
    esperandoCena = true;
    const i = escolhas.length, s = Roteiro[i];
    const passo = "Decisão " + (i + 1) + " de " + totalEtapas;
    porId("passo").textContent = passo;
    progresso(i);
    // Roteiro e SVG são locais. Só o preço vem do motor, na posição da alternativa original.
    porId("pergunta").innerHTML = `
      <div id="painel-rodada" class="painel-rodada">
        <div class="arte-cena" id="palco" tabindex="-1" role="group" aria-label="Cena da decisão ${i+1}">
          ${Cenas.quadroDaRodada(i)}
          <button class="controle-cena" type="button" aria-label="Pausar a cena">
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path class="pause" d="M3 2h3v12H3zm7 0h3v12h-3z"/><path class="play" d="M4 2v12l10-6z"/></svg>
          </button>
        </div>
        <div class="briefing"><div class="briefing-texto" id="briefing-texto" hidden>
          <h1 id="titulo-cena" tabindex="-1">${s.titulo}</h1>
          <ul class="pistas">${s.linhas.map(texto => {
            const l = Contas.preencher(texto);
            const espaco = l.indexOf(" ");
            return "<li>" + emoji(l.slice(0, espaco)) + "<span>" + l.slice(espaco+1) + "</span></li>";
          }).join("")}</ul>
        </div></div>
      </div>
      <div id="decidir" hidden><details class="ajuda-regra"><summary>O que isso significa? ${icone("abrir")}</summary><div class="explica-regra">${s.ajuda.map(texto => "<p>" + texto + "</p>").join("")}</div></details>
        <h2 class="escolha-tit" id="escolha-tit">Qual é a sua jogada?</h2>
        <div class="opcoes" role="group" aria-labelledby="escolha-tit">${s.opcoes.map(([sinal,rot,det], indice) => {
          const preco = situacoes[i].opcoes[indice].preco;
          const detalhe = det.replace("{preco}", preco ? curto(preco) : "");
          return `<button type="button" class="opcao" data-indice="${indice}">
            <span class="letra" aria-hidden="true">${emoji(sinal)}</span><span><b>${rot}</b><small>${detalhe}</small></span></button>`;
        }).join("")}</div></div>`;
    const palco = porId("palco");
    orientar(palco, passo);
    palco.querySelector("button").addEventListener("click", () => {
      pausaManual = !pausaManual;
      ajustarPalco();
    });
    if (movimento.matches || pausaManual) ajustarPalco();
    else {
      quadro(() => {
        if (palco !== porId("palco") || tela !== "partida") return;
        ajustarPalco();
        if (esperandoCena) depois(1950, () => {
          if (palco === porId("palco")) liberarEscolhas();
        });
      });
    }
  }
  function avancar() {
    if (escolhas.length < totalEtapas) pergunta();
    else suspense();
  }
  porId("pergunta").addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-indice]");
    if (!botao || tela !== "partida" || bloqueada || esperandoCena || evento.detail > 1) return;
    bloqueada = true;
    escolhas.push(Number(botao.dataset.indice));
    botao.parentElement.classList.add("escolhida");
    botao.classList.add("marcada");
    botao.querySelector(".letra").textContent = "✓";
    progresso(escolhas.length);
    if (movimento.matches) avancar();
    else depois(220, avancar);
  });
  function suspense() {
    porId("pergunta").replaceChildren();
    total = fechar(escolhas);
    if (movimento.matches) { resultado(); return; }
    mostrar("suspense");
    porId("texto-suspense").textContent = "Conferindo as seis decisões";
    orientar(porId("suspense").querySelector("h1"), "Fechando janeiro. Conferindo as seis decisões.");
    depois(750, () => {
      porId("texto-suspense").textContent = "Somando as consequências";
      porId("aviso").textContent = "Somando as consequências.";
    });
    depois(1500, resultado);
  }
  function valorDaLinha(linha, perfeito) {
    if (linha.valor === null) return 'Valor não informado';
    if (linha.valor === 0 && linha.zero && (perfeito || linha.zero !== "Sem desconto")) return linha.zero;
    return (linha.valor && linha.sinal ? linha.sinal + " " : "") + moeda(linha.valor);
  }

  // Evita separar o símbolo do número quando uma explicação quebra no celular.
  const juntarMoeda = texto => texto.replace(/R\$ (?=\d)/g, "R$\u00a0");
  function tabela(titulo, nome, conta, perfeito) {
    function item(linha, classe) {
      const explicacao = linha.origem ? '<tr class="origem-valor"><td colspan="2">' + juntarMoeda(linha.origem) + '</td></tr>' : "";
      return '<tr class="' + classe + '"><th scope="row">' + linha.rotulo + '</th><td class="quantia">' +
        valorDaLinha(linha, perfeito) + '</td></tr>' + explicacao;
    }
    return `<section class="bloco-conta">
      <h4>${titulo}</h4><p class="alternativa-conta">${nome}</p>
      <table aria-label="${titulo}: ${nome}"><tbody>${conta.linhas.map(l => item(l,"parcela")).join("")}
      ${item(conta.total,"total-conta")}${conta.extra ? item(conta.extra,"efeito-separado") : ""}</tbody></table>
    </section>`;
  }
  function linha(s, i) {
    const indice = escolhas[i], o = s.opcoes[indice];
    const rot = Roteiro[i].opcoes[indice][1];
    const conta = Contas.comparar(i,indice);
    const [sinal,grau] = {boa:["✅","Boa decisão"],media:["⚠️","Decisão com ressalva"],ruim:["❌","Decisão ruim"]}[o.nota];
    const saldo = o.naMesa ? moeda(o.naMesa) + " que você deixou de descontar do imposto." :
      conta.desconto ? moeda(conta.desconto) + " a menos no seu imposto." : "A nota comprova o que você pagou pela faxina.";
    const perfeito = total.boas === totalEtapas;
    const nomeMelhor = Roteiro[i].opcoes[conta.melhor][1] +
      (i === 1 && o.nota === "boa" ? " (mesmo desconto da sua escolha)" : "");
    return `<article class="consequencia ${o.nota}" style="--atraso:${700 + i * 130}ms">
      <h3 class="turno">${i+1}/6 &nbsp; ${rot}</h3>
      <ul class="veredito">
        <li>${emoji(sinal)}<span class="oculto">${grau}. </span><span>${conta.efeito}</span></li>
        <li>${emoji(o.naMesa ? "🚨" : conta.desconto ? "💰" : "📄")}<span>${saldo}</span></li>
        <li>${emoji("💡")}<span>${conta.causa}</span></li>
      </ul>
      <details class="ver-conta"><summary>Ver a conta<span class="oculto"> de ${rot}</span> ${icone("abrir")}</summary>
        <div class="conta">
          ${tabela("O que você escolheu",rot,conta.escolhida,perfeito)}
          ${tabela("A melhor escolha era",nomeMelhor,conta.referencia,perfeito)}
          <section class="fecho-conta" aria-label="Comparação final">
            ${conta.observacao ? "<p>"+juntarMoeda(conta.observacao)+"</p>" : ""}
            <p class="resultado-em-dinheiro">${emoji(sinal)} <strong>${conta.efeito}</strong></p>
            <p>${emoji("💡")} ${Roteiro[i].licao}</p>
          </section>
        </div>
      </details></article>`;
  }
  function resultado() {
    mostrar("resultado");
    const perfeito = total.naMesa === 0 && total.pend === 0 && total.perda === 0;
    const titulo = perfeito ? "Parabéns, você fechou janeiro!" : "Seu janeiro em números";
    const metricas = [
      ["💰 Desconto no seu imposto", total.credito ? moeda(total.credito) : "Sem desconto"],
      ["🪙 Desconto que você perdeu", total.naMesa ? moeda(total.naMesa) : "Você aproveitou tudo"],
      ["📉 Vendas que não entraram", total.perda ? moeda(total.perda) : "Sem perda de vendas"],
      ["📋 Problemas para resolver", total.pend || "Nenhum"],
      ["💳 Dinheiro gasto nas decisões", moeda(total.custo)]
    ];
    const faixa = total.boas >= 5 ? "Empresa preparada" : total.boas >= 4 ? "No caminho" : total.boas >= 2 ? "No limite" : "Alerta de prejuízo";
    porId("resultado").innerHTML = `
      <div class="res-cab"><div><span class="micro">Fechamento de janeiro</span>
        <h1 id="titulo-resultado" class="res-titulo" tabindex="-1">${emoji(perfeito ? "🏆" : "🎯")} ${titulo}</h1>
        <p class="res-sub">${perfeito ? "Você aproveitou os descontos e chegou ao fim do mês com as contas em dia." : faixa + ". Abra as contas para conferir."}</p></div>
        <div class="medidor" role="img" aria-label="${total.boas} boas decisões de ${totalEtapas}">
        <svg viewBox="0 0 68 68" aria-hidden="true"><circle class="pista" cx="34" cy="34" r="29"/>
          <circle class="nivel" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 * (1 - total.boas / totalEtapas)}" cx="34" cy="34" r="29"/></svg>
          <b aria-hidden="true">${total.boas}/${totalEtapas}</b><span aria-hidden="true" class="extremos">0 a 6</span></div></div>
      <dl class="metricas${perfeito ? "" : " com-alerta"}">${metricas.map(([rot, valor], i) => {
        const alerta = i === 1 && total.naMesa > 0;
        const espaco = rot.indexOf(" ");
        return `<div class="metrica${alerta ? " aviso-mesa" : ""}" style="--atraso:${120 + i * 140}ms">
          <dt>${emoji(alerta ? "🚨" : rot.slice(0,espaco))} ${alerta ? "Quanto você deixou de descontar do imposto em janeiro" : rot.slice(espaco+1)}</dt>
          <dd${alerta ? ' id="valor-mesa" aria-hidden="true"' : ''}>${alerta && !movimento.matches ? moeda(0) : valor}</dd>${alerta ? '<dd class="oculto">'+valor+'</dd>' : ""}</div>`;
      }).join("")}</dl>
      <h2 class="secao">Por dentro das suas decisões</h2>
      <div class="linhas">${situacoes.map(linha).join("")}</div>
      <section class="impacto" id="impacto"><span class="micro data">${perfeito ? "Seis boas escolhas" : "Se janeiro se repetir"}</span>
      ${perfeito ? `<h2>Você não deixou um real na mesa.</h2>
        <p>Você soube onde olhar. Quem confere a próxima nota quando o dia aperta? A Portes pode cuidar dessa rotina com você.</p>`
      : `<h2>Em doze meses, seriam <span class="grande" aria-hidden="true" id="valor-anual">${movimento.matches ? moeda(total.naMesa * 12) : moeda(0)}</span><span class="oculto">${moeda(total.naMesa * 12)}</span></h2>
        <p>Esse é o desconto que você perderia no imposto se os outros meses fossem iguais a janeiro. ${total.perda ? "As vendas que você perdeu em janeiro ficam fora dessa soma. " : ""}Leve suas escolhas à Portes e veja onde sua empresa pode estar pagando a mais.</p>`}
      <a class="principal" id="diagnostico">Conversar com a Portes ${icone("flecha")}</a></section>
      <button type="button" class="rejogar" id="rejogar">Jogar de novo</button>`;
    porId("diagnostico").setAttribute("href", "../diagnostico/index.html?origem=" + encodeURIComponent(origem(total)));
    porId("rejogar").addEventListener("click", comecar);
    orientar(porId("titulo-resultado"), titulo + " " + total.boas + " boas decisões de " + totalEtapas + ".");
    if (movimento.matches) mostrarImpacto();
    else {
      if (total.naMesa) {
        depois(260, () => contaAte(porId("valor-mesa"), total.naMesa, 1200));
        if ("IntersectionObserver" in window) {
          vigiaAlertas = new IntersectionObserver((entradas, vigia) => {
            for (const e of entradas) if (e.isIntersecting) {
              e.target.classList.add("alertou");
              vigia.unobserve(e.target);
            }
          });
          depois(1550, () => porId("resultado").querySelectorAll(".ruim").forEach(el => vigiaAlertas.observe(el)));
        }
      }
      depois(1550, mostrarImpacto);
    }
  }
  function contaAte(no, alvo, duracao) {
    let inicio = null;
    function passo(agora) {
      if (inicio === null) inicio = agora;
      const t = Math.min((agora - inicio) / duracao, 1);
      no.textContent = moeda(Math.round(alvo * (1 - (1 - t) ** 4)));
      if (t < 1) quadro(passo);
    }
    quadro(passo);
  }
  function confete(painel) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext?.("2d");
    if (!ctx) return;
    canvas.className = "confete";
    canvas.id = "confete";
    canvas.setAttribute("aria-hidden", "true");
    painel.prepend(canvas);
    const largura = canvas.width = Math.ceil(painel.clientWidth);
    const altura = canvas.height = Math.ceil(painel.clientHeight);
    const cores = ["#F3CC77", "#85B1AE", "#F4E8BE"];
    const pedacos = Array.from({length: 45}, () => ({
      x: Math.random() * largura, y: -Math.random() * altura * .8,
      giro: Math.random() * 6, deriva: Math.random() * 56 - 28,
      cor: cores[Math.floor(Math.random() * cores.length)]
    }));
    let inicio = null;
    function cair(agora) {
      if (inicio === null) inicio = agora;
      const t = Math.min((agora - inicio) / 1550, 1);
      ctx.clearRect(0, 0, largura, altura);
      ctx.globalAlpha = .8 * (1 - t * t);
      for (const p of pedacos) {
        ctx.save();
        ctx.translate(p.x + p.deriva * t, p.y + (altura * 1.85) * t);
        ctx.rotate(p.giro + t * 5);
        ctx.fillStyle = p.cor;
        ctx.fillRect(-2, -4, 4, 8);
        ctx.restore();
      }
      if (t < 1) quadro(cair);
      else canvas.remove();
    }
    quadro(cair);
  }
  function mostrarImpacto() {
    const painel = porId("impacto");
    painel.classList.add("revelado");
    if (movimento.matches || animandoImpacto) return;
    // No celular, o impacto só conta quando entra na tela. O valor acessível já é final.
    function iniciar() {
      if (animandoImpacto || movimento.matches) return;
      animandoImpacto = true;
      painel.classList.add("em-foco");
      if (total.boas === totalEtapas) confete(painel);
      else contaAte(porId("valor-anual"), total.naMesa * 12, 1200);
    }
    if (!("IntersectionObserver" in window)) { iniciar(); return; }
    const vigia = new IntersectionObserver(entradas => {
      if (observador === vigia && entradas.some(entrada => entrada.isIntersecting)) {
        observador.disconnect(); observador = null;
        iniciar();
      }
    });
    observador = vigia;
    vigia.observe(painel);
  }
  function reduzirAgora(evento) {
    if (!evento.matches) {
      if (tela === "partida") ajustarPalco();
      return;
    }
    cancelarEfeitos();
    if (tela === "partida" && bloqueada) avancar();
    else if (tela === "partida") ajustarPalco();
    else if (tela === "suspense") resultado();
    else if (tela === "resultado") {
      mostrarImpacto();
      const mensal = porId("valor-mesa");
      if (mensal) mensal.textContent = moeda(total.naMesa);
      const valor = porId("valor-anual");
      if (valor) valor.textContent = moeda(total.naMesa * 12);
    }
  }
  movimento.addEventListener("change", reduzirAgora);
  porId("comecar").addEventListener("click", comecar);
}
// Em disco, o navegador abre a página diretamente. O manifest atende a versão hospedada.
if (location.protocol === "https:" || location.protocol === "http:") {
  const manifest = document.createElement("link");
  manifest.rel = "manifest";
  manifest.href = "../site.webmanifest";
  document.head.append(manifest);
}
iniciarSimulacao({
  depois: (acao, ms) => window.setTimeout(acao, ms),
  cancelar: id => window.clearTimeout(id),
  quadro: acao => window.requestAnimationFrame(acao),
  cancelarQuadro: id => window.cancelAnimationFrame(id)
}, window.matchMedia("(prefers-reduced-motion: reduce)"));
