/* Valores monetários em centavos. As alíquotas seguem 66-situacoes.js.
   O estande arredonda o crédito após somar. Guardamos o resto inteiro de
   cada divisão para preservar esse resultado inclusive no último centavo. */
const Fiscal = (() => {
  "use strict";
  const ESCALA_RESTO = 1_000_000_000;
  function creditoProporcional(valor, numerador, denominador) {
    const produto = valor * numerador;
    const resto = produto % denominador;
    return {
      credito: (produto - resto) / denominador,
      restoCredito: resto * (ESCALA_RESTO / denominador)
    };
  }
  const cbs = valor => creditoProporcional(valor, 1120, 10000);
  const anexoI = valor => creditoProporcional(valor, 11875 * 1533, 100000 * 10000);
  const anexoIII = valor => creditoProporcional(valor, (1751 - 500) * 2320, 10000 * 10000);

  // Base por dentro a 20%, descontado o destaque de 12%. FECP de 2% por fora.
  function difal(valor) {
    const base = valor * (100 - 12) / (100 - 20);
    const icms = (base * 20 - valor * 12) / 100;
    const fecp = base * 2 / 100;
    return {base, icms, fecp, total: icms + fecp};
  }
  function efeito(custo, credito, perda, pend, naMesa, nota) {
    const calculado = typeof credito === "number" ? {credito, restoCredito: 0} : credito;
    return {custo, ...calculado, perda, pend, naMesa, nota};
  }
  const situacoes = [
    {
      titulo: "O computador do financeiro parou", tema: "Equipamento",
      cena: "Uma pessoa cuida do contas a pagar da Eleven. A máquina dela não liga e o fechamento começa na segunda. É dali que saem as cobranças e os pagamentos.",
      opcoes: [
        {rot: "Marketplace em promoção", det: "Anúncio de um vendedor de Guarulhos, a Giga Ofertas ME. Frete grátis e entrega em oito dias.", preco: 480000,
         ...efeito(480000 + difal(480000).total, anexoI(480000), 0, 0, 47262, "ruim"),
         resultado: "A promoção saiu mais cara que a compra na loja do Rio.",
         conta: "Ao preço do anúncio somaram-se R$ 480,00 de DIFAL e R$ 105,60 de FECP. O crédito de CBS do Anexo I foi de R$ 87,38. A máquina saiu por R$ 5.298,22. Na Byte Rio, o custo após o crédito seria de R$ 4.440,00."},
        {rot: "Seminovo da oficina", det: "A oficina da esquina é MEI. A máquina tem seis meses de uso, está disponível hoje e vem com nota.", preco: 460000,
         ...efeito(460000, 0, 0, 0, 56000, "media"),
         resultado: "O seminovo custou R$ 160,00 a mais que a máquina nova da loja do Rio.",
         conta: "Nesta compra do MEI, o placar não registra crédito proporcional ao preço. O seminovo custou R$ 4.600,00. A máquina nova da Byte Rio teria custado R$ 4.440,00 depois do crédito."},
        {rot: "Byte Rio Informática", det: "Loja na Barra da Tijuca, no Rio. Entrega amanhã e emite a nota na hora.", preco: 500000,
         ...efeito(500000, cbs(500000), 0, 0, 0, "boa"),
         resultado: "A etiqueta mais alta deu o menor custo da rodada.",
         conta: "A loja do Rio opera no regime normal. Dos R$ 5.000,00 pagos, R$ 560,00 voltaram como crédito de CBS. A máquina custou R$ 4.440,00 depois do crédito."},
        {rot: "Dividir a máquina da recepção", det: "O financeiro usa o computador da recepção enquanto a compra fica para depois.",
         ...efeito(0, 0, 7000000, 0, 56000, "ruim"),
         resultado: "As cobranças atrasaram. Janeiro fechou com R$ 70.000,00 a menos de faturamento.",
         conta: "Com duas pessoas na mesma máquina, a Eleven perdeu 10% do faturamento previsto para o mês. O placar separa essa perda dos R$ 560,00 de crédito que a compra na Byte Rio teria gerado."}
      ]
    },
    {
      titulo: "A agência de marketing não recolheu o imposto dela", tema: "Fornecedor",
      cena: "A Eleven já pagou os R$ 44.405,30 da mensalidade de marketing. Na conferência de janeiro, você descobre que a guia de CBS dessa venda continua em aberto.",
      opcoes: [
        {rot: "Cobrar e segurar o próximo pagamento", det: "Você liga para a agência, registra a conversa por escrito e aguarda a guia quitada para pagar a próxima mensalidade.",
         ...efeito(0, cbs(4440530), 0, 0, 0, "boa"), resultado: "Uma manhã de cobrança destravou R$ 4.973,39.",
         conta: "A agência regularizou a guia. O crédito de 10,40% sobre a mensalidade entrou na apuração e o contrato seguiu normalmente."},
        {rot: "Lançar o crédito agora", det: "Você aproveita a nota na apuração de janeiro e segue com os pagamentos.",
         ...efeito(0, 0, 0, 1, 497339, "ruim"), resultado: "O abatimento virou uma pendência na apuração da Eleven.",
         conta: "No cenário, o débito da agência continuou aberto. O lançamento não garantiu o crédito de R$ 4.973,39. Cobrar a quitação ou recolher pelo adquirente teria preservado esse valor. Referência do cenário: art. 47 da LC 214/2025."},
        {rot: "Encerrar o contrato", det: "Você procura outra agência para assumir o trabalho a partir de fevereiro.",
         ...efeito(0, 0, 0, 0, 497339, "media"), resultado: "A troca de agência deixou o crédito de janeiro para trás.",
         conta: "Os R$ 4.973,39 da mensalidade ainda eram recuperáveis. Cobrar a guia ou recolher o tributo pela agência teria resolvido o mês em aberto."},
        {rot: "Recolher e descontar", det: "A Eleven paga a guia dessa venda e desconta o valor da próxima mensalidade da agência.",
         ...efeito(0, cbs(4440530), 0, 0, 0, "boa"), resultado: "A Eleven garantiu R$ 4.973,39 de crédito.",
         conta: "O recolhimento pelo adquirente usou parte do dinheiro já destinado à agência. O desconto na próxima mensalidade compensou o pagamento. Referência do cenário: art. 36 da LC 214/2025."}
      ]
    },
    {
      titulo: "O contrato da faxina venceu e precisa ser renovado", tema: "Contrato",
      cena: "O contrato de limpeza do escritório venceu em dezembro. Há quatro propostas na sua mesa. O preço é mensal e a escolha vale para o ano inteiro.",
      opcoes: [
        {rot: "Profissional do prédio, sem nota", det: "Ela já atende o escritório vizinho. Recebe em dinheiro, com o serviço combinado na palavra.", preco: 220000,
         ...efeito(220000, 0, 0, 1, 33600, "ruim"), resultado: "O desconto deixou a despesa sem comprovação.",
         conta: "A contratação abriu uma pendência e não gerou crédito. Com a mesma profissional formalizada, a limpeza custaria R$ 2.500,00 com nota. A proposta da Limpar Bem permitiria aproveitar R$ 336,00."},
        {rot: "A mesma profissional, com nota", det: "Ela também atende como MEI, com CNPJ próprio e emissão de nota a cada mês.", preco: 250000,
         ...efeito(250000, 0, 0, 0, 0, "boa"), resultado: "O preço compensou mesmo sem crédito de CBS.",
         conta: "A nota do MEI comprovou a despesa. O custo da proposta formalizada ficou em R$ 2.500,00, abaixo das outras propostas com nota."},
        {rot: "Alfa Conservação ME", det: "A empresa veio indicada por um cliente e mandou uma proposta enxuta para a limpeza mensal.", preco: 280000,
         ...efeito(280000, anexoIII(280000), 0, 0, 25473, "media"), resultado: "A proposta de R$ 2.800,00 saiu mais cara que a de R$ 3.000,00.",
         conta: "No Anexo III do cenário, o crédito ficou em R$ 81,26. O custo após o crédito foi de R$ 2.718,74. Na Limpar Bem, o mesmo serviço sairia por R$ 2.664,00."},
        {rot: "Limpar Bem Serviços Ltda.", det: "Empresa com doze anos de mercado, equipe uniformizada e contrato formal.", preco: 300000,
         ...efeito(300000, cbs(300000), 0, 0, 0, "boa"), resultado: "A nota devolveu R$ 336,00 de CBS no mês.",
         conta: "A empresa está no regime normal. Dos R$ 3.000,00 pagos, 10,40% voltaram como crédito. A limpeza custou R$ 2.664,00 após o abatimento."}
      ]
    },
    {
      titulo: "A nota do serviço de nuvem veio com o CNPJ errado", tema: "Documento",
      cena: "O fornecedor que hospeda os sistemas da Eleven enviou uma nota de R$ 12.000,00. Um dígito do CNPJ da empresa está trocado. O boleto vence hoje e o mês fecha em três dias.",
      opcoes: [
        {rot: "Pagar hoje e corrigir depois", det: "Você paga o boleto no vencimento e deixa o pedido de correção para outra hora.",
         ...efeito(1200000, 0, 0, 1, 134400, "ruim"), resultado: "O boleto foi pago, mas a nota chegou ao fechamento sem correção.",
         conta: "O pagamento não corrigiu o CNPJ. Ficaram R$ 1.344,00 de crédito na mesa e uma pendência para resolver."},
        {rot: "Aceitar um recibo", det: "O fornecedor oferece mandar um recibo simples ainda hoje. Você aceita e arquiva o comprovante.",
         ...efeito(1200000, 0, 0, 1, 134400, "ruim"), resultado: "O recibo não sustentou o crédito da empresa.",
         conta: "O recibo documentou o pagamento, mas não substituiu a nota fiscal da operação. Pedir a reemissão teria garantido R$ 1.344,00."},
        {rot: "Devolver e pedir a correção", det: "Você aponta o dígito trocado e segura o pagamento até receber a nova nota.",
         ...efeito(1200000, cbs(1200000), 0, 0, 0, "boa"), resultado: "A nota corrigida garantiu R$ 1.344,00 de crédito.",
         conta: "O fornecedor reemitiu a nota em dois dias. O documento chegou antes do fechamento e a Eleven aproveitou 10,40% dos R$ 12.000,00."},
        {rot: "Lançar a nota como veio", det: "Você reconhece a compra e lança a nota recebida nos registros de janeiro.",
         ...efeito(1200000, 0, 0, 1, 134400, "ruim"), resultado: "O dígito trocado virou uma pendência da Eleven.",
         conta: "Com outro CNPJ no documento, a nota não sustentou o crédito de R$ 1.344,00 da Eleven. Referência do cenário: art. 47 da LC 214/2025."}
      ]
    },
    {
      titulo: "A Receita mandou a conta do mês já preenchida", tema: "Apuração",
      cena: "É dia 12. A apuração de janeiro chegou com o saldo a pagar já calculado. A equipe tem um prazo para se manifestar e precisa decidir o que fazer com o documento.",
      opcoes: [
        {rot: "Pedir ao estagiário que confira", det: "Ele tem acesso à tela da apuração. As notas da empresa ficam com outra equipe.",
         ...efeito(0, 0, 0, 0, 828016, "ruim"), resultado: "Sem as notas, a diferença passou despercebida.",
         conta: "A revisão ficou restrita ao resumo da tela. A comparação com os documentos da Eleven teria identificado R$ 8.280,16 de crédito."},
        {rot: "Conferir com os próprios registros", det: "A equipe compara cada lançamento com as notas da Eleven e contesta o que não bater.",
         ...efeito(0, 828016, 0, 0, 0, "boa"), resultado: "Uma tarde de conferência recuperou R$ 8.280,16.",
         conta: "As notas mostraram créditos ausentes do saldo apresentado. A equipe reuniu os documentos e fez a contestação dentro do prazo."},
        {rot: "Aceitar o saldo apresentado", det: "Você aprova o valor enviado pela Receita e encaminha o saldo para pagamento.",
         ...efeito(0, 0, 0, 0, 828016, "ruim"), resultado: "O saldo aceito deixou R$ 8.280,16 em créditos de fora.",
         conta: "A apuração recebida não trazia todos os documentos da Eleven. A conferência das notas teria revelado a diferença a tempo."},
        {rot: "Deixar para o mês seguinte", det: "A semana está cheia. Você reserva a conferência para quando a equipe tiver mais tempo.",
         ...efeito(0, 0, 0, 1, 828016, "ruim"), resultado: "O prazo passou e o saldo virou valor exigível.",
         conta: "O fechamento registrou uma pendência e R$ 8.280,16 ficaram na mesa. Referência do cenário: art. 46, §§ 2º a 4º, da LC 214/2025."}
      ]
    },
    {
      titulo: "As compras pequenas do dia a dia somam R$ 18.000 por mês", tema: "Compras",
      cena: "Café, papelaria, manutenção e pequenos reparos. Cada compra fica em até R$ 400,00. Cinco pessoas compram pela Eleven e a regra que você escolher vai valer o ano inteiro.",
      opcoes: [
        {rot: "Escolher sempre o menor preço", det: "Cada pessoa compara as etiquetas e fecha com quem cobrar menos.", preco: 1720000,
         ...efeito(1720000, 40000, 0, 0, 101100, "media"), resultado: "A economia de R$ 800,00 na etiqueta encolheu no fechamento.",
         conta: "As compras geraram R$ 400,00 de crédito. Pelo setor de compras, voltariam R$ 1.411,00. A diferença de crédito superou o desconto obtido."},
        {rot: "Comprar e pedir reembolso", det: "Cada pessoa escolhe onde comprar e depois leva o comprovante ao financeiro.", preco: 1800000,
         ...efeito(1800000, 28200, 0, 0, 112900, "ruim"), resultado: "Dos R$ 18.000,00 gastos, só R$ 282,00 voltaram.",
         conta: "A mistura de compras sem nota, de MEI e de fora do estado reduziu o crédito no cenário. Conferir o fornecedor antes teria rendido R$ 1.129,00 a mais."},
        {rot: "Usar o cartão corporativo", det: "A equipe paga com o cartão da empresa e pede as notas mais tarde.", preco: 1800000,
         ...efeito(1800000, 0, 0, 1, 141100, "ruim"), resultado: "O extrato chegou completo. As notas, não.",
         conta: "Parte das notas não chegou e outras vieram sem o CNPJ da Eleven. O crédito ficou na mesa e a documentação virou uma pendência."},
        {rot: "Passar pelo setor de compras", det: "O setor de compras confere o fornecedor antes de autorizar cada pedido, inclusive os menores.", preco: 1800000,
         ...efeito(1800000, 141100, 0, 0, 0, "boa"), resultado: "O mesmo orçamento rendeu R$ 1.411,00 de crédito.",
         conta: "Com o fornecedor conferido e a nota pedida no ato, as compras do mês garantiram o crédito sem aumentar o gasto."}
      ]
    }
  ];
  function fechar(escolhas) {
    const total = {custo: 0, credito: 0, perda: 0, pend: 0, naMesa: 0, boas: 0};
    let resto = 0;
    escolhas.forEach((indice, i) => {
      const opcao = situacoes[i].opcoes[indice];
      for (const campo of ["custo", "credito", "perda", "pend", "naMesa"]) total[campo] += opcao[campo];
      resto += opcao.restoCredito;
      if (opcao.nota === "boa") total.boas++;
    });
    total.credito += Math.round(resto / ESCALA_RESTO);
    return total;
  }
  function moeda(centavos) {
    const reais = Math.floor(centavos / 100).toLocaleString("pt-BR");
    return "R$ " + reais + "," + String(centavos % 100).padStart(2, "0");
  }
  function origem(total) {
    return "Simulacao | placar " + total.boas + " de " + situacoes.length + " | deixou " + moeda(total.naMesa) + " na mesa";
  }
  return {situacoes, fechar, difal, moeda, origem};
})();
