# 🔥 Catálogo de Ofertas Shopee - Programa de Afiliados

Sistema completo de catálogo de ofertas relâmpago da Shopee com links de afiliado para gerar comissão nas vendas.

## 📋 Funcionalidades

- ✅ Catálogo de produtos organizados por categorias (Beleza, Esporte, Casa)
- ✅ Ofertas relâmpago com contagem regressiva
- ✅ Links de afiliado para cada produto
- ✅ Sistema de cadastro antes de redirecionar para Shopee
- ✅ Atualização automática das ofertas
- ✅ Design responsivo e moderno

## 🚀 Como Configurar

### 1. Cadastro no Programa de Afiliados

Acesse: https://affiliate.shopee.com.br

Cadastre-se com seus dados:
- **Email:** carleandroofc@gmail.com
- **CPF:** 605.438.633-60
- **Telefone:** 85992067232

### 2. Configurar o ID de Afiliado

Após aprovação, você receberá um ID de afiliado. Atualize o arquivo `.env`:

```bash
AFILIADO_ID=seu_id_aqui
```

### 3. Configurar IDs dos Produtos

Para cada produto, você precisa:
1. Encontrar o ID do loja e do produto na Shopee
2. Atualizar no arquivo `public/app.js`:

```javascript
{
  id: 'b1',
  nome: 'Kit Maquiagem Profissional',
  // ...
  idLoja: '123456',      // ID da loja
  idProduto: '789012',   // ID do produto
}
```

**Como encontrar os IDs:**
- Acesse o produto na Shopee
- Na URL: `https://shopee.com.br/product/{ID_LOJA}/{ID_PRODUTO}`
- Copie os números

### 4. Iniciar o Servidor

```bash
cd shopee-catalogos
npm install
npm start
```

Acesse: http://localhost:3000

## 📁 Estrutura do Projeto

```
shopee-catalogos/
├── public/
│   ├── index.html      # Página principal
│   ├── styles.css      # Estilos
│   └── app.js          # Lógica do frontend
├── server.js           # Servidor backend
├── .env                # Configurações
└── package.json        # Dependências
```

## 🔗 Formato dos Links de Afiliado

```
https://shopee.com.br/product/{ID_LOJA}/{ID_PRODUTO}?af_id={SEU_ID_AFILIADO}
```

## 💰 Como Ganhar Comissão

1. Visitante acessa seu catálogo
2. Clica em "COMPRAR AGORA"
3. Preenche cadastro (nome, email, tel)
4. É redirecionado para Shopee via **seu link de afiliado**
5. Você recebe comissão se ele comprar!

## 🔄 Atualização Automática

O sistema atualiza as ofertas a cada 5 minutos automaticamente.

## 📝 Personalização

### Adicionar Novos Produtos

Edite `public/app.js` e adicione na categoria desejada:

```javascript
{
  id: 'n1',
  nome: 'Nome do Produto',
  precoOriginal: 99.90,
  precoOferta: 29.90,
  desconto: 70,
  emoji: '📦',
  idLoja: '123456',
  idProduto: '789012',
  tempoRestante: 3600,
  vendidos: 100,
  categoria: 'beleza' // ou 'esporte' ou 'casa'
}
```

### Mudar Cores

Edite as variáveis CSS em `public/styles.css`:

```css
:root {
  --shopee-orange: #ee4d2d;  /* Cor principal */
}
```

## ⚠️ Importante

- Este site **não é oficial** da Shopee
- Produtos sujeitos a disponibilidade
- Mantenha seus links de afiliado atualizados
- Respeite os termos de uso do programa de afiliados

## 🆘 Suporte

Dúvidas? Consulte a documentação do Programa de Afiliados Shopee:
https://affiliate.shopee.com.br