const API_URL = '';
let ofertas = {};
let categorias = {};
let afiliadoId = '';
let categoriaAtual = 'todos';

// ============================================
// CARREGAR DADOS DA API
// ============================================

async function carregarDados() {
  try {
    const res = await fetch(`${API_URL}/api/ofertas`);
    const data = await res.json();
    ofertas = data.ofertas;
    categorias = data.categorias;
    afiliadoId = data.afiliadoId;
    renderizarProdutos();
    renderizarCategorias();
  } catch (error) {
    console.error('Erro ao carregar dados:', error);
  }
}

// ============================================
// FORMATAÇÃO
// ============================================

function formatarMoeda(valor) {
  return valor.toFixed(2).replace('.', ',');
}

function formatarVendidos(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(0) + 'mil';
  return num.toString();
}

function calcularDesconto(original, oferta) {
  return Math.round((1 - oferta / original) * 100);
}

// ============================================
// RENDERIZAR CATEGORIAS
// ============================================

function renderizarCategorias() {
  const container = document.getElementById('categorias-container');
  let html = `
    <button class="cat-btn active" data-categoria="todos">
      <span class="cat-icon">🔥</span> Ofertas
    </button>
  `;
  
  for (const [key, cat] of Object.entries(categorias)) {
    if (ofertas[key] && ofertas[key].filter(p => p.ativa !== false).length > 0) {
      html += `
        <button class="cat-btn" data-categoria="${key}">
          <span class="cat-icon">${cat.emoji}</span> ${cat.nome}
        </button>
      `;
    }
  }
  
  container.innerHTML = html;
  
  container.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      categoriaAtual = btn.dataset.categoria;
      renderizarProdutos();
    });
  });
}

// ============================================
// RENDERIZAR PRODUTOS
// ============================================

function renderizarProdutos() {
  const grid = document.getElementById('ofertas-grid');
  let todosProdutos = [];
  
  if (categoriaAtual === 'todos') {
    for (const [cat, produtos] of Object.entries(ofertas)) {
      const catInfo = categorias[cat] || {};
      produtos.filter(p => p.ativa !== false).forEach(p => {
        todosProdutos.push({ ...p, categoria: cat, categoriaInfo: catInfo });
      });
    }
    todosProdutos.sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0));
  } else {
    const catInfo = categorias[categoriaAtual] || {};
    (ofertas[categoriaAtual] || []).filter(p => p.ativa !== false).forEach(p => {
      todosProdutos.push({ ...p, categoria: categoriaAtual, categoriaInfo: catInfo });
    });
  }
  
  if (todosProdutos.length === 0) {
    grid.innerHTML = '<div class="loading"><p>📦 Nenhum produto encontrado nesta categoria</p></div>';
    return;
  }
  
  grid.innerHTML = todosProdutos.map(p => {
    const desconto = p.precoOriginal ? calcularDesconto(p.precoOriginal, p.precoOferta) : (p.desconto || 0);
    const catCor = p.categoriaInfo?.cor || '#ee4d2d';
    
    return `
      <div class="produto-card">
        <span class="produto-badge" style="background:${catCor}">
          ${p.categoriaInfo?.emoji || '📦'} ${p.categoriaInfo?.nome || p.categoria}
        </span>
        <div class="produto-timer">⚡ ${p.comissao || ''} comissão</div>
        <div class="produto-imagem">
          ${p.imagem ? `<img src="${p.imagem}" alt="${p.nome}" loading="lazy" onerror="this.style.display='none';this.parentElement.innerHTML='<span class=emoji-fallback>${p.emoji || '📦'}</span>'">` : `<span class="emoji-fallback">${p.emoji || '📦'}</span>`}
        </div>
        <div class="produto-info">
          <h3 class="produto-nome">${p.nome}</h3>
          <div class="produto-precos">
            <span class="preco-original">R$ ${formatarMoeda(p.precoOriginal || 0)}</span>
            <span class="preco-oferta">R$ ${formatarMoeda(p.precoOferta || 0)}</span>
          </div>
          <div class="produto-vendidos">
            🔥 <strong>${formatarVendidos(p.vendidos || 0)}</strong> vendidos | <strong>${desconto || p.desconto || 0}% OFF</strong>
          </div>
          ${p.loja ? `<div class="produto-loja">🏪 ${p.loja}</div>` : ''}
          <a href="${p.linkAfiliado || '#'}" target="_blank" class="btn-comprar-produto" style="text-decoration:none;text-align:center;">
            COMPRAR COM DESCONTO
          </a>
        </div>
      </div>
    `;
  }).join('');
}

// ============================================
// MODAL DE COMPRA (agora redireciona direto)
// ============================================

function abrirModal(produtoId) {
  // Redireciona direto para o link de afiliado
  for (const produtos of Object.values(ofertas)) {
    const p = produtos.find(x => x.id === produtoId);
    if (p && p.linkAfiliado) {
      window.open(p.linkAfiliado, '_blank');
      return;
    }
  }
}

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', carregarDados);