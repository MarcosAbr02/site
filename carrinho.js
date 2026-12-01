(() => {
  const CHAVE_STORAGE = "doces-da-maria:carrinho:v1";
  const WHATSAPP = "5511979723051";
  const LIMITE_QUANTIDADE = 99;
  const produtos = new Map(PRODUTOS.map(produto => [produto.id, produto]));
  const itens = new Map();
  const dialog = document.getElementById("carrinho");
  const lista = document.getElementById("carrinho-lista");
  const vazio = document.getElementById("carrinho-vazio");
  const final = document.getElementById("carrinho-final");
  const finalizar = document.getElementById("finalizar-pedido");
  const aviso = document.getElementById("aviso-carrinho");
  const adicionarDialogo = document.getElementById("adicionar-dialogo");
  const adicionarForm = document.getElementById("adicionar-form");
  const quantidadeInput = document.getElementById("adicionar-quantidade");
  const menos = document.getElementById("quantidade-menos");
  const mais = document.getElementById("quantidade-mais");
  let selecao = null;
  let timerAviso;

  const chaveItem = item => `${item.produtoId}:${item.opcao}`;
  const detalhesItem = item => {
    const produto = produtos.get(item.produtoId);
    const opcao = produto.opcoes[item.opcao];
    return {
      nome: produto.nome,
      rotulo: opcao.rotulo,
      preco: opcao.preco,
      img: opcao.img,
    };
  };
  const subtotalCentavos = item => Math.round(detalhesItem(item).preco * 100) * item.quantidade;
  const calcularPedido = pedido => {
    const subtotal = pedido.reduce((soma, item) => soma + subtotalCentavos(item), 0);
    let desconto = 0;
    let grupos = 0;
    produtos.forEach(produto => {
      if (!produto.promo) return;
      // Todos os sabores de bombom unitário participam juntos, inclusive os repetidos.
      const quantidade = pedido.filter(item => item.produtoId === produto.id)
        .reduce((soma, item) => soma + item.quantidade, 0);
      const trios = Math.floor(quantidade / produto.promo.quantidade);
      const precoNormal = Math.round(produto.opcoes[0].preco * 100) * produto.promo.quantidade;
      desconto += trios * Math.max(0, precoNormal - Math.round(produto.promo.preco * 100));
      grupos += trios;
    });
    return { subtotal, desconto, grupos, total: subtotal - desconto };
  };

  const restaurarItem = (produtoId, opcao, quantidade) => {
    const chave = chaveItem({ produtoId, opcao });
    const anterior = itens.get(chave)?.quantidade || 0;
    itens.set(chave, { produtoId, opcao, quantidade: Math.min(LIMITE_QUANTIDADE, anterior + quantidade) });
  };

  // Salva apenas referências e quantidades. Os preços vêm sempre do cardápio atual.
  try {
    const salvos = JSON.parse(localStorage.getItem(CHAVE_STORAGE) || "[]");
    if (Array.isArray(salvos)) salvos.slice(0, 100).forEach(item => {
      if (!item || typeof item !== "object") return;
      const produto = produtos.get(item.produtoId);
      if (!produto || !Number.isInteger(item.quantidade) || item.quantidade < 1) return;
      // Um combo antigo equivalia a um bombom de cada sabor.
      if (item.opcao === "combo" && produto.id === "bombom-unidade") {
        produto.opcoes.forEach((_, opcao) => restaurarItem(produto.id, opcao, item.quantidade));
      } else if (Number.isInteger(item.opcao) && item.opcao >= 0 && item.opcao < produto.opcoes.length) {
        restaurarItem(produto.id, item.opcao, item.quantidade);
      }
    });
  } catch {
    // O pedido também funciona quando o navegador bloqueia o armazenamento local.
  }

  const anunciar = mensagem => {
    clearTimeout(timerAviso);
    if (dialog.open) {
      document.getElementById("carrinho-status").textContent = mensagem;
      return;
    }
    aviso.textContent = mensagem;
    aviso.classList.add("visivel");
    timerAviso = setTimeout(() => aviso.classList.remove("visivel"), 2600);
  };

  const atualizar = () => {
    const pedido = [...itens.values()];
    const quantidade = pedido.reduce((total, item) => total + item.quantidade, 0);
    const valores = calcularPedido(pedido);
    const total = valores.total / 100;
    const descricaoDesconto = `Desconto dos bombons (${valores.grupos} ${valores.grupos === 1 ? "trio" : "trios"})`;
    document.getElementById("carrinho-contagem").textContent = quantidade;
    document.getElementById("carrinho-resumo").textContent = brl(total);
    document.getElementById("carrinho-total").textContent = brl(total);
    document.getElementById("carrinho-desconto").hidden = valores.desconto === 0;
    document.getElementById("carrinho-subtotal").textContent = brl(valores.subtotal / 100);
    document.getElementById("desconto-descricao").textContent = descricaoDesconto;
    document.getElementById("desconto-valor").textContent = `−${brl(valores.desconto / 100)}`;
    document.getElementById("carrinho-descricao").textContent = quantidade
      ? `${quantidade} ${quantidade === 1 ? "item no seu pedido" : "itens no seu pedido"}. Revise antes de concluir.`
      : "Escolha seus doces favoritos.";
    vazio.hidden = quantidade > 0;
    lista.hidden = quantidade === 0;
    final.hidden = quantidade === 0;

    lista.innerHTML = pedido.map(item => {
      const detalhe = detalhesItem(item);
      return `<li class="carrinho-item" data-chave="${chaveItem(item)}">
        <img src="${src(detalhe.img)}" alt="${detalhe.nome} – ${detalhe.rotulo}" width="64" height="64">
        <div>
          <h3>${detalhe.nome}</h3>
          <p class="carrinho-opcao">${detalhe.rotulo}</p>
          <p class="carrinho-unitario">${brl(detalhe.preco)} cada</p>
          <strong class="carrinho-item-total">${brl(subtotalCentavos(item) / 100)}</strong>
          <div class="carrinho-item-acoes">
            <div class="quantidade" role="group" aria-label="Quantidade de ${detalhe.nome} – ${detalhe.rotulo}">
              <button type="button" data-acao="diminuir" aria-label="Diminuir quantidade de ${detalhe.nome} – ${detalhe.rotulo}">−</button>
              <output aria-label="Quantidade">${item.quantidade}</output>
              <button type="button" data-acao="aumentar" aria-label="Aumentar quantidade de ${detalhe.nome} – ${detalhe.rotulo}" ${item.quantidade >= LIMITE_QUANTIDADE ? "disabled" : ""}>+</button>
            </div>
            <button class="remover-item" type="button" data-acao="remover" aria-label="Remover ${detalhe.nome} – ${detalhe.rotulo}">Remover</button>
          </div>
        </div>
      </li>`;
    }).join("");

    if (pedido.length) {
      const linhas = pedido.map(item => {
        const detalhe = detalhesItem(item);
        return `${item.quantidade}x ${detalhe.nome} — ${detalhe.rotulo}\n   ${brl(detalhe.preco)} cada · Subtotal: ${brl(subtotalCentavos(item) / 100)}`;
      });
      const mensagem = [
        "Olá, Tainara! Gostaria de fazer este pedido:",
        "",
        ...linhas,
        "",
        ...(valores.desconto ? [
          `Subtotal dos produtos: ${brl(valores.subtotal / 100)}`,
          `${descricaoDesconto}: -${brl(valores.desconto / 100)}`,
        ] : []),
        `Total dos produtos: ${brl(total)}`,
        "",
        "Podemos combinar a disponibilidade e a entrega ou retirada?",
      ].join("\n");
      finalizar.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
    } else {
      finalizar.removeAttribute("href");
    }

    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(pedido));
    } catch {
      // Mantém o carrinho em memória se o armazenamento estiver indisponível.
    }
  };

  document.getElementById("app").addEventListener("click", evento => {
    const botao = evento.target.closest(".adicionar");
    if (!botao) return;
    const card = botao.closest(".card");
    const produto = PRODUTOS[Number(card.dataset.idx)];
    const opcao = Number(card.dataset.opcao);
    const item = { produtoId: produto.id, opcao, quantidade: 1 };
    const chave = chaveItem(item);
    const anterior = itens.get(chave);
    if (anterior?.quantidade >= LIMITE_QUANTIDADE) {
      anunciar("Você já adicionou 99 unidades desta opção.");
      return;
    }
    selecao = item;
    const detalhe = detalhesItem(item);
    const foto = document.getElementById("adicionar-foto");
    foto.src = src(detalhe.img);
    foto.alt = `${detalhe.nome} – ${detalhe.rotulo}`;
    document.getElementById("adicionar-nome").textContent = detalhe.nome;
    document.getElementById("adicionar-opcao").textContent = detalhe.rotulo;
    document.getElementById("adicionar-preco").textContent = `${brl(detalhe.preco)} cada`;
    const promocao = document.getElementById("adicionar-promocao");
    promocao.hidden = !produto.promo;
    promocao.textContent = produto.promo
      ? `A cada ${produto.promo.quantidade} bombons, ${brl(produto.promo.preco)}. Misture os sabores; o desconto é automático no carrinho.`
      : "";
    quantidadeInput.value = "1";
    quantidadeInput.max = LIMITE_QUANTIDADE - (anterior?.quantidade || 0);
    atualizarSeletor();
    aviso.classList.remove("visivel");
    adicionarDialogo.showModal();
    document.body.classList.add("carrinho-aberto");
  });

  const atualizarSeletor = () => {
    const quantidade = Number(quantidadeInput.value);
    menos.disabled = quantidade <= 1;
    mais.disabled = quantidade >= Number(quantidadeInput.max);
  };
  quantidadeInput.addEventListener("input", atualizarSeletor);
  [[menos, -1], [mais, 1]].forEach(([botao, passo]) => {
    botao.addEventListener("click", () => {
      const atual = Number(quantidadeInput.value);
      quantidadeInput.value = Math.min(Number(quantidadeInput.max), Math.max(1, (Number.isFinite(atual) ? atual : 1) + passo));
      atualizarSeletor();
    });
  });
  adicionarForm.addEventListener("submit", evento => {
    evento.preventDefault();
    const quantidade = Number(quantidadeInput.value);
    if (!selecao || !adicionarForm.reportValidity() || !Number.isInteger(quantidade) || quantidade < 1 || quantidade > Number(quantidadeInput.max)) return;
    const chave = chaveItem(selecao);
    const anterior = itens.get(chave);
    if (anterior) anterior.quantidade += quantidade;
    else itens.set(chave, { ...selecao, quantidade });
    atualizar();
    adicionarDialogo.close();
    anunciar("Adicionado!");
  });
  document.getElementById("cancelar-adicao").addEventListener("click", () => adicionarDialogo.close());

  lista.addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) return;
    const linha = botao.closest(".carrinho-item");
    const chave = linha.dataset.chave;
    const item = itens.get(chave);
    if (!item) return;
    const indice = [...lista.children].indexOf(linha);
    const acao = botao.dataset.acao;
    const remover = acao === "remover" || (acao === "diminuir" && item.quantidade === 1);
    if (remover) itens.delete(chave);
    else item.quantidade += acao === "aumentar" ? 1 : -1;
    atualizar();
    // A lista é redesenhada; devolve o foco à ação para quem usa o teclado.
    const novaLinha = [...lista.children].find(elemento => elemento.dataset.chave === chave);
    const proximoFoco = novaLinha?.querySelector(`[data-acao="${acao}"]:not(:disabled)`)
      || novaLinha?.querySelector("button")
      || lista.children[Math.min(indice, lista.children.length - 1)]?.querySelector("button")
      || document.getElementById("escolher-doces");
    proximoFoco.focus({ preventScroll: true });
    anunciar(remover ? "Item removido do carrinho." : "Quantidade atualizada.");
  });

  document.getElementById("abrir-carrinho").addEventListener("click", () => {
    aviso.classList.remove("visivel");
    dialog.showModal();
    document.body.classList.add("carrinho-aberto");
  });
  ["fechar-carrinho", "escolher-doces", "continuar-comprando"].forEach(id => {
    document.getElementById(id).addEventListener("click", () => dialog.close());
  });
  [dialog, adicionarDialogo].forEach(modal => {
    modal.addEventListener("close", () => {
      if (modal === adicionarDialogo) selecao = null;
      document.body.classList.toggle("carrinho-aberto", Boolean(document.querySelector("dialog[open]")));
    });
    modal.addEventListener("click", evento => {
      if (evento.target !== modal) return;
      const area = modal.getBoundingClientRect();
      if (evento.clientX < area.left || evento.clientX > area.right || evento.clientY < area.top || evento.clientY > area.bottom) modal.close();
    });
  });

  atualizar();
})();
