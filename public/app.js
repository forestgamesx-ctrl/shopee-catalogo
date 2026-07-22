const API_URL = '';
let ofertas = {};
let categorias = {};
let afiliadoId = '';
let categoriaAtual = 'todos';
const grid = document.getElementById('ofertas-grid');
const categoriasNav = document.getElementById('categorias-container');
const loadingBar = document.getElementById('loading-bar');
const loadingState = document.getElementById('loading-state');

function formatarMoeda(v) { return v.toFixed(2).replace('.', ','); }
function formatarVendidos(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return Math.round(n / 1e3) + 'mil';
  return n.toString();
}

async function carregarDados() {
  loadingBar.classList.add('active');
  loadingState.classList.remove('hidden');
  try {
    const res = await fetch(API_URL + '/api/ofertas');
    const data = await res.json();
    ofertas = data.ofertas;
    categorias = data.categorias;
    afiliadoId = data.afiliadoId;
    renderizarCategorias();
    renderizarProdutos();
  } catch (e) {
    grid.innerHTML = '<div style="text-align:center;padding:40px;grid-column:1/-1;color:#999">Erro ao carregar produtos. Tente novamente.</div>';
  }
  loadingBar.classList.remove('active');
  loadingState.classList.add('hidden');
}

function renderizarCategorias() {
  let html = '<button class="cat-btn active" data-categoria="todos">🔥 Ofertas</button>';
  for (const [key, cat] of Object.entries(categorias)) {
    if (ofertas[key] && ofertas[key].some(p => p.ativa !== false)) {
      html += '<button class="cat-btn" data-categoria="' + key + '">' + cat.emoji + ' ' + cat.nome + '</button>';
    }
  }
  categoriasNav.innerHTML = html;
  categoriasNav.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;
    categoriasNav.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    categoriaAtual = btn.dataset.categoria;
    renderizarProdutos();
  });
}

function renderizarProdutos() {
  let todos = [];
  if (categoriaAtual === 'todos') {
    for (const [cat, produtos] of Object.entries(ofertas)) {
      const ci = categorias[cat] || {};
      for (const p of produtos) {
        if (p.ativa !== false) todos.push({...p, categoria: cat, ci});
      }
    }
    todos.sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0));
  } else {
    const ci = categorias[categoriaAtual] || {};
    for (const p of (ofertas[categoriaAtual] || [])) {
      if (p.ativa !== false) todos.push({...p, categoria: categoriaAtual, ci});
    }
  }
  if (!todos.length) {
    grid.innerHTML = '<div style="text-align:center;padding:40px;grid-column:1/-1;color:#999">📦 Nenhum produto encontrado</div>';
    return;
  }
  const frag = document.createDocumentFragment();
  for (const p of todos) {
    const desc = p.precoOriginal ? Math.round((1 - p.precoOferta / p.precoOriginal) * 100) : (p.desconto || 0);
    const cor = p.ci?.cor || '#ee4d2d';
    const div = document.createElement('div');
    div.className = 'produto-card';
    div.innerHTML =
      '<span class="produto-badge" style="background:' + cor + '">' + (p.ci?.emoji || '📦') + ' ' + (p.ci?.nome || p.categoria) + '</span>' +
      '<div class="produto-timer">⚡ ' + (p.comissao || '') + ' comissão</div>' +
      '<div class="produto-imagem">' +
        (p.imagem
          ? '<img src="' + p.imagem + '" alt="' + p.nome + '" loading="lazy" decoding="async" onerror="this.style.display=\'none\';this.parentElement.innerHTML=\'<span class=emoji-fallback>' + (p.emoji || '📦') + '</span>\'">'
          : '<span class="emoji-fallback">' + (p.emoji || '📦') + '</span>') +
      '</div>' +
      '<div class="produto-info">' +
        '<h3 class="produto-nome">' + p.nome + '</h3>' +
        '<div class="produto-precos">' +
          '<span class="preco-original">R$ ' + formatarMoeda(p.precoOriginal || 0) + '</span>' +
          '<span class="preco-oferta">R$ ' + formatarMoeda(p.precoOferta || 0) + '</span>' +
        '</div>' +
        '<div class="produto-vendidos">🔥 <strong>' + formatarVendidos(p.vendidos || 0) + '</strong> vendidos | <strong>' + (desc || p.desconto || 0) + '% OFF</strong></div>' +
        (p.loja ? '<div class="produto-loja">🏪 ' + p.loja + '</div>' : '') +
        '<a href="' + (p.linkAfiliado || '#') + '" target="_blank" rel="noopener" class="btn-comprar-produto">COMPRAR COM DESCONTO</a>' +
      '</div>';
    frag.appendChild(div);
  }
  grid.innerHTML = '';
  grid.appendChild(frag);
}

document.addEventListener('DOMContentLoaded', carregarDados);
