/* =======================================================================
   MOTOR FISCAL DO DIAGNÓSTICO
   Tudo que é número e lei mora aqui, separado da conversa.
   Conferido em 27/11/2026 contra LC 123/2006, LC 214/2025 e o
   simulador da bio (LINK BIO/simulador/index.html).
   ======================================================================= */

const LEI = {
  // Alíquota de referência da CBS: 10,50%, aprovada pela Comissão de Assuntos
  // Econômicos do Senado em 09/12/2026 (AVS 1/2026), 0,8 ponto abaixo dos 11,30%
  // que o TCU calculou. PENDENTE DE PLENÁRIO: sem resolução, volta a valer o TCU.
  // Aqui já vai com os 0,1 p.p. descontados em 2027/2028 por conta do IBS de
  // teste. É o mesmo número do simulador.
  //
  // ⚠️ Esta conta compara PIS/Cofins com CBS sobre a MESMA base. Para comércio
  // isso é aceitável, porque o ICMS já está fora da base do PIS/Cofins desde o
  // RE 574.706 e também fica fora da base da CBS. Para serviço não é exato: o
  // ISS sai da base da CBS por força da LC 214/2025, mas a exclusão dele da base
  // do PIS/Cofins ainda é discutida (RE 592.616). Decidir antes de refinar.
  cbs2027: 10.40,

  // PIS/Cofins que a CBS substitui, por regime.
  pisCofins: {
    'Lucro Presumido': 3.65,   // cumulativo
    'Lucro Real': 9.25         // não cumulativo
  }
};

/* -----------------------------------------------------------------------
   Simples Nacional.
   `nominal` e `deduzir` são da LC 123/2006 (vigentes hoje).
   Em 2027 e 2028 só a 6ª faixa muda: cai exatos 0,10 p.p. (LC 214/2025,
   Anexos XVIII a XX). `pc` = PIS + Cofins de hoje; `cbs` = CBS de 2027.
   A diferença entre os dois NÃO é economia: migrou para o IBS.
   ----------------------------------------------------------------------- */
const ANEXOS = {
  I: {   // comércio
    nome: 'Comércio',
    faixas: [
      { teto:  180000, nominal:  4.00, deduzir:      0, pc: 15.50, cbs: 15.33 },
      { teto:  360000, nominal:  7.30, deduzir:   5940, pc: 15.50, cbs: 15.33 },
      { teto:  720000, nominal:  9.50, deduzir:  13860, pc: 15.50, cbs: 15.33 },
      { teto: 1800000, nominal: 10.70, deduzir:  22500, pc: 15.50, cbs: 15.33 },
      { teto: 3600000, nominal: 14.30, deduzir:  87300, pc: 15.50, cbs: 15.33 },
      { teto: 4800000, nominal: 19.00, nominal2027: 18.90, deduzir: 378000, pc: 34.40, cbs: 34.02 }
    ]
  },
  II: {  // indústria
    nome: 'Indústria',
    faixas: [
      { teto:  180000, nominal:  4.50, deduzir:      0, pc: 14.00, cbs: 13.85 },
      { teto:  360000, nominal:  7.80, deduzir:   5940, pc: 14.00, cbs: 13.85 },
      { teto:  720000, nominal: 10.00, deduzir:  13860, pc: 14.00, cbs: 13.85 },
      { teto: 1800000, nominal: 11.20, deduzir:  22500, pc: 14.00, cbs: 13.85 },
      { teto: 3600000, nominal: 14.70, deduzir:  85500, pc: 14.00, cbs: 13.85 },
      { teto: 4800000, nominal: 30.00, nominal2027: 29.90, deduzir: 720000, pc: 25.50, cbs: 25.22 }
    ]
  },
  III: { // serviços (e locação de bens móveis)
    nome: 'Serviços',
    faixas: [
      { teto:  180000, nominal:  6.00, deduzir:      0, pc: 15.60, cbs: 15.43 },
      { teto:  360000, nominal: 11.20, deduzir:   9360, pc: 17.10, cbs: 16.91 },
      { teto:  720000, nominal: 13.50, deduzir:  17640, pc: 16.60, cbs: 16.42 },
      { teto: 1800000, nominal: 16.00, deduzir:  35640, pc: 16.60, cbs: 16.42 },
      { teto: 3600000, nominal: 21.00, deduzir: 125640, pc: 15.60, cbs: 15.43 },
      { teto: 4800000, nominal: 33.00, nominal2027: 32.90, deduzir: 648000, pc: 19.50, cbs: 19.29 }
    ]
  }
};

/* -----------------------------------------------------------------------
   Ramo de atividade.
   O visitante escolhe um botão ou escreve livremente. O que ele escrever
   é comparado com estas palavras-chave para descobrir o anexo.
   ----------------------------------------------------------------------- */
const RAMOS = [
  // `fortes` decidem sozinhas (peso 3): são a ação ou a natureza do negócio.
  // `chaves` são indícios normais (peso 1).
  // `fracas` são objetos que qualquer ramo pode ter (peso 0,5).
  { id: 'locacao',  rotulo: 'Locação',   emoji: '🏢', anexo: 'III',
    fortes: ['alug', 'locac', 'arrend', 'temporada', 'airbnb'],
    chaves: ['imovei', 'imovel', 'galpao', 'andaime', 'container', 'frota'],
    fracas: ['maquina', 'equipament', 'veicul', 'sala'] },

  { id: 'industria', rotulo: 'Indústria', emoji: '🏭', anexo: 'II',
    fortes: ['industr', 'fabric', 'manufatur', 'metalurg', 'usinag', 'transformac'],
    chaves: ['producao', 'confec', 'marcenar', 'serralher', 'grafica',
             'panifica', 'padaria', 'laticin', 'beneficiament', 'montagem'],
    fracas: [] },

  { id: 'comercio', rotulo: 'Comércio', emoji: '🏷️', anexo: 'I',
    fortes: ['comercio', 'revend', 'varejo', 'atacad', 'distribu'],
    chaves: ['comerc', 'loja', 'venda', 'mercearia', 'supermerc', 'farmacia', 'papelaria',
             'autopec', 'moda', 'roupa', 'calcad', 'movei', 'eletro',
             'petshop', 'pet shop', 'ecommerce', 'e-commerce', 'marketplace', 'importac'],
    fracas: ['mercado', 'pecas'] },

  { id: 'servico',  rotulo: 'Serviços',  emoji: '🧰', anexo: 'III',
    fortes: ['servic', 'consultor', 'assessor', 'advog', 'contab', 'odonto',
             'medic', 'engenh', 'arquitet', 'publicid', 'agencia'],
    chaves: ['clinic', 'saude', 'marketing', 'design', 'software', 'sistema',
             'tecnolog', 'informatica', 'escola', 'educac', 'curso', 'treinamento',
             'salao', 'estetic', 'barbear', 'academia', 'manutenc', 'conserto',
             'instalac', 'limpeza', 'seguranc', 'transport', 'frete', 'logistic',
             'turismo', 'hotel', 'pousada', 'restaurante', 'lanchonete', 'buffet',
             'evento', 'fotograf', 'corretor', 'imobiliaria', 'despachante'],
    fracas: [] }
];

const semAcento = s => String(s || '').toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

/**
 * Descobre o ramo pelo que a pessoa escreveu. null se não reconhecer.
 * Vence o MAIOR PESO, não a palavra mais longa: em "alugo salas comerciais"
 * ganha `alug` (forte, locação) e não `comerc`, que é mais longa.
 * Empate de peso desempata pela palavra mais longa.
 */
function reconhecerRamo(texto) {
  const t = semAcento(texto);
  if (t.length < 3) return null;

  for (const r of RAMOS) if (semAcento(r.rotulo) === t) return r;   // clicou no botão

  let melhor = null, melhorPeso = 0, melhorTam = 0;
  const olhar = (r, lista, peso) => {
    for (const c of lista) {
      if (!t.includes(c)) continue;
      if (peso > melhorPeso || (peso === melhorPeso && c.length > melhorTam)) {
        melhor = r; melhorPeso = peso; melhorTam = c.length;
      }
    }
  };
  for (const r of RAMOS) {
    olhar(r, r.fortes || [], 3);
    olhar(r, r.chaves || [], 1);
    olhar(r, r.fracas || [], 0.5);
  }
  return melhor;
}

/* -------------------------- Simples: a conta -------------------------- */

/** Faixa pela receita dos últimos 12 meses. A 6ª absorve quem passou do teto. */
function faixaDoSimples(anexo, rbt12) {
  const faixas = ANEXOS[anexo].faixas;
  for (let i = 0; i < faixas.length; i++) if (rbt12 <= faixas[i].teto) return i;
  return faixas.length - 1;
}

/** Alíquota efetiva: (RBT12 x nominal - dedução) / RBT12. Nunca negativa. */
function efetiva(faixa, rbt12, ano) {
  const nominal = (ano === 2027 && faixa.nominal2027) ? faixa.nominal2027 : faixa.nominal;
  const ef = ((rbt12 * nominal / 100) - faixa.deduzir) / rbt12 * 100;
  return Math.max(ef, 0);
}

/* ---------------------------- a conta final ---------------------------- */

/**
 * Devolve o comparativo do imposto federal sobre consumo: hoje contra 2027.
 * `mensal` em reais. Retorna null se não der para calcular.
 */
function calcularImposto(regime, ramo, mensal) {
  if (!mensal || mensal <= 0) return null;

  // Presumido e Real: PIS/Cofins vira CBS, direto.
  if (LEI.pisCofins[regime] !== undefined) {
    const hoje = LEI.pisCofins[regime];
    const vHoje = mensal * hoje / 100;
    const v2027 = mensal * LEI.cbs2027 / 100;
    return {
      tipo: 'direto', regime,
      percHoje: hoje, perc2027: LEI.cbs2027,
      hoje: vHoje, em2027: v2027,
      difMes: v2027 - vHoje,
      difAno: (v2027 - vHoje) * 12,
      variacao: (LEI.cbs2027 / hoje - 1) * 100,   // quanto por cento aumenta
      aumenta: true
    };
  }

  // Simples: depende do anexo e da faixa.
  if (regime === 'Simples Nacional') {
    const r = reconhecerRamo(ramo);
    if (!r) return null;

    const rbt12 = mensal * 12;
    const i = faixaDoSimples(r.anexo, rbt12);
    const faixa = ANEXOS[r.anexo].faixas[i];

    const efHoje = efetiva(faixa, rbt12, 2026);
    const ef2027 = efetiva(faixa, rbt12, 2027);

    const percHoje = efHoje * faixa.pc / 100;    // fatia de PIS/Cofins na guia
    const perc2027 = ef2027 * faixa.cbs / 100;   // fatia de CBS na guia

    const vHoje = mensal * percHoje / 100;
    const v2027 = mensal * perc2027 / 100;
    return {
      tipo: 'simples',
      difMes: v2027 - vHoje,
      difAno: (v2027 - vHoje) * 12,
      variacao: (perc2027 / percHoje - 1) * 100,
      regime,
      anexo: r.anexo,
      ramo: r.rotulo,
      faixa: i + 1,
      efetivaHoje: efHoje,
      efetiva2027: ef2027,
      percHoje,
      perc2027,
      hoje: mensal * percHoje / 100,
      em2027: mensal * perc2027 / 100,
      aumenta: false
    };
  }

  return null;
}

/* ------------------------------ formatação ------------------------------ */

const fReal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const moeda = v => fReal.format(v || 0);
const pct = v => (Math.round(v * 100) / 100).toLocaleString('pt-BR',
  { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';

/** Lê "25.000,00", "25000", "R$ 25 mil não" e devolve número, ou null. */
function lerMoeda(texto) {
  let t = String(texto || '').trim();
  if (!t) return null;
  if (/[a-zA-Z]/.test(t.replace(/r\$/i, '').replace(/\s/g, ''))) return null;  // letras: recusa

  t = t.replace(/r\$/i, '').replace(/\s/g, '');
  if (!/^[\d.,]+$/.test(t)) return null;

  // Último separador manda: "1.234,56" -> 1234.56 ; "1,234.56" -> 1234.56
  const ultVirgula = t.lastIndexOf(',');
  const ultPonto = t.lastIndexOf('.');
  if (ultVirgula > -1 && ultVirgula > ultPonto) {
    t = t.replace(/\./g, '').replace(',', '.');
  } else if (ultPonto > -1 && ultPonto > ultVirgula) {
    t = t.replace(/,/g, '');
  } else {
    t = t.replace(/[.,]/g, '');
  }

  const n = Number(t);
  if (!isFinite(n) || n <= 0) return null;
  return Math.round(n * 100) / 100;
}
