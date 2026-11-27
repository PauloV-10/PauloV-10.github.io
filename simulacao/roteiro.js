/* A ordem acompanha Fiscal.situacoes. Os campos entre chaves são formatados
   com os valores do motor quando a cena ou o resultado é apresentado. */
const Roteiro = [
  {
    titulo: "Apagão no financeiro",
    linhas: ["💻 O computador do financeiro parou.", "🗓️ As cobranças começam na segunda.", "🛒 Qual máquina pesa menos no seu bolso?"],
    ajuda: ["Compra de outro estado pode ter imposto extra.", "No Simples, volta menos para abater do seu."],
    licao: "Compare o que sai do caixa depois do imposto de entrada e do desconto que a nota dá.",
    opcoes: [
      ["🛒","Vendedor de Guarulhos","Giga Ofertas ME. {preco}, frete grátis.","Você pagou {diferenca} a mais.","A máquina veio de São Paulo com imposto de entrada. Da loja do Simples voltou pouco para descontar do seu imposto."],
      ["🔧","Levar o seminovo","A oficina é MEI. {preco} com nota.","Você pagou {diferenca} a mais.","A nota da oficina não dava desconto no seu imposto. A da máquina nova dava, e a nova acabou saindo mais barata."],
      ["🏢","Comprar na Byte Rio","Loja do Rio. {preco}, chega amanhã.","Você fez a melhor compra por {real}.","A loja era do Rio e a nota reduziu o seu imposto. A máquina com a etiqueta mais cara teve o menor custo no fim."],
      ["🩹","Dividir a máquina","O financeiro reveza com a recepção.","Você deixou de faturar {perda}.","Com duas pessoas usando uma máquina, as cobranças atrasaram e entrou menos dinheiro das vendas."]
    ]
  },
  {
    titulo: "Você pagou. E a agência?",
    linhas: ["📢 Você pagou {mensalidade} pra agência.", "🧾 Ela não recolheu o imposto dessa nota.", "🔒 Sem esse pagamento, seu desconto fica travado."],
    ajuda: ["O imposto da agência pode reduzir o seu.", "Até alguém pagar, esse desconto fica travado."],
    licao: "Antes de contar com o desconto, confira se o imposto daquela venda foi pago.",
    opcoes: [
      ["📞","Cobrar a agência","Segure a próxima parcela até ela pagar.","Você recuperou {desconto}.","A agência pagou o imposto da venda. Só então esse valor passou a descontar do imposto que você devia."],
      ["😴","Abater agora","Inclua a nota na conta do mês.","Você ficou sem abater {mesa}.","Anotar o desconto não paga o imposto da agência. Sua empresa ainda precisa corrigir o valor que tentou abater."],
      ["🚪","Trocar de agência","Encerre o contrato em fevereiro.","Você perdeu {mesa} de desconto.","A troca resolve quem atende no próximo mês. A venda de janeiro continuou com imposto em aberto e sem desconto pra você."],
      ["💳","Pagar e descontar","Desconte o que pagar da próxima parcela.","Você garantiu {desconto}.","Você pagou o imposto por ela e tirou a mesma quantia da mensalidade seguinte. Assim pôde usar o desconto."]
    ]
  },
  {
    titulo: "Quem vai cuidar da faxina?",
    linhas: ["🧹 O contrato de limpeza venceu.", "📋 Chegaram quatro preços por mês.", "✍️ Qual você assinaria pelo ano inteiro?"],
    ajuda: ["A nota prova o gasto e pode reduzir o imposto.", "Compare os preços depois desse desconto."],
    licao: "Peça a nota e compare o custo final por mês. O maior desconto nem sempre acompanha o menor custo.",
    opcoes: [
      ["🤝","Fechar sem nota","Profissional do prédio. {preco}.","Você pagou {real}, sem comprovante fiscal.","O combinado em dinheiro não deixou uma nota que provasse a despesa ou desse desconto no imposto."],
      ["👤","Contratar com nota","Mesma profissional, MEI. {preco}.","Você fez a contratação com nota mais barata: {real}.","A nota do MEI comprovou o serviço. Mesmo sem imposto para descontar, o preço ficou abaixo das outras propostas com nota."],
      ["🧾","Assinar com a Alfa","Alfa Conservação ME. {preco}.","Você pagou {diferenca} a mais por mês.","Da nota da Alfa só uma parte pequena voltou como desconto. Ela não cobriu a diferença para a profissional com nota."],
      ["🏭","Contratar a Limpar Bem","Equipe com contrato. {preco}.","Boa escolha: o serviço saiu por {real}.","A nota reduziu o imposto em {desconto}. O serviço saiu mais barato que o da Alfa, embora a profissional com nota custasse menos."]
    ]
  },
  {
    titulo: "A nota veio no CNPJ errado",
    linhas: ["☁️ A conta da nuvem veio por {nuvem}.", "🔍 Um dígito do CNPJ da empresa está errado.", "⏳ Você paga hoje ou espera a nota certa?"],
    ajuda: ["O CNPJ da nota precisa identificar sua empresa.", "Com o número errado, você perde o desconto."],
    licao: "Confira o CNPJ antes de pagar: é a nota em nome da empresa que sustenta o desconto.",
    opcoes: [
      ["⏳","Pagar e corrigir depois","Quite o boleto hoje. Peça a troca depois.","Você perdeu {mesa} de desconto em janeiro.","O boleto foi pago, mas o mês fechou antes da correção. A nota ainda não identificava sua empresa como compradora."],
      ["🧻","Aceitar um recibo","Guarde o recibo no lugar da nota.","Sem a nota, você deixou de abater {mesa}.","O recibo prova que o dinheiro saiu. Para descontar o imposto da compra, faltou a nota fiscal em nome da empresa."],
      ["↩️","Pedir outra nota","Aguarde a correção para pagar.","Você garantiu {desconto} de desconto.","O fornecedor corrigiu o CNPJ antes do fechamento. A nova nota mostrou que a compra era sua e liberou o desconto."],
      ["🙈","Usar a nota assim","Lance o documento como chegou.","Você ficou sem o desconto de {mesa}.","Você reconhecia a compra, mas a nota com o dígito trocado não provava que o desconto pertencia à sua empresa."]
    ]
  },
  {
    titulo: "A Receita já fez a conta",
    linhas: ["📨 Chegou a apuração: a conta do imposto do mês.", "🧾 O valor a pagar já veio preenchido.", "⏰ Você confere antes do prazo acabar?"],
    ajuda: ["A Receita usa as notas e os impostos já pagos.", "Se faltar uma nota, você pode pagar a mais."],
    licao: "Antes de aceitar o valor da Receita, confira se todo desconto das suas notas entrou na conta.",
    opcoes: [
      ["🤷","Chamar o estagiário","Ele vê o resumo, mas não as notas.","Você deixou de descontar {mesa}.","Ele só viu o resumo da Receita. Sem as notas para comparar, não tinha como enxergar o desconto que faltava."],
      ["🔍","Conferir as próprias notas","Compare cada lançamento com sua nota.","Sua conta caiu {desconto}.","As notas da empresa mostraram descontos que a Receita não tinha incluído. A equipe pediu o acerto dentro do prazo."],
      ["👍","Aceitar o valor","Autorize o pagamento como veio.","Você abriu mão de {mesa} de desconto.","Ao aceitar o total sem comparar as notas, você também aceitou pagar a parte que poderia descontar."],
      ["😶","Conferir no mês seguinte","Deixe para quando sobrar tempo.","Você perdeu o prazo para abater {mesa}.","O prazo terminou sem resposta. O valor enviado passou a ser cobrado com aquele desconto ainda de fora."]
    ]
  },
  {
    titulo: "De troco em troco",
    linhas: ["☕ Café, papel e reparos parecem pouca coisa.", "👥 Juntos, custam {compras} por mês.", "🛒 Que regra você daria a quem compra?"],
    ajuda: ["Cada nota pode reduzir o imposto do mês.", "Um desconto perdido todo mês pesa no ano."],
    licao: "Combine quem confere o fornecedor e pede a nota antes de a equipe gastar, mesmo nas compras pequenas.",
    opcoes: [
      ["🏷️","Buscar o menor preço","Compare etiquetas. {preco} no mês.","As compras saíram {diferenca} mais caras.","O preço caiu, mas o desconto no imposto caiu ainda mais. A economia na etiqueta não cobriu essa diferença."],
      ["🛍️","Reembolsar a equipe","Cada um escolhe onde comprar.","Você gastou {diferenca} a mais no fim.","Cada pessoa comprou onde quis. Parte dos comprovantes não dava desconto, mesmo com o mesmo gasto total."],
      ["💳","Usar o cartão corporativo","Peça as notas depois.","Você deixou de abater {mesa}.","O cartão mostrou quanto foi gasto. Algumas notas não chegaram e outras vieram sem o CNPJ da empresa."],
      ["🧭","Centralizar as compras","Confira antes de autorizar.","Você conseguiu {desconto} de desconto.","O setor conferiu o fornecedor e pediu a nota na hora. Com o mesmo orçamento, sobrou mais imposto para abater."]
    ]
  }
];
