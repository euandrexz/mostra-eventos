import { badge, button, empty, escape, icon, metric, money, mount, option, sum } from './ui.js';

const services = [
  ['Banners', 7900, 'Lona para fachadas, ações promocionais e eventos.'],
  ['Cartões de visita', 6500, 'Cartões com impressão colorida frente e verso.'],
  ['Impressões e xerox', 1500, 'Documentos e materiais gráficos em pequenos lotes.'],
  ['Crachás', 2500, 'Identificação personalizada para o seu time.'],
  ['Camisetas', 4900, 'Estamparia personalizada para eventos e equipes.'],
  ['Fardamentos', 8900, 'Uniformes personalizados para empresas e equipes.']
];
const stages = ['Recebido', 'Aguardando aprovação', 'Em produção', 'Pronto para retirada', 'Entregue'];
const tone = ['neutral', 'waiting', 'active', 'ready', 'ready'];
const initial = {
  orders: [
    { id: 1042, client: 'Marina Costa', service: 0, quantity: 2, stage: 2, paid: false, art: 'Banner 90 × 120 cm, fundo creme e acabamento com ilhós.', log: [0, 1, 2] },
    { id: 1041, client: 'Marina Costa', service: 1, quantity: 1, stage: 1, paid: true, art: 'Cartão 9 × 5 cm, frente dourada e verso preto fosco.', log: [0, 1] },
    { id: 1040, client: 'João Lima', service: 3, quantity: 12, stage: 3, paid: true, art: 'Crachás em PVC com cordão preto.', log: [0, 1, 2, 3] },
    { id: 1039, client: 'Marina Costa', service: 4, quantity: 4, stage: 4, paid: true, art: 'Camisetas pretas com estampa frontal.', log: [0, 1, 2, 3, 4], rating: 5 }
  ],
  expenses: [{ description: 'Lona e acabamento', amount: 4850 }, { description: 'Reposição de insumos', amount: 7200 }]
};
const roles = [['equipe', 'Equipe', 'grid'], ['cliente', 'Cliente', 'user'], ['proprietario', 'Proprietário', 'chart']];
const price = (order) => services[order.service][1] * order.quantity;
const idLabel = (order) => '#' + order.id;
const status = (order) => badge(stages[order.stage], tone[order.stage]);

function orderForm() {
  return `<section class="panel" id="novo-pedido">
    <h2>Novo pedido</h2><p class="muted">Cadastre um pedido fictício para acompanhar no ambiente Cliente.</p>
    <form data-action="create">
      <label>Cliente<input name="client" value="Marina Costa" maxlength="62" required></label>
      <label>Serviço<select name="service">${services.map(([name, cents], index) => option(name + ' · ' + money(cents), index)).join('')}</select></label>
      <label>Quantidade<input name="quantity" type="number" min="1" max="1000" value="1" required></label>
      <p class="form-error" role="alert"></p>
      <button class="primary">${icon('plus')} Cadastrar pedido</button>
    </form>
  </section>`;
}

function queue(orders) {
  const actions = [
    ['Enviar arte', 'send'], null, ['Marcar como pronto', 'ready'], ['Confirmar retirada', 'deliver']
  ];
  return `<section class="panel" aria-labelledby="fila">
    <div class="section-head"><div><h2 id="fila">Fila de produção</h2><p class="muted">Acompanhe a arte, a produção e a retirada.</p></div></div>
    <ul class="order-list">${orders.map((order) => {
      const action = actions[order.stage];
      return `<li class="order-row">
        <div><span class="record-id">${idLabel(order)}</span><h3>${services[order.service][0]}</h3><p class="muted">${escape(order.client)} · ${order.quantity} un.</p></div>
        <div class="order-controls">${status(order)}${action ? button(action[0], action[1] + ':' + order.id) : ''}</div>
      </li>`;
    }).join('')}</ul>
  </section>`;
}

function cash({ orders, expenses }) {
  const payments = orders.filter((order) => order.paid);
  const open = orders.filter((order) => !order.paid);
  return `<section class="panel" id="caixa">
    <h2>Caixa</h2><p class="muted">${money(sum(payments.map(price)))} recebido · ${money(sum(expenses.map(({ amount }) => amount)))} em despesas</p>
    <ul class="order-list">${open.map((order) => `<li class="order-row"><div><strong>${idLabel(order)} · ${money(price(order))}</strong><p class="muted">${escape(order.client)}</p></div>${button('Registrar pagamento', 'pay:' + order.id)}</li>`).join('')}</ul>
    ${open.length ? '' : empty('Todos os pedidos estão pagos.')}
    <details><summary>Registrar despesa</summary><form data-action="expense">
      <label>Descrição<input name="description" maxlength="80" required></label>
      <label>Valor em reais<input name="amount" type="number" min="0.01" max="100000" step="0.01" required></label>
      <p class="form-error" role="alert"></p><button class="primary">Salvar despesa</button>
    </form></details>
  </section>`;
}

function staff(state) {
  const { orders } = state;
  const active = orders.filter((order) => order.stage < 4);
  const clients = [...new Set(orders.map((order) => order.client))];
  return `<section class="hero print-hero">
    <div><h1>Controle da<br>produção gráfica</h1>
    <p>Do cadastro à retirada, cada pedido passa pela arte, pela produção e pelo caixa.</p>
    <a class="primary" href="#novo-pedido">${icon('plus')} Novo pedido</a></div>
    <img src="../mcr/print.webp" width="960" height="640" alt="Cartões pretos e dourados com acabamento em foil">
  </section>
  <dl class="metrics">
    ${metric('Pedidos em aberto', active.length, 'Da entrada à retirada')}
    ${metric('Aguardando aprovação', orders.filter(({ stage }) => stage === 1).length, 'Artes no app do cliente')}
    ${metric('Em produção', orders.filter(({ stage }) => stage === 2).length, 'Pedidos na oficina')}
  </dl>
  <div class="columns"><div class="stack">${queue(orders)}${cash(state)}</div><div class="stack">${orderForm()}
    <section class="panel"><h2>Clientes</h2><ul class="compact">${clients.map((client) => `<li><span>${escape(client)}</span><strong>${orders.filter((order) => order.client === client).length} pedido(s)</strong></li>`).join('')}</ul></section>
  </div></div>`;
}

function customer({ orders, client }) {
  const names = [...new Set(orders.map((order) => order.client))];
  const current = client ?? 'Marina Costa';
  const mine = orders.filter((order) => order.client === current);
  const points = sum(mine.filter(({ stage }) => stage === 4).map((order) => Math.floor(price(order) / 100)));
  return `<div class="page-heading"><div><h1>Seus pedidos</h1><p>Aprove a arte e acompanhe até a retirada.</p></div>
    <form class="inline-form" data-action="customer"><label>Cliente fictício<select name="client">${names.map((name) => `<option ${name === current ? 'selected' : ''}>${escape(name)}</option>`).join('')}</select></label><button class="secondary">Ver pedidos</button></form>
  </div>
  <div class="columns"><section class="panel"><h2>Acompanhamento</h2>
    <ul class="order-list">${mine.map((order) => `<li class="follow">
      <div class="row-between"><div><span class="record-id">${idLabel(order)}</span><h3>${services[order.service][0]}</h3></div>${status(order)}</div>
      <p class="muted">${order.quantity} un. · ${money(price(order))} · ${order.paid ? 'Pago' : 'A pagar'}</p>
      <ol class="timeline" aria-label="Histórico do pedido">${order.log.map((stage) => `<li>${stages[stage]}</li>`).join('')}</ol>
      ${order.stage === 1 ? `<div class="art-preview"><strong>Prova de arte simulada</strong><p>${escape(order.art)}</p>${button('Aprovar arte', 'approve:' + order.id, 'primary')}</div>` : ''}
      ${order.stage === 4 && !order.rating ? `<form class="inline-form" data-action="rating:${order.id}"><label>Avaliação<select name="rating">${[5, 4, 3, 2, 1].map((score) => option(score + ' de 5', score)).join('')}</select></label><button class="secondary">Avaliar pedido</button></form>` : ''}
      ${order.rating ? `<p class="muted">Sua avaliação · ${order.rating}/5</p>` : ''}
    </li>`).join('')}</ul>
  </section><div class="stack">
    <section class="panel"><h2>Notificações</h2><ul class="compact">${mine.slice(0, 4).map((order) => `<li><span>${idLabel(order)}</span><strong>${stages[order.stage]}</strong></li>`).join('')}</ul></section>
    <section class="panel"><h2>Fidelidade</h2><p class="score">${points} pontos</p><p class="muted">Ganhe 1 ponto a cada R$ 1 em pedidos entregues.</p></section>
  </div></div>
  <section class="panel catalog-print"><h2>Catálogo de serviços</h2><ul class="compact service-grid">${services.map(([name, cents, description]) => `<li><div><h3>${name}</h3><p class="muted">${description}</p></div><strong>${money(cents)}</strong></li>`).join('')}</ul></section>`;
}

function owner(state) {
  const { orders, expenses } = state;
  const revenue = sum(orders.filter(({ paid }) => paid).map(price));
  const out = sum(expenses.map(({ amount }) => amount));
  const delivered = orders.filter(({ stage }) => stage === 4).length;
  return `<div class="page-heading"><div><h1>Visão do proprietário</h1><p>Indicadores dos pedidos desta simulação.</p></div></div>
  <dl class="metrics">${metric('Faturamento recebido', money(revenue), 'Pagamentos registrados')}${metric('Despesas', money(out), 'Saídas do caixa')}${metric('Saldo do caixa', money(revenue - out), 'Recebimentos menos despesas')}</dl>
  <div class="columns"><section class="panel"><h2>Produtividade</h2><p class="muted">${delivered} de ${orders.length} pedidos entregues</p><ul class="bars">${stages.map((name, stage) => {
    const count = orders.filter((order) => order.stage === stage).length;
    return `<li><span>${name}</span><meter min="0" max="${orders.length}" value="${count}" aria-label="${name}"></meter><strong>${count}</strong></li>`;
  }).join('')}</ul></section>
  <section class="panel"><h2>Despesas lançadas</h2><ul class="compact">${expenses.map(({ description, amount }) => `<li><span>${escape(description)}</span><strong>${money(amount)}</strong></li>`).join('')}</ul></section></div>`;
}

function act(action, data, state, role) {
  const { orders, expenses } = state;
  if (action === 'create' && role === 'equipe') {
    const client = data.get('client').trim();
    const service = Number(data.get('service'));
    const quantity = Number(data.get('quantity'));
    if (!client || !services[service] || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000) return { error: 'Preencha o cliente, o serviço e uma quantidade de 1 a 1.000.' };
    const id = Math.max(...orders.map((order) => order.id)) + 1;
    orders.unshift({ id, client, service, quantity, stage: 0, paid: false, art: services[service][2] + ' Prova para aprovação do acabamento.', log: [0] });
    state.client = client;
    return { message: `Pedido #${id} cadastrado. Ele já aparece no ambiente Cliente.` };
  }
  if (action === 'customer' && role === 'cliente') {
    state.client = data.get('client');
    return { message: 'Pedidos do cliente selecionado carregados.' };
  }
  if (action === 'expense' && role === 'equipe') {
    const description = data.get('description').trim();
    const amount = Math.round(Number(data.get('amount')) * 100);
    if (!description || !Number.isInteger(amount) || amount < 1 || amount > 10000000) return { error: 'Informe a descrição e um valor válido para a despesa.' };
    expenses.push({ description, amount });
    return { message: 'Despesa registrada no caixa.' };
  }
  const [command, id] = action.split(':');
  const order = orders.find((item) => item.id === Number(id));
  if (!order) return;
  if (command === 'pay' && role === 'equipe' && !order.paid) {
    order.paid = true;
    return { message: `Pagamento do pedido ${idLabel(order)} registrado.` };
  }
  if (command === 'rating' && role === 'cliente' && order.stage === 4 && !order.rating) {
    const rating = Number(data.get('rating'));
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'Escolha uma nota de 1 a 5.' };
    order.rating = rating;
    return { message: 'Avaliação registrada.' };
  }
  const transitions = {
    send: ['equipe', 0], approve: ['cliente', 1], ready: ['equipe', 2], deliver: ['equipe', 3]
  };
  const transition = transitions[command];
  if (transition?.[0] === role && transition[1] === order.stage) {
    order.stage += 1;
    order.log.push(order.stage);
    return { message: `Pedido ${idLabel(order)} · ${stages[order.stage]}.` };
  }
}

mount({ key: 'rei-davi', name: 'Rei Davi Gráfica', product: 'MCR Print', symbol: 'crown', roles, initial,
  view: (role, state) => ({ equipe: staff, cliente: customer, proprietario: owner })[role](state), act
});
