/* Cenários vetoriais. A geometria sem animação já representa o último
   quadro. Cada rodada insere somente o seu SVG no documento. */
const Cenas = (() => {
  "use strict";
  const tinta = "#213f43", papel = "#fff6df", ouro = "#f3cc77", coral = "#af4737";
  const descricoes = [
    "O monitor apaga. A pessoa do financeiro olha para você com uma interrogação.",
    "Uma nota chega da agência. Um carimbo vermelho marca a guia em aberto.",
    "As folhas do calendário viram até dezembro vencido. A profissional olha para você.",
    "A lupa encontra o dígito errado do CNPJ. Ele aparece em vermelho e sublinhado.",
    "O envelope da Receita se abre. As linhas da apuração se preenchem sozinhas.",
    "As moedas caem uma por vez. A pilha cresce e quem está no caixa olha para você."
  ];
  function legenda(x,y,txt,tamanho=12,cor=tinta) {
    return `<text x="${x}" y="${y}" fill="${cor}" stroke="none" font-family="Consolas,monospace" font-weight="bold" font-size="${tamanho}">${txt}</text>`;
  }
  function pessoa(x,y,tipo) {
    const pele = ["#ba7957","#dcac80","#a76a50"][tipo];
    const roupa = [ouro,"#7cafaa","#db977e"][tipo];
    const cabelos = [
      '<path d="M-23-19q-8-17 2-25 6-7 15-4 9-8 19-2 14-2 15 11 8 9-2 21l-4-12q-14 4-21-4-6 9-18 6l-3 13Z"/>',
      '<circle cx="17" cy="-41" r="13"/><path d="M-24-16q-7-31 21-33 26-1 27 32l-7-12q-14 2-19-8-5 10-20 11Z"/>',
      '<path d="M-24-15q-9-10-3-18-3-9 6-12 4-9 13-6 8-7 15-1 13-2 15 9 11 5 6 17l-6 10-4-14q-10 3-16-6-7 8-21 5Z"/>'
    ];
    return `<g transform="translate(${x} ${y})" stroke="${tinta}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-40 64q2-30 9-43 5-8 25-11H4q22 3 27 13l9 41Z" fill="${roupa}"/>
      <path d="M-9 5v9q8 8 17 0V3" fill="${pele}"/>
      <path d="m-17 15 9 10 7-6 7 6 9-10m-39 29-3 17m48-17 3 17" fill="none"/>
      <g class="vira-cabeca"><ellipse cx="0" cy="-16" rx="23" ry="27" fill="${pele}"/>
      <g fill="${tinta}">${cabelos[tipo]}</g><path d="M-22-15q-10-5-7 4 2 5 7 5m45-10q9-5 7 4-1 5-7 6" fill="${pele}"/>
      <g class="rosto"><path d="m-13-22 7-2m10 1 8 2" fill="none"/>
      <g fill="#fff6df" stroke-width="1.3"><ellipse cx="-8" cy="-15" rx="5.1" ry="4.3"/><ellipse cx="9" cy="-15" rx="5.1" ry="4.3"/></g>
      <g class="pupilas" fill="${tinta}" stroke="none"><circle cx="-8" cy="-15" r="2.5"/><circle cx="9" cy="-15" r="2.5"/></g>
      <path d="m0-13-2 7 3 1m-5 6q4-3 9-1" fill="none" stroke-width="1.55"/></g></g>
      <path d="M-28 49q-2 9 6 10l24-3q6-5 8 0l-2 5-29 4q-12 0-14-9" fill="${pele}"/>
    </g>`;
  }
  function quadro(x,y,w,h) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${papel}" stroke="${tinta}" stroke-width="2.4"/>`;
  }
  function mesa() {
    return '<path d="M18 168h362m-340 6h50m212 0h54" stroke="#426d6d" stroke-width="2" stroke-linecap="round"/>';
  }
  const computador = () => `
    ${pessoa(281,102,0)}
    <g stroke="${tinta}" stroke-width="2.6" stroke-linejoin="round">
      <path d="M121 129h18l5 25h-30Z" fill="#759c94"/><path d="M103 154h49l6 5h-61Z" fill="#abc9b7"/>
      <rect x="52" y="48" width="154" height="87" rx="8" fill="#769c94"/><rect x="57" y="51" width="144" height="79" rx="6" fill="#c6d9bf"/>
      <rect x="64" y="57" width="130" height="61" rx="3" fill="#19383f"/>
      <g class="sinal"><rect x="66" y="59" width="126" height="57" rx="2" fill="#89bab0" stroke="none"/>
      <path d="M77 97h42l9-15 11 9 13-18h24M76 104h101" fill="none" stroke="#345b5f"/></g>
      <path class="chiado" d="M68 79h28l7-7 8 11 15-8 17 5h47m-119 10h81m9 1h24" fill="none" stroke="#fff3ce"/>
      <circle cx="184" cy="124" r="2" stroke="none" fill="${ouro}"/>
      <path d="m67 153 52 1 11 8H56Z" fill="#b4ccbb"/><path d="m70 157 38 1" stroke="#668881"/></g>
    <g class="duvida"><path d="M306 43q0-16 17-16h10q16 0 16 15t-18 15h-8l-12 8 2-11q-7-3-7-11Z" fill="${papel}" stroke="${tinta}" stroke-width="2"/>
    ${legenda(321,49,"?",22)}</g>${mesa()}`;
  const agencia = () => `
    <g class="nota-chega"><g transform="rotate(-7 191 101)">
    ${quadro(92,29,161,125)}<path d="M105 64h132m-131 13h84m-84 10h60m-60 47h78" fill="none" stroke="#9fb4a6" stroke-width="3"/>
    ${legenda(105,54,"NOTA FISCAL",17)}<circle cx="231" cy="48" r="6" fill="${ouro}"/>
    <g class="tinta-carimbo" transform="rotate(-5 197 110)"><rect x="125" y="91" width="114" height="27" rx="3" fill="#f8e4ce" stroke="${coral}" stroke-width="3"/>
    ${legenda(136,110,"EM ABERTO",17,coral)}</g></g></g>
    <g class="bate-carimbo"><g transform="translate(263 50) rotate(12)">
    <path d="M-12 8q-6-5-6-14 0-12 15-12 16 0 17 12 1 7-6 14l-2 16h-17Z" fill="${ouro}" stroke="${tinta}" stroke-width="2.5"/>
    <rect x="-39" y="21" width="73" height="12" rx="3" fill="#588b86" stroke="${tinta}" stroke-width="2.5"/>
    <path d="M-38 34h71" stroke="${coral}" stroke-width="5"/></g></g>
    <g class="marca-bate" stroke="${coral}" stroke-width="2.7" stroke-linecap="round"><path d="m265 116 12-5m-10 15h14m-19 6 9 6"/></g>${mesa()}`;
  const calendario = () => `
    ${pessoa(290,103,1)}
    <g stroke="${tinta}" stroke-width="2.3" stroke-linejoin="round"><path d="m71 157 15-102h103l24 102Z" fill="#739c90"/>
    <rect x="61" y="50" width="137" height="105" rx="5" fill="${papel}"/><path d="M62 55q0-6 6-6h124q6 0 6 6v17H62Z" fill="#4a7978"/>
    <path d="M81 55V43m25 12V43m25 12V43m25 12V43m25 12V43" stroke-linecap="round" stroke-width="5"/></g>
    <g class="data-vencida">${legenda(94,108,"DEZ",31,coral)}<rect x="82" y="119" width="94" height="22" rx="4" fill="#f4d2b9"/>
    ${legenda(102,135,"VENCEU",15,coral)}</g>
    ${["NOV","OUT"].map((mes,i)=>`<g class="folha folha-${i}"><path d="M64 72h131v78H64Z" fill="${papel}" stroke="#749186" stroke-width="1.3"/>
      ${legenda(95,110,mes,28)}<path d="M83 121h93m-93 8h80" stroke="#9bb6a8" stroke-width="3"/></g>`).join("")}${mesa()}`;
  const documento = () => `
    <g transform="rotate(-4 194 100)">${quadro(81,26,192,129)}
    ${legenda(97,53,"NOTA DE SERVIÇO",15)}<path d="M97 65h155m-155 12h103m-103 55h115m-115 8h75" stroke="#a7b9a9" stroke-width="3"/>
    ${legenda(96,105,"CNPJ  XX",15)}<g class="digito">${legenda(176,106,"8",21,"currentColor")}<path d="M175 111h15" stroke="currentColor" stroke-width="2.5"/></g>
    ${legenda(197,105,"/XXXX",15)}</g>
    <g class="lupa"><path d="m219 119 35 28" stroke="${tinta}" stroke-width="13" stroke-linecap="round"/><path d="m221 120 32 25" stroke="${ouro}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="189" cy="97" r="34" fill="#ccede3" fill-opacity=".12" stroke="${tinta}" stroke-width="5"/>
    <circle cx="189" cy="97" r="30.6" fill="none" stroke="#f6e4aa" stroke-width="2"/>
    <path d="M166 92q2-13 16-18" fill="none" stroke="#fff9dd" stroke-width="3.5" stroke-linecap="round"/></g>${mesa()}`;
  const receita = () => `
    <g class="carta-desce">
      <g stroke="${tinta}" stroke-width="2.5" stroke-linejoin="round">
      <path d="M98 88h192v68H98Z" fill="#749f96"/>
      <path class="aba-aberta" d="m98 88 87-57q9-7 17 0l88 57-94 48Z" fill="#a7c4ae"/>
      <g class="papel-sai">${quadro(124,23,140,118)}
      ${legenda(137,45,"APURAÇÃO",15)}<path d="M136 51h116" stroke="#a7b5a4" stroke-width="1"/>
      <g class="escrita" fill="none" stroke="#608279" stroke-width="3" stroke-linecap="round">
      <path pathLength="1" d="M138 62h93"/><path pathLength="1" d="M138 72h65"/><path pathLength="1" d="M138 82h84"/></g></g>
      <path d="m98 87 95 48 97-48v70H98Z" fill="${ouro}"/><path d="m99 156 72-46m118 46-71-46" fill="none" stroke="#a4854e"/>
      <path class="aba-fechada" d="m98 87 91 52q5 3 10 0l91-52Z" fill="#e1b968"/>
      </g><g transform="translate(181 130)" fill="none" stroke="${tinta}" stroke-width="2"><path d="m0 0 12-6 12 6Zm2 12h20M5 2v8m7-8v8m7-8v8"/></g>
    </g>${mesa()}`;
  const compras = () => `
    ${pessoa(277,101,2)}
    <g stroke="${tinta}" stroke-width="2" stroke-linejoin="round">
    <path d="m68 151 16-31h32l14 32Z" fill="#7ea79b"/><rect x="74" y="148" width="55" height="11" rx="3" fill="#bdd1b9"/>
    <path d="m81 138 7-12h23l4 12Z" fill="#28494d"/>
    ${Array.from({length:6},(_,i)=>`<g transform="translate(${155 + (i%3-1)*2} ${153-10*i})"><g class="moeda-cai moeda-${i}">
    <path d="M-25-2v6c0 4 11 8 25 8s25-4 25-8v-6Z" fill="#d19a50"/><ellipse cy="-2" rx="25" ry="8" fill="${ouro}"/>
    <path d="M-13-3q10-5 23-1m-25 9v3m7-2v3" fill="none" stroke="#9f7743" stroke-width="1.5"/></g></g>`).join("")}</g>${mesa()}`;
  const desenhos = [computador,agencia,calendario,documento,receita,compras];
  function quadroDaRodada(i) {
    return `<svg class="ilustracao rodada-${i+1}" viewBox="0 0 400 186" role="img" aria-label="${descricoes[i]}" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs><pattern id="pontos-cena" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#67918a" opacity=".48"/></pattern></defs>
      <path d="M38 161c-5-59 49-128 136-134 72-6 141 30 166 134Z" fill="#c6dbca"/>
      <path d="M25 132c7-45 40-71 81-75l-6 96H25Zm266-86h72v42h-77Z" fill="url(#pontos-cena)"/>
      ${desenhos[i]()}</svg>`;
  }
  return {quadroDaRodada};
})();
