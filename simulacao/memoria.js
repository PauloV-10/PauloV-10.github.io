/* Memórias de leitura. O motor é a única origem dos valores das alternativas.
   A soma do mês e a origem do diagnóstico continuam a cargo de Fiscal. */
const Contas = (() => {
  "use strict";
  const {situacoes, moeda} = Fiscal;
  const referencias = [2, 0, 1, 2, 1, 3];
  const op = (rodada, escolha) => situacoes[rodada].opcoes[escolha];
  const desconto = o => o.credito + Math.round(o.restoCredito / 1_000_000_000);
  const real = o => o.custo - desconto(o);
  const formatoTaxa = new Intl.NumberFormat("pt-BR", {
    style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 7
  });
  // A divisão produz uma taxa para leitura. Os valores monetários não são
  // recalculados a partir desta taxa, inclusive no Simples.
  function taxa(o, base) {
    return formatoTaxa.format((o.credito + o.restoCredito / 1_000_000_000) / base);
  }
  const normal = op(0, 2);
  const taxaNormal = taxa(normal, normal.preco);

  // A mensalidade já paga está descrita na cena do motor. O campo custo desta
  // decisão é zero: ele mede só o gasto adicional. Ler a base sem duplicá-la.
  function primeiraQuantia(texto) {
    const valor = /R\$\s*([\d.]+),(\d{2})(?!\d)/.exec(texto);
    if (!valor) return null;
    return Number(valor[1].replaceAll(".", "")) * 100 + Number(valor[2]);
  }
  const mensalidade = primeiraQuantia(situacoes[1].cena);
  const dinheiro = valor => valor === null ? "Valor não informado" : moeda(Math.abs(valor));
  const contexto = {
    mensalidade: dinheiro(mensalidade),
    nuvem: moeda(op(3,2).custo).replace(/,00$/, ""),
    compras: moeda(op(5,3).custo).replace(/,00$/, "")
  };

  function preencher(texto, valores = contexto) {
    return texto.replace(/\{(\w+)\}/g, (_, nome) => valores[nome]);
  }
  function linha(rotulo, valor, origem, sinal = "", zero = "") {
    return {rotulo, valor, origem, sinal, zero};
  }
  function abater(o, origem) {
    return linha("Imposto que volta pra você", desconto(o), origem, "−", "Sem desconto");
  }
  function computador(i) {
    const o = op(0,i);
    if (i === 3) {
      // A perda e o percentual estão no motor. O faturamento é apenas a base
      // da venda perdida: ele não entra na soma do custo de aquisição.
      const queda = /(\d+)% do faturamento/.exec(o.conta);
      const base = queda && Number(queda[1]) > 0 ? o.perda * 100 / Number(queda[1]) : null;
      const origem = Number.isSafeInteger(base) ?
        dinheiro(base) + " de vendas previstas × " + queda[1] + "% perdidos com o atraso das cobranças." :
        "Total de vendas perdidas no mês com o atraso das cobranças.";
      return {
        linhas: [linha("Compra de computador", 0, "A equipe passou a dividir a máquina da recepção.", "", "Sem compra")],
        total: linha("Gasto com a máquina", 0, "", "", "Sem desembolso"),
        extra: linha("Vendas que deixaram de entrar", o.perda, origem)
      };
    }
    const linhas = [linha(["Preço do anúncio", "Preço do seminovo", "Preço na Byte Rio"][i], o.preco,
      ["Oferta do vendedor de Guarulhos, com frete grátis.", "Preço cobrado pela oficina pelo computador usado.", "Preço da máquina nova na loja do Rio."][i])];
    if (i === 0) {
      const imposto = Fiscal.difal(o.preco);
      linhas.push(linha("Imposto de fronteira (DIFAL)",imposto.icms,
        "A mercadoria veio de São Paulo. O RJ usa " + moeda(imposto.base) + " para calcular o imposto de entrada. Neste caso, a diferença é " + moeda(imposto.base) + " − " + moeda(o.preco) + ".", "+"));
      linhas.push(linha("Fundo de combate à pobreza do RJ (FECP)",imposto.fecp,
        "É outro valor pago na entrada: " + formatoTaxa.format(imposto.fecp / imposto.base) + " sobre " + moeda(imposto.base) + ".", "+"));
    }
    const motivos = [
      "No Simples, Anexo I (regra dessa loja), só " + taxa(o,o.preco) + " do preço da nota vira desconto no seu imposto.",
      "A oficina é MEI e esta nota não repassa imposto para você descontar.",
      taxaNormal + " do preço da nota volta como desconto no imposto da sua empresa."
    ];
    linhas.push(abater(o,motivos[i]));
    return {linhas, total:linha("Custo real da máquina",real(o))};
  }

  function agencia(i) {
    const o = op(1,i), possivel = desconto(op(1,0));
    const base = mensalidade === null ? "A mensalidade não foi informada na cena." :
      dinheiro(mensalidade) + " × " + taxaNormal + " = " + moeda(possivel) + " de imposto nesta venda.";
    const linhas = [linha("Mensalidade já paga",mensalidade,"Pagamento do serviço de marketing de janeiro.")];
    if (i === 3) {
      linhas.push(linha("Imposto pago pela Eleven",possivel,base + " Você adiantou esse valor pela agência.", "+"));
      linhas.push(linha("Acerto na próxima parcela",possivel,"Você desconta da próxima mensalidade exatamente o que adiantou pela agência.", "−"));
    }
    const motivos = [
      "A agência pagou depois da cobrança. Esse imposto agora reduz o seu.",
      "Você tentou abater antes do pagamento da agência. O desconto ficou sem efeito e precisa ser corrigido.",
      "Encerrar o contrato não pagou o imposto que ficou para trás em janeiro.",
      "O pagamento pela Eleven liberou o desconto no seu próprio imposto."
    ];
    linhas.push(abater(o,(i === 3 ? "" : base + " ") + motivos[i]));
    return {linhas,total:linha("Custo da mensalidade após os acertos",mensalidade === null ? null : mensalidade - desconto(o))};
  }

  function faxina(i) {
    const o = op(2,i);
    const origem = [
      "Pagamento em dinheiro à profissional do prédio, sem emissão de nota.",
      "Preço mensal da mesma profissional, agora com nota emitida pelo MEI.",
      "Mensalidade oferecida pela Alfa Conservação ME.",
      "Mensalidade proposta pela Limpar Bem para atender o escritório."
    ];
    const motivo = [
      "Sem a nota do serviço, nada desse pagamento reduz o seu imposto.",
      "A nota do MEI comprova a despesa, mas não transfere imposto para descontar nesta compra.",
      "No Simples, Anexo III (regra deste serviço), " + taxa(o,o.preco) + " do preço pode ser descontado do seu imposto.",
      taxaNormal + " do preço da nota volta para abater do seu imposto."
    ];
    return {linhas:[linha("Preço mensal da faxina",o.preco,origem[i]),abater(o,motivo[i])],
      total:linha("Custo real por mês",real(o))};
  }

  function nuvem(i) {
    const o = op(3,i);
    const porque = [
      "O boleto foi pago, mas o CNPJ continuava errado quando o mês fechou.",
      "O recibo mostrou o pagamento, sem uma nota fiscal válida em nome da Eleven.",
      "A nova nota identifica a Eleven. Por isso o imposto desta compra reduz o seu.",
      "Lançar a nota como veio deixou a compra sem um documento que identificasse a Eleven."
    ];
    return {linhas:[linha("Preço do serviço de nuvem",o.custo,"Valor do boleto pelo serviço que hospeda os sistemas da empresa."),
      abater(o,moeda(o.custo) + " × " + taxaNormal + " = " + moeda(desconto(op(3,2))) + " possíveis. " + porque[i])],
      total:linha("Custo do serviço em janeiro",real(o))};
  }

  function receita(i) {
    const o = op(4,i), possivel = desconto(op(4,1));
    const motivos = ["O estagiário só tinha acesso ao resumo, sem as notas para comparar.","",
      "Você aceitou o valor antes de comparar as notas.","O prazo para pedir o acerto venceu."];
    const linhas = [linha("Descontos que faltaram na conta",possivel,"Soma dos descontos das notas da Eleven que a Receita deixou de fora nesta história. O cenário informa o total dessas notas em conjunto.")];
    if (o.naMesa) linhas.push(linha("Parte que ficou fora no fechamento",o.naMesa,motivos[i],"−"));
    return {linhas,total:linha("Quanto a empresa abateu do imposto",desconto(o),"","","Sem desconto")};
  }

  function compras(i) {
    const o = op(5,i), orcamento = op(5,3).custo;
    const linhas = [linha("Compras do mês",orcamento,"Orçamento de janeiro para café, papelaria e pequenos serviços.")];
    if (o.custo < orcamento) linhas.push(linha("Economia nas etiquetas",orcamento-o.custo,
      "As mesmas compras saíram por " + moeda(o.custo) + " em vez de " + moeda(orcamento) + ".","−"));
    const motivos = [
      "Ao comprar só pelo menor preço, este foi o desconto somado das notas que permitiram abater imposto.",
      "Nos reembolsos, só parte dos comprovantes permitiu descontar imposto. Este é o total que voltou no mês.",
      "Faltaram notas e outras vieram sem o CNPJ da empresa. O extrato do cartão sozinho não dá esse desconto.",
      "Com o fornecedor conferido antes, este é o desconto somado das notas do mês."
    ];
    linhas.push(abater(o,motivos[i]));
    return {linhas,total:linha("Custo real das compras",real(o))};
  }

  const montar = [computador,agencia,faxina,nuvem,receita,compras];
  function comparar(i, indice) {
    const o = op(i,indice);
    // A agência admite duas soluções de mesmo valor. Na faxina, a referência
    // é a proposta documentada de menor custo. A nota boa da Limpar Bem se mantém.
    const melhor = i === 1 && indice === 0 ? 3 : referencias[i];
    const alternativa = op(i,melhor);
    const escolhida = montar[i](indice), referencia = montar[i](melhor);
    const diferenca = escolhida.total.valor === null || referencia.total.valor === null ? null :
      Math.abs(escolhida.total.valor - referencia.total.valor);
    const valores = {
      desconto:moeda(desconto(o)), mesa:moeda(o.naMesa), real:moeda(real(o)),
      perda:moeda(o.perda), diferenca:dinheiro(diferenca)
    };
    const efeito = preencher(Roteiro[i].opcoes[indice][3],valores);
    const causa = preencher(Roteiro[i].opcoes[indice][4],valores);
    let observacao = "";
    if (i === 2 && indice === 0) {
      observacao = "Você desembolsou " + dinheiro(diferenca) + " a menos que na opção com nota, mas ficou sem como provar a despesa. O desconto de " + moeda(o.naMesa) + " seria possível na proposta da Limpar Bem.";
    } else if (i === 2 && indice === 2) {
      const descontoMaior = desconto(op(2,3)), diferencaNotas = descontoMaior - desconto(o);
      observacao = "Comparando só os descontos da Limpar Bem e da Alfa: " + moeda(descontoMaior) + " − " + moeda(desconto(o)) + " = " + moeda(diferencaNotas) + ". No total de janeiro, o cenário usa " + moeda(o.naMesa) + " de desconto que ficou para trás.";
    } else if (i === 2 && indice === 3) {
      observacao = "A Limpar Bem também foi uma boa escolha. Por mês, custou " + dinheiro(diferenca) + " a mais que a profissional com nota e " + moeda(real(op(2,2))-real(o)) + " a menos que a Alfa.";
    } else if (i === 0 && indice === 3) {
      observacao = "Adiar poupou a compra, mas atrasou as cobranças. A venda perdida e o custo da máquina medem coisas diferentes.";
    } else if (i === 1 && o.nota === "boa") {
      observacao = "As duas formas de pagar o imposto dessa venda garantem o mesmo desconto para a Eleven.";
    } else if (o.nota === "boa" && indice === melhor) {
      observacao = "Você escolheu a melhor opção desta rodada.";
    } else if (i === 5 && indice === 0) {
      observacao = "Você economizou " + moeda(alternativa.custo-o.custo) + " na etiqueta e perdeu " + moeda(o.naMesa) + " de desconto no imposto. No fim, gastou " + dinheiro(diferenca) + " a mais.";
    } else if (i === 0 && indice < 2) {
      observacao = "A diferença no custo é " + dinheiro(diferenca) + ". Comparando só o imposto que volta: " +
        moeda(desconto(alternativa)) + " − " + moeda(desconto(o)) + " = " + moeda(o.naMesa) + " de desconto a menos.";
    }
    return {escolhida,referencia,melhor,efeito,causa,observacao,desconto:desconto(o)};
  }
  return {comparar, preencher, dinheiro};
})();
