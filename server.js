const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
const AFILIADO_ID = process.env.AFILIADO_ID || '18365310336';
const DATA_FILE = path.join(__dirname, 'data', 'ofertas.json');
const HISTORICO_FILE = path.join(__dirname, 'data', 'historico.json');

// ============================================
// 30 CATEGORIAS COM LINKS DE AFILIADO
// ============================================

const CATEGORIAS = {
  beleza: { nome: 'Beleza', emoji: '💄', cor: '#e84393' },
  saude: { nome: 'Saúde', emoji: '🏥', cor: '#00b894' },
  eletronicos: { nome: 'Eletrônicos', emoji: '📱', cor: '#74b9ff' },
  audio: { nome: 'Áudio', emoji: '🎧', cor: '#a29bfe' },
  moda_feminina: { nome: 'Moda Feminina', emoji: '👗', cor: '#fd79a8' },
  esporte: { nome: 'Esportes', emoji: '🏋️', cor: '#0984e3' },
  casa: { nome: 'Casa & Decoração', emoji: '🏠', cor: '#00b894' },
  eletrodomesticos: { nome: 'Eletrodomésticos', emoji: '🍳', cor: '#e17055' },
  automotivo: { nome: 'Automotivo', emoji: '🚗', cor: '#2d3436' },
  sapatos_masculinos: { nome: 'Sapatos', emoji: '👞', cor: '#00cec9' },
  relogios: { nome: 'Relógios', emoji: '⌚', cor: '#fdcb6e' },
  computadores: { nome: 'Computadores', emoji: '💻', cor: '#0984e3' },
  gaming: { nome: 'Games', emoji: '🎮', cor: '#6c5ce7' },
  cameras: { nome: 'Câmeras', emoji: '📷', cor: '#00b894' },
  mae_e_bebe: { nome: 'Mamãe & Bebê', emoji: '👶', cor: '#ff7675' },
  moda_infantil: { nome: 'Moda Infantil', emoji: '🧒', cor: '#fd79a8' },
  pets: { nome: 'Pets', emoji: '🐾', cor: '#fab1a0' },
  alimentacao: { nome: 'Alimentação', emoji: '🍔', cor: '#e17055' },
  viagem: { nome: 'Viagem', emoji: '✈️', cor: '#0984e3' },
  papelaria: { nome: 'Papelaria', emoji: '📚', cor: '#fdcb6e' },
  brinquedos: { nome: 'Brinquedos', emoji: '🧸', cor: '#e84393' },
  livros: { nome: 'Livros', emoji: '📖', cor: '#00b894' },
  ingressos: { nome: 'Ingressos', emoji: '🎫', cor: '#6c5ce7' },
  diverses: { nome: 'Diversos', emoji: '🎁', cor: '#636e72' }
};

// ============================================
// CARREGAR/SALVAR DADOS
// ============================================

function carregarDados(arquivo, padrao) {
  try {
    if (fs.existsSync(arquivo)) {
      return JSON.parse(fs.readFileSync(arquivo, 'utf8'));
    }
  } catch (e) {
    console.log(`Carregando padrão para ${arquivo}...`);
  }
  return padrao;
}

function salvarDados(arquivo, dados) {
  const dir = path.dirname(arquivo);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(arquivo, JSON.stringify(dados, null, 2));
}

let ofertasAtuais = carregarDados(DATA_FILE, {});
let historico = carregarDados(HISTORICO_FILE, { removidos: [], adicionados: [] });

// ============================================
// ROTAS DA API
// ============================================

// Config
app.get('/api/config', (req, res) => {
  res.json({ afiliadoId: AFILIADO_ID, categorias: CATEGORIAS });
});

// Todas as ofertas
app.get('/api/ofertas', (req, res) => {
  res.json({
    ofertas: ofertasAtuais,
    categorias: CATEGORIAS,
    afiliadoId: AFILIADO_ID,
    totalProdutos: Object.values(ofertasAtuais).reduce((acc, cat) => acc + cat.length, 0),
    ultimaAtualizacao: new Date().toISOString()
  });
});

// Ofertas por categoria
app.get('/api/ofertas/:categoria', (req, res) => {
  const { categoria } = req.params;
  if (ofertasAtuais[categoria]) {
    const produtosAtivos = ofertasAtuais[categoria].filter(p => p.ativa !== false);
    res.json({
      categoria: CATEGORIAS[categoria],
      produtos: produtosAtivos,
      total: produtosAtivos.length
    });
  } else {
    res.status(404).json({ erro: 'Categoria não encontrada' });
  }
});

// Adicionar produto
app.post('/api/ofertas', (req, res) => {
  const { categoria, produto } = req.body;
  if (!ofertasAtuais[categoria]) ofertasAtuais[categoria] = [];
  
  const novoProduto = {
    id: `${categoria}_${Date.now()}`,
    ...produto,
    ativa: true,
    criadoEm: new Date().toISOString()
  };
  
  ofertasAtuais[categoria].push(novoProduto);
  salvarDados(DATA_FILE, ofertasAtuais);
  
  historico.adicionados.push({ ...novoProduto, dataAdicionado: new Date().toISOString() });
  salvarDados(HISTORICO_FILE, historico);
  
  res.json({ sucesso: true, produto: novoProduto });
});

// Atualizar produto
app.put('/api/ofertas/:categoria/:produtoId', (req, res) => {
  const { categoria, produtoId } = req.params;
  if (ofertasAtuais[categoria]) {
    const index = ofertasAtuais[categoria].findIndex(p => p.id === produtoId);
    if (index !== -1) {
      ofertasAtuais[categoria][index] = {
        ...ofertasAtuais[categoria][index],
        ...req.body.produto,
        atualizadoEm: new Date().toISOString()
      };
      salvarDados(DATA_FILE, ofertasAtuais);
      res.json({ sucesso: true, produto: ofertasAtuais[categoria][index] });
    } else {
      res.status(404).json({ erro: 'Produto não encontrado' });
    }
  } else {
    res.status(404).json({ erro: 'Categoria não encontrada' });
  }
});

// Remover produto (soft delete - marca como inativo)
app.delete('/api/ofertas/:categoria/:produtoId', (req, res) => {
  const { categoria, produtoId } = req.params;
  if (ofertasAtuais[categoria]) {
    const index = ofertasAtuais[categoria].findIndex(p => p.id === produtoId);
    if (index !== -1) {
      const produtoRemovido = ofertasAtuais[categoria].splice(index, 1)[0];
      salvarDados(DATA_FILE, ofertasAtuais);
      
      historico.removidos.push({ ...produtoRemovido, dataRemovido: new Date().toISOString() });
      salvarDados(HISTORICO_FILE, historico);
      
      res.json({ sucesso: true, mensagem: 'Produto removido' });
    } else {
      res.status(404).json({ erro: 'Produto não encontrado' });
    }
  } else {
    res.status(404).json({ erro: 'Categoria não encontrada' });
  }
});

// Toggle produto ativo/inativo
app.patch('/api/ofertas/:categoria/:produtoId/toggle', (req, res) => {
  const { categoria, produtoId } = req.params;
  if (ofertasAtuais[categoria]) {
    const produto = ofertasAtuais[categoria].find(p => p.id === produtoId);
    if (produto) {
      produto.ativa = produto.ativa === false ? true : false;
      salvarDados(DATA_FILE, ofertasAtuais);
      res.json({ sucesso: true, produto });
    } else {
      res.status(404).json({ erro: 'Produto não encontrado' });
    }
  } else {
    res.status(404).json({ erro: 'Categoria não encontrada' });
  }
});

// Importar produtos em lote
app.post('/api/ofertas/importar', (req, res) => {
  const { ofertas } = req.body;
  if (ofertas) {
    const antigos = { ...ofertasAtuais };
    ofertasAtuais = ofertas;
    salvarDados(DATA_FILE, ofertasAtuais);
    
    const totalNovos = Object.values(ofertas).reduce((acc, cat) => acc + cat.length, 0);
    res.json({ sucesso: true, mensagem: `${totalNovos} produtos importados!` });
  } else {
    res.status(400).json({ erro: 'Dados inválidos' });
  }
});

// Histórico de alterações
app.get('/api/historico', (req, res) => {
  res.json(historico);
});

// Estatísticas
app.get('/api/stats', (req, res) => {
  let totalProdutos = 0;
  let totalCategorias = 0;
  let produtosAtivos = 0;
  
  for (const [cat, produtos] of Object.entries(ofertasAtuais)) {
    totalCategorias++;
    totalProdutos += produtos.length;
    produtosAtivos += produtos.filter(p => p.ativa !== false).length;
  }
  
  res.json({
    totalCategorias,
    totalProdutos,
    produtosAtivos,
    produtosInativos: totalProdutos - produtosAtivos,
    totalRemovidos: historico.removidos.length,
    totalAdicionados: historico.adicionados.length
  });
});

// Compra
app.post('/api/comprar', (req, res) => {
  const { nome, email, telefone, categoria, linkAfiliado } = req.body;
  console.log(`Compra: ${nome} (${email}) - ${categoria}`);
  res.json({ sucesso: true, linkAfiliado: linkAfiliado || 'https://s.shopee.com.br/5Ar5lNtJcg' });
});

// Admin
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// ============================================
// INICIAR SERVIDOR
// ============================================

app.listen(PORT, '0.0.0.0', () => {
  const total = Object.values(ofertasAtuais).reduce((acc, cat) => acc + cat.length, 0);
  const os = require('os');
  const interfaces = os.networkInterfaces();
  let ipLocal = 'localhost';
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ipLocal = iface.address;
        break;
      }
    }
  }
  console.log('');
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   CATÁLOGO SHOPEE - AFILIADO                ║');
  console.log('╠══════════════════════════════════════════════╣');
  console.log(`║  🌐 Site:   http://localhost:${PORT}             ║`);
  console.log(`║  🌐 Rede:   http://${ipLocal}:${PORT}     ║`);
  console.log(`║  🔧 Admin:  http://localhost:${PORT}/admin       ║`);
  console.log(`║  🔗 ID:     ${AFILIADO_ID}          ║`);
  console.log(`║  📦 Produtos: ${total}                           ║`);
  console.log(`║  📂 Categorias: ${Object.keys(CATEGORIAS).length}                        ║`);
  console.log('╚══════════════════════════════════════════════╝');
  console.log('');
});