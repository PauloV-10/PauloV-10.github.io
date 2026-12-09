/* =======================================================================
   DIAGNÓSTICO CONVERSACIONAL · Rede Social PV
   A conversa. Os números e a lei moram em motor.js.

   PARA MEXER NO CONTEÚDO, só CONFIG e ROTEIRO.
   ======================================================================= */

const CONFIG = {
  // A AGENDA NÃO APARECE MAIS AQUI. Decisão do Paulo em 27/11/2026: a conversa
  // entrega o material por e-mail e o link de agendamento vive SÓ no e-mail.
  // Quem quer a reunião precisa abrir o e-mail, e isso filtra o lead.
  // O link continua no `enviar-material.gs`, em LINK_AGENDA.

  // Ritmo da digitação simulada, em milissegundos.
  pausaMin: 450,
  pausaMax: 1000,

  // Espelha a conversa como resposta normal no Google Forms.
  forms: {
    ativo: true,
    id: "1FAIpQLSeyI-Cd3nKHbwxLSh-V7ZOOOVpdArKNjEA9tF50Vq1iVqorGw",
    campos: {
      nome:     "entry.413374375",
      whatsapp: "entry.1632347410",
      email:    "entry.1960232880",
      empresa:  "entry.221103882",
      origem:   "entry.1393228292",
      regime:   "entry.1002192659",
      dor:      "entry.684823246"
    },
    // Regimes que encerram o formulário antes da 3ª seção.
    regimesAtalho: ["MEI", "Ainda não tenho empresa"]
  }
};

/** Só o primeiro nome, para a conversa soar natural. */
const primeiroNome = n => String(n || "").trim().split(/\s+/)[0] || "";

/* ---------------------------- atalhos de trilha ---------------------------- */
const semEmpresa   = r => r.regime === 'Ainda não tenho empresa';
const querAbrir    = r => semEmpresa(r) && String(r.abrir || '').startsWith('Sim');
const ehMei        = r => r.regime === 'MEI';
const temRegime    = r => ['Lucro Real', 'Lucro Presumido', 'Simples Nacional'].includes(r.regime);

/* ================================ ROTEIRO ================================
   tipo: "fala" | "texto" | "telefone" | "email" | "escolha" | "moeda" | "ramo"
   quando: função -> false pula a etapa
   peso: pontos (em "escolha", por opção)
   forms: texto exato a mandar ao Google Forms, quando difere do da tela
   ========================================================================= */
const ROTEIRO = [

  { tipo:"fala", texto:
    "Opa, tudo bem? 👋\n\n" +
    "Sou o Paulo Victor, do Grupo Portes.\n\n" +
    "Vou te fazer umas perguntas rápidas pra montar seu diagnóstico da Reforma. " +
    "Leva menos de 3 minutos ⏱️" },

  { id:"nome", tipo:"texto", rotulo:"Nome",
    pergunta:"Pra começar: qual é o seu nome? 😊" },

  { id:"whatsapp", tipo:"telefone", rotulo:"WhatsApp",
    pergunta: r => `Prazer, ${primeiroNome(r.nome)}! 🤝 Qual o seu WhatsApp com DDD?` },

  // ----- a bifurcação. Os textos batem com o Google Forms, caractere a caractere.
  { id:"regime", tipo:"escolha", rotulo:"Regime",
    pergunta:"Qual o regime da sua empresa hoje? 🏢",
    opcoes:[
      { texto:"Lucro Real",              emoji:"🟪", peso:25 },
      { texto:"Lucro Presumido",         emoji:"🟦", peso:30 },
      { texto:"Simples Nacional",        emoji:"🟩", peso:20 },
      { texto:"MEI",                     emoji:"🧾", peso:10 },
      { texto:"Ainda não tenho empresa", emoji:"🆕", peso:15 }
    ]},

  /* ===================== TRILHA 1 · ainda não tem empresa ================= */

  { id:"abrir", tipo:"escolha", rotulo:"Quer abrir", quando: semEmpresa,
    pergunta:"Você deseja abrir ou regularizar sua empresa? 🚀",
    opcoes:[
      { texto:"Sim",  emoji:"✅", peso:40 },
      { texto:"Não",  emoji:"🙂", peso:0  }
    ]},

  /* ======================== ramo: antes do faturamento =================== */

  { id:"ramo", tipo:"ramo", rotulo:"Ramo",
    quando: r => querAbrir(r) || temRegime(r),
    pergunta: r => querAbrir(r)
      ? "Legal! E qual vai ser o ramo? 🧭"
      : "Qual o ramo da empresa? 🧭" },

  /* ============================ nome da empresa ========================== */

  { id:"empresa", tipo:"texto", rotulo:"Empresa",
    quando: r => !(semEmpresa(r) && !querAbrir(r)),
    pergunta: r => semEmpresa(r)
      ? "Já tem nome pensado pro negócio? Se ainda não, é só escrever \"ainda não\" 📝"
      : "Qual o nome da sua empresa? 🏷️" },

  /* ============================== TRILHA 2 · MEI ========================= */

  { id:"notas", tipo:"escolha", rotulo:"Notas fiscais", quando: ehMei,
    pergunta:"Você já adequou suas notas fiscais à reforma tributária? 🧾",
    opcoes:[
      { texto:"Já estou de acordo, emito manual no Portal Nacional", emoji:"✍️", peso:20 },
      { texto:"Tenho um sistema que cuida disso pra mim",            emoji:"⚙️", peso:15 },
      { texto:"Não vi nada ainda, nem sei como emitir",              emoji:"😅", peso:40 }
    ]},

  /* ============= TRILHA 3 · Lucro Real, Presumido e Simples ============== */

  { id:"faturamento", tipo:"moeda", rotulo:"Faturamento mensal", quando: temRegime,
    pergunta:"Qual a sua média de faturamento mensal? 💰" },

  // O informativo. É fala, não pergunta: o motor calcula e mostra.
  { tipo:"fala", quando: temRegime, texto: r => textoDoImposto(r) },

  { id:"compras", tipo:"escolha", rotulo:"Processos de compra", quando: temRegime,
    pergunta:"E você já revisou os processos de compra pra diminuir seu imposto? 🛒",
    opcoes:[
      { texto:"Sim, já estou qualificando meus fornecedores", emoji:"✅", peso:10,
        forms:"Maior aproveitamento de crédito dos meus fornecedores" },
      { texto:"Não, estou deixando a reforma entrar em vigor pra agir", emoji:"⏳", peso:30,
        forms:"Meu imposto aumentar" },
      { texto:"Como assim? Minhas compras impactam no meu negócio?", emoji:"🤔", peso:35,
        forms:"Não saber o suficiente" }
    ]},

  /* ================================ fecho ================================ */

  { id:"email", tipo:"email", rotulo:"E-mail",
    pergunta:"Pra fechar: pra qual e-mail eu mando a apresentação da Reforma em PDF? 📩" }
];

/* ============================== os desfechos ==============================
   Vêm da TRILHA, não da nota. A nota decide só se o aviso dispara.
   ========================================================================= */
function desfechoDaConversa(r) {
  // O fecho de toda trilha é o mesmo: o material vai por e-mail, e o
  // agendamento está lá dentro. Nenhuma saída mostra botão de agenda.
  const porEmail = "\n\n📩 Já estou mandando a apresentação da Reforma pro seu e-mail. " +
                   "O link pra marcar a reunião comigo está lá dentro.";

  if (semEmpresa(r)) {
    return querAbrir(r)
      ? { chave:"legalizacao", titulo:"Vamos abrir do jeito certo 🚀",
          texto:"Abrir empresa no enquadramento errado agora sai caro em 2027: é o enquadramento " +
                "que decide se o seu cliente aproveita crédito comprando de você." + porEmail }
      : { chave:"sem_interesse", titulo:"Fechado, obrigado! 🙂",
          texto:"Vou te mandar o material da Reforma mesmo assim, pra você ficar por dentro." + porEmail };
  }

  if (ehMei(r)) {
    const perdido = r.notas === "Não vi nada ainda, nem sei como emitir";
    return { chave:"mei",
      titulo: perdido ? "Dá pra organizar isso rápido 🧾" : "Tem como automatizar isso ⚙️",
      texto: (perdido
        ? "A partir de 2027 a sua nota precisa sair com os campos novos. Quem não se adequa " +
          "trava a venda pra empresa."
        : "Dá pra automatizar a emissão e conferir se está tudo de acordo com as regras novas.")
        + porEmail };
  }

  const c = r._calculo;
  if (c && c.aumenta) {
    return { chave:"regime_aumenta", titulo:"Vale uma conversa agora 📈",
      texto:"O débito sobe, mas parte volta como crédito das suas compras. Quanto volta " +
            "depende de quem são os seus fornecedores." + porEmail };
  }
  return { chave:"regime_neutro", titulo:"Seu risco não é a alíquota 🎯",
    texto:"No seu caso o imposto praticamente não muda. O ponto de atenção é o crédito " +
          "que você passa pro seu cliente." + porEmail };
}

/* ====================== o informativo "de X para Y" ======================= */
function textoDoImposto(r) {
  const c = calcularImposto(r.regime, r.ramo, r.faturamento);
  r._calculo = c;
  if (!c) return "Beleza, anotei 👍";

  const abre = `Com ${moeda(r.faturamento)} por mês, olha o que acontece com o seu imposto federal sobre consumo 👇

`;

  if (c.tipo === 'direto') {
    // A base aparece sempre que não for o valor cheio da nota, para ninguém
    // tentar refazer a conta com o faturamento e achar que o número está errado.
    const sobre = base => (base === r.faturamento ? '' : ` sobre ${moeda(base)}`);
    let nota = '';
    if (c.pctDentro && c.basesIguais) {
      nota = `📐 As duas contas são sobre ${moeda(c.base2027)}: a nota menos o ${c.nomeDentro} ` +
             `de ${pct(c.pctDentro)}, que é cobrado por dentro do preço. Ele não entra na base ` +
             `da CBS e já tinha saído da base do PIS/Cofins.

`;
    } else if (c.pctDentro) {
      nota = `📐 O ${c.nomeDentro} de ${pct(c.pctDentro)} não entra na base da CBS, então a conta ` +
             `de 2027 é sobre ${moeda(c.base2027)}. Da base do PIS/Cofins ele ainda não saiu: ` +
             `isso segue em discussão no STF, e aqui a conta usa o que você paga hoje.

`;
    }
    return abre +
      `Hoje (PIS/Cofins): ${pct(c.percHoje)}${sobre(c.baseHoje)} = ${moeda(c.hoje)}/mês
` +
      `Em 2027 (CBS): ${pct(c.perc2027)}${sobre(c.base2027)} = ${moeda(c.em2027)}/mês

` +
      nota +
      `🚨 ISSO É UM AUMENTO DE ${Math.round(c.variacao)}% 🚨

` +
      `📈 São ${moeda(c.difMes)} a mais por mês
` +
      `📅 ${moeda(c.difAno)} a mais no ano

` +
      `⚠️ Esse é o valor DESTACADO na sua nota. Parte volta pra você como crédito das compras ` +
      `e é exatamente aí que dá pra mudar esse resultado.`;
  }

  return abre +
    `Sua guia hoje: ${pct(c.efetivaHoje)} de alíquota efetiva
` +
    `Dentro dela, PIS/Cofins: ${pct(c.percHoje)} = ${moeda(c.hoje)}/mês
` +
    `Em 2027 isso vira CBS: ${pct(c.perc2027)} = ${moeda(c.em2027)}/mês

` +
    `✅ No Simples o seu imposto praticamente NÃO MUDA. A diferencinha foi pro IBS.

` +
    `🚨 Mas atenção, o seu risco é outro 🚨

` +
    `⚠️ Quem compra de você aproveita MENOS crédito do que de um concorrente fora do Simples. ` +
    `Em 2027 isso vira preço, e pode te custar cliente.`;
}
