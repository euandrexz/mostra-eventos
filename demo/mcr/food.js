import { badge, button, empty, escape, icon, metric, money, mount, option, sum } from './ui.js';

const menu = [
  ['Shawarma de frango', 'Sanduíches', 2490, 'Pão sírio tostado, frango temperado, picles e molho de alho.', 28],
  ['Kafta no pão sírio', 'Sanduíches', 2790, 'Kafta grelhada com cebola roxa, tomate e molho da casa.', 16],
  ['Esfiha de carne', 'Esfihas', 850, 'Massa aberta, carne temperada e limão.', 30],
  ['Esfiha de queijo', 'Esfihas', 790, 'Massa assada com recheio cremoso de queijo.', 24],
  ['Batata com zaatar', 'Porções', 1590, 'Porção crocante com especiarias e molho de alho.', 20],
  ['Chá gelado da casa', 'Bebidas', 890, 'Infusão cítrica de limão e hortelã.', 18]
];
const categories = ['Todos', 'Sanduíches', 'Esfihas', 'Porções', 'Bebidas'];
const roles = [['cardapio', 'Cardápio', 'bag'], ['atendimento', 'Atendimento', 'grid'], ['cozinha', 'Cozinha', 'kitchen'], ['delivery', 'Delivery', 'truck'], ['gestao', 'Gestão', 'chart']];
const stages = ['Recebido', 'Em preparo', 'Pronto', 'Saiu para entrega', 'Concluído'];
const shades = ['waiting', 'active', 'ready', 'active', 'ready'];
const modes = ['Entrega', 'Retirada', 'Balcão'];
const initial = {
  orders: [
    { id: 208, name: 'Ana Lima', mode: 'Entrega', address: 'Rua do Sol, 120', items: { 1: 2, 5: 1 }, discount: 0, total: 7120, stage: 2, paid: false, customer: false },
    { id: 207, name: 'Cliente da demo', mode: 'Retirada', address: '', items: { 0: 2, 2: 2 }, discount: 0, total: 6680, stage: 4, paid: true, customer: true }
  ],
  cart: {}, coupon: false, category: 0
};
const fee = 650;
const totals = (items) => sum(Object.entries(items).map(([id, quantity]) => menu[id][2] * quantity));
const quantityOf = (items) => sum(Object.values(items));
const plus = (items, id, delta) => {
  const quantity = (items[id] ?? 0) + delta;
  if (quantity > 0) items[id] = quantity;
  else delete items[id];
};
const available = (orders, id) => menu[id][4] - sum(orders.map((order) => order.items[id] ?? 0));
const discount = (subtotal, coupon) => coupon ? Math.round(subtotal * 0.1) : 0;
const status = ({ stage }) => badge(stages[stage], shades[stage]);
const idLabel = ({ id }) => '#' + id;
const modeText = (order) => [order.mode, order.address].filter(Boolean).map(escape).join(' · ');
const itemText = (items) => Object.entries(items).map(([id, quantity]) => `${quantity}× ${menu[id][0]}`).join(' · ');

function cartPanel(state) {
  const currentForm = document.querySelector('.checkout');
  const mode = currentForm?.elements.mode.value ?? 'Retirada';
  const address = currentForm?.elements.address.value ?? '';
  const { cart, coupon } = state;
  const subtotal = totals(cart);
  return `<section class="panel shopping" id="sacola">
    <div class="section-head"><h2>${icon('bag')} Sua sacola</h2><span class="bag-count">${quantityOf(cart)}</span></div>
    ${subtotal ? `<ul class="compact cart-items">${Object.entries(cart).map(([id, quantity]) => `<li><div><strong>${menu[id][0]}</strong><p class="muted">${money(menu[id][2] * quantity)}</p></div><div class="quantity">
      ${button('<span aria-hidden="true">−</span><span class="sr-only">Remover um ' + menu[id][0] + '</span>', 'minus:' + id, 'stepper')}
      <span>${quantity}</span>
      ${button('<span aria-hidden="true">+</span><span class="sr-only">Adicionar mais um ' + menu[id][0] + '</span>', 'plus:' + id, 'stepper')}</div></li>`).join('')}</ul>
      <form class="inline-form coupon" data-action="coupon"><label>Cupom<input name="coupon" placeholder="BABA10" maxlength="12" required value="${coupon ? 'BABA10' : ''}"></label><button class="secondary">Aplicar</button><p class="form-error" role="alert"></p></form>
      ${coupon ? `<p class="discount">${money(discount(subtotal, coupon))} de desconto ${button('Remover cupom', 'remove-coupon', 'quiet')}</p>` : '<p class="muted small">Use BABA10 para simular 10% de desconto.</p>'}
      <div class="cart-total"><span>Total dos itens</span><strong>${money(subtotal - discount(subtotal, coupon))}</strong></div>
      <form data-action="checkout" class="checkout">
        <label>Recebimento<select name="mode"><option value="Retirada">Retirada na loja</option><option value="Entrega" ${mode === 'Entrega' ? 'selected' : ''}>Entrega (+${money(fee)})</option></select></label>
        <label class="address" ${mode === 'Entrega' ? '' : 'hidden'}>Endereço fictício<input name="address" maxlength="100" ${mode === 'Entrega' ? 'required' : ''} value="${escape(address)}" placeholder="Ex. Rua do Sol, 120"></label>
        <output class="checkout-total" data-base="${subtotal - discount(subtotal, coupon)}">Total do pedido · ${money(subtotal - discount(subtotal, coupon) + (mode === 'Entrega' ? fee : 0))}</output>
        <p class="form-error" role="alert"></p><button class="primary">Enviar pedido simulado ${icon('arrow')}</button>
      </form>` : `<p class="muted">Adicione um item do cardápio para montar seu pedido.</p><a class="secondary" href="#itens">Ver cardápio</a>`}
  </section>`;
}

function storefront(state) {
  const { orders, cart, category } = state;
  const mine = orders.filter((order) => order.customer);
  const points = sum(mine.filter(({ stage }) => stage === 4).map(({ total }) => Math.floor(total / 100)));
  return `<section class="hero food-hero">
    <div><h1>Sabor árabe<br>da fronteira.</h1><p>Da Tríplice Fronteira para a sua mesa. Monte seu pedido de demonstração e acompanhe o preparo.</p>
    <a href="#itens" class="primary">Explorar cardápio ${icon('arrow')}</a></div>
    <img src="../mcr/food.webp" width="960" height="640" alt="Shawarma de frango tostado com picles e molho de alho">
  </section>
  <div class="columns food-columns">
    <section id="itens" aria-labelledby="menu-title">
      <div class="section-head"><div><h2 id="menu-title">Cardápio</h2><p class="muted">Produtos, preços e foto ilustrativos.</p></div><a class="secondary mobile-cart" href="#sacola">Sacola · ${quantityOf(cart)}</a></div>
      <div class="filters" aria-label="Categoria">${categories.map((name, id) => `<button class="filter" type="button" data-action="category:${id}" aria-pressed="${category === id}">${name}</button>`).join('')}</div>
      <div class="menu-grid">${menu.map(([name, group, cents, description], id) => {
        if (category && categories[category] !== group) return '';
        const canAdd = available(orders, id) > (cart[id] ?? 0);
        return `<article class="menu-item"><div><span class="record-id">${group}</span><h3>${name}</h3><p class="muted">${description}</p></div>
          <div class="row-between"><strong>${money(cents)}</strong>${canAdd
            ? button(`${icon('plus')} Adicionar<span class="sr-only"> ${name}</span>`, 'plus:' + id)
            : '<span class="muted small">Limite de estoque</span>'}</div></article>`;
      }).join('')}</div>
    </section>
    <aside class="stack cart-column">${cartPanel(state)}
      <section class="panel loyalty"><h2>Fidelidade Bàbà</h2><p class="score">${points} pontos</p><p class="muted">Pedidos concluídos rendem 1 ponto a cada R$ 1.</p></section>
    </aside>
    <section class="panel" id="meus-pedidos" tabindex="-1"><h2>Meus pedidos</h2>
      <ul class="order-list">${mine.map((order) => `<li class="follow">
        <div class="row-between"><h3>Pedido ${idLabel(order)}</h3>${status(order)}</div>
        <p class="muted">${itemText(order.items)} · ${modeText(order)} · ${money(order.total)}</p>
        <ol class="timeline" aria-label="Acompanhamento do pedido">${stages.slice(0, order.stage + 1).map((stage, index) => index === 3 && order.mode !== 'Entrega' ? '' : `<li>${stage}</li>`).join('')}</ol>
      </li>`).join('')}</ul>
    </section>
  </div>`;
}

function orderList(title, description, orders, controls, fallback) {
  return `<section class="panel"><div class="section-head"><div><h2>${title}</h2><p class="muted">${description}</p></div></div>
    ${orders.length ? `<ul class="order-list">${orders.map((order) => `<li class="order-row"><div>
      <span class="record-id">${idLabel(order)}</span><h3>${escape(order.name)}</h3><p>${itemText(order.items)}</p>
      <p class="muted">${modeText(order)} · ${money(order.total)}</p>
    </div><div class="order-controls">${status(order)}${controls(order)}</div></li>`).join('')}</ul>` : empty(fallback)}
  </section>`;
}

function counter({ orders }) {
  const received = sum(orders.filter(({ paid }) => paid).map(({ total }) => total));
  const pending = sum(orders.filter(({ paid }) => !paid).map(({ total }) => total));
  return `<div class="page-heading"><div><h1>Atendimento e caixa</h1><p>Abra comandas, acompanhe pedidos e registre pagamentos.</p></div></div>
    <dl class="metrics">${metric('Recebido no caixa', money(received), 'Pagamentos simulados')}${metric('A receber', money(pending), 'Pedidos com pagamento pendente')}${metric('Comandas em curso', orders.filter(({ stage }) => stage < 4).length, 'Inclui app e balcão')}</dl>
    <div class="columns">${orderList('Comandas', 'Pedidos do app e lançamentos do balcão.', orders,
      (order) => `${order.paid ? badge('Pago', 'ready') : button('Registrar pagamento', 'pay:' + order.id)}
      ${order.stage === 2 && order.mode !== 'Entrega' ? button('Concluir retirada', 'finish:' + order.id) : ''}`,
      'Nenhuma comanda aberta.')}
    <section class="panel"><h2>Nova comanda</h2><form data-action="counter">
      <label>Nome fictício<input name="name" maxlength="62" required></label>
      <label for="counter-item">Item<select id="counter-item" name="item" required>${menu.map(([name], id) => available(orders, id) ? option(name, id) : '').join('')}</select></label>
      <label>Quantidade<input type="number" name="quantity" min="1" max="30" value="1" required></label>
      <p class="form-error" role="alert"></p><button class="primary">${icon('plus')} Enviar à cozinha</button>
    </form></section></div>`;
}

function kitchen({ orders }) {
  const filtered = orders.filter((order) => order.stage < 2).reverse();
  return `<div class="page-heading"><div><h1>Painel da cozinha</h1><p>A fila recebe pedidos do cardápio e comandas do balcão.</p></div></div>
    <div class="kitchen-board">
      ${orderList('Entraram na fila', 'Em ordem de chegada.', filtered.filter(({ stage }) => stage === 0), (order) => button('Iniciar preparo', 'start:' + order.id, 'primary'), 'Os novos pedidos aparecem aqui.')}
      ${orderList('Em preparo', 'Pedidos assumidos pela cozinha.', filtered.filter(({ stage }) => stage === 1), (order) => button('Marcar como pronto', 'ready:' + order.id, 'primary'), 'Nenhum pedido em preparo.')}
    </div>`;
}

function delivery({ orders }) {
  const filtered = orders.filter(({ mode, stage }) => mode === 'Entrega' && stage >= 2).reverse();
  return `<div class="page-heading"><div><h1>Controle de entregas</h1><p>Despache os pedidos prontos e confirme a entrega.</p></div></div>
    <div class="stack">
      ${orderList('Aguardando saída', 'Pedidos liberados pela cozinha.', filtered.filter(({ stage }) => stage === 2), (order) => button('Despachar pedido', 'dispatch:' + order.id, 'primary'), 'Nenhum pedido pronto para despacho.')}
      ${orderList('Em rota', 'Entregas que ainda precisam de confirmação.', filtered.filter(({ stage }) => stage === 3), (order) => button('Confirmar entrega', 'deliver:' + order.id, 'primary'), 'Nenhuma entrega em rota.')}
      ${orderList('Entregas concluídas', 'Histórico da simulação.', filtered.filter(({ stage }) => stage === 4), () => '', 'As entregas confirmadas aparecem aqui.')}
    </div>`;
}

function owner({ orders }) {
  const revenue = sum(orders.filter(({ paid }) => paid).map(({ total }) => total));
  const sold = menu.map(([name], id) => ({ name, count: sum(orders.filter(({ stage }) => stage === 4).map(({ items }) => items[id] ?? 0)) }))
    .sort((a, b) => b.count - a.count);
  return `<div class="page-heading"><div><h1>Painel do Hayssam</h1><p>Acompanhe vendas e estoque durante a simulação.</p></div></div>
    <dl class="metrics">${metric('Faturamento recebido', money(revenue), 'Pagamentos no caixa')}${metric('Ticket médio', money(sum(orders.map(({ total }) => total)) / orders.length), 'Média de todos os pedidos')}${metric('Pedidos concluídos', orders.filter(({ stage }) => stage === 4).length, 'App e atendimento')}</dl>
    <div class="columns"><section class="panel"><h2>Produtos mais vendidos</h2><p class="muted">Unidades em pedidos concluídos</p>
      <ul class="bars">${sold.map(({ name, count }) => `<li><span>${name}</span><meter min="0" max="${Math.max(1, sold[0].count)}" value="${count}" aria-label="${name}"></meter><strong>${count}</strong></li>`).join('')}</ul></section>
    <section class="panel"><h2>Estoque disponível</h2><ul class="compact">${menu.map(([name], id) => `<li><span>${name}</span><strong>${available(orders, id)} un.</strong></li>`).join('')}</ul></section></div>`;
}

function addOrder(state, { name, mode, address, items, coupon, customer }) {
  const id = Math.max(...state.orders.map((order) => order.id)) + 1;
  const subtotal = totals(items);
  const total = subtotal - discount(subtotal, coupon) + (mode === 'Entrega' ? fee : 0);
  state.orders.unshift({ id, name, mode, address, items, total, stage: 0, paid: false, customer });
  return id;
}

function act(action, data, state, role) {
  const { orders, cart } = state;
  const [command, rawId] = action.split(':');
  const id = Number(rawId);
  if (role === 'cardapio') {
    if (command === 'category' && categories[id]) {
      state.category = id;
      return { message: `Categoria ${categories[id]}.` };
    }
    if ((command === 'plus' || command === 'minus') && menu[id]) {
      if (command === 'plus' && (cart[id] ?? 0) >= available(orders, id)) return { error: 'O estoque disponível já está na sacola.' };
      plus(cart, id, command === 'plus' ? 1 : -1);
      if (!quantityOf(cart)) state.coupon = false;
      return { message: `Sacola atualizada. ${quantityOf(cart)} item(ns).` };
    }
    if (command === 'coupon') {
      if (data.get('coupon').trim().toUpperCase() !== 'BABA10') return { error: 'Cupom inválido. Use BABA10 nesta simulação.' };
      state.coupon = true;
      return { message: 'Cupom BABA10 aplicado. Você ganhou 10% de desconto nos itens.' };
    }
    if (command === 'remove-coupon') {
      state.coupon = false;
      return { message: 'Cupom removido.' };
    }
    if (command === 'checkout') {
      const mode = data.get('mode');
      const address = mode === 'Entrega' ? data.get('address').trim() : '';
      if (!quantityOf(cart) || !modes.slice(0, 2).includes(mode) || (mode === 'Entrega' && !address)) return { error: 'Confira a sacola e informe um endereço fictício para entrega.' };
      if (Object.entries(cart).some(([item, quantity]) => quantity > available(orders, Number(item)))) return { error: 'O estoque mudou. Diminua a quantidade na sacola para enviar o pedido.' };
      const number = addOrder(state, { name: 'Cliente da demo', mode, address, items: cart, coupon: state.coupon, customer: true });
      state.cart = {};
      state.coupon = false;
      return { message: `Pedido #${number} enviado à cozinha. Acompanhe em Meus pedidos.`, focus: 'meus-pedidos' };
    }
  }
  if (role === 'atendimento' && command === 'counter') {
    const name = data.get('name').trim();
    const item = Number(data.get('item'));
    const quantity = Number(data.get('quantity'));
    if (!name || data.get('item') === null || !menu[item] || !Number.isInteger(quantity) || quantity < 1 || quantity > 30 || quantity > available(orders, item)) return { error: 'Informe um nome e uma quantidade disponível em estoque.' };
    const number = addOrder(state, { name, mode: 'Balcão', address: '', items: { [item]: quantity }, coupon: false, customer: false });
    return { message: `Comanda #${number} enviada à cozinha.` };
  }
  const order = orders.find((entry) => entry.id === id);
  if (!order) return;
  if (command === 'pay' && role === 'atendimento' && !order.paid) {
    order.paid = true;
    return { message: `Pagamento de ${money(order.total)} registrado.` };
  }
  const transitions = {
    start: ['cozinha', 0, 1], ready: ['cozinha', 1, 2],
    dispatch: ['delivery', 2, 3], deliver: ['delivery', 3, 4], finish: ['atendimento', 2, 4]
  };
  const transition = transitions[command];
  if (transition?.[0] === role && transition[1] === order.stage) {
    if ((command === 'finish' && order.mode === 'Entrega') || (role === 'delivery' && order.mode !== 'Entrega')) return;
    order.stage = transition[2];
    return { message: `Pedido ${idLabel(order)} · ${stages[order.stage]}.` };
  }
}

document.querySelector('#app').addEventListener('change', (event) => {
  if (!event.target.matches('.checkout select[name="mode"]')) return;
  const form = event.target.form;
  const delivery = event.target.value === 'Entrega';
  form.querySelector('.address').hidden = !delivery;
  form.elements.address.required = delivery;
  const amount = Number(form.querySelector('output').dataset.base);
  form.querySelector('output').textContent = 'Total do pedido · ' + money(amount + (delivery ? fee : 0));
});

mount({ key: 'lanche-baba', name: 'Lanche do Bàbà', product: 'MCR Food', symbol: 'food', roles, initial,
  view: (role, state) => ({ cardapio: storefront, atendimento: counter, cozinha: kitchen, delivery, gestao: owner })[role](state), act
});
