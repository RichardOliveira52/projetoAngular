const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerJSDoc = require('swagger-jsdoc');

const app = express();
app.use(express.json());

// Swagger (swagger-jsdoc v6+ usa "definition")
const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Teste',
      version: '1.0.0',
      description: 'API mínima com Swagger',
    },
    servers: [{ url: 'http://localhost:3000' }],
  },
  apis: ['./index.js'], // caminho do arquivo com os comentários @swagger
});

// UI e JSON do OpenAPI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));

// Health-check
app.get('/health', (_req, res) => res.send('ok'));
// --- Dados em memória (exemplo simples) ---
let produtos = [
  { id: 1, descricao: 'Turbina', preco: 199.9 },
  { id: 2, descricao: 'Carter', preco: 59.9 },
];

/**
 * @swagger
 * tags:
 *   - name: Produtos
 *     description: CRUD de Produtos
 *
 * components:
 *   schemas:
 *     Produto:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         descricao: { type: string, example: "Teclado Mecânico" }
 *         preco: { type: number, example: 199.9 }
 *     ProdutoInput:
 *       type: object
 *       required: [descricao, preco]
 *       properties:
 *         descricao: { type: string, example: "Headset Gamer" }
 *         preco: { type: number, example: 299.9 }
 */

/**
 * @swagger
 * /produtos:
 *   get:
 *     summary: Lista produtos
 *     tags: [Produtos]
 *     operationId: listProdutos
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Produto' }
 */
app.get('/produtos', (_req, res) => res.json(produtos));

/**
 * @swagger
 * /produtos/{id}:
 *   get:
 *     summary: Obtém um produto pelo id
 *     tags: [Produtos]
 *     operationId: getProdutoById
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Produto' }
 *       404:
 *         description: Não encontrado
 */
app.get('/produtos/:id', (req, res) => {
  const p = produtos.find(x => x.id === Number(req.params.id));
  if (!p) return res.status(404).send();
  res.json(p);
});

/**
 * @swagger
 * /produtos:
 *   post:
 *     summary: Cria produto
 *     tags: [Produtos]
 *     operationId: createProduto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ProdutoInput' }
 *     responses:
 *       201:
 *         description: Criado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Produto' }
 */
app.post('/produtos', (req, res) => {
  const { descricao, preco } = req.body;
  const novo = { id: Date.now(), descricao, preco };
  produtos.push(novo);
  res.status(201).json(novo);
});

/**
 * @swagger
 * /produtos/{id}:
 *   put:
 *     summary: Atualiza produto
 *     tags: [Produtos]
 *     operationId: updateProduto
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ProdutoInput' }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Produto' }
 *       404:
 *         description: Não encontrado
 */
app.put('/produtos/:id', (req, res) => {
  const id = Number(req.params.id);
  const i = produtos.findIndex(x => x.id === id);
  if (i < 0) return res.status(404).send();
  produtos[i] = { id, ...req.body };
  res.json(produtos[i]);
});

/**
 * @swagger
 * /produtos/{id}:
 *   delete:
 *     summary: Remove produto
 *     tags: [Produtos]
 *     operationId: deleteProduto
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204:
 *         description: Removido
 *       404:
 *         description: Não encontrado
 */
app.delete('/produtos/:id', (req, res) => {
  const id = Number(req.params.id);
  const before = produtos.length;
  produtos = produtos.filter(x => x.id !== id);
  if (produtos.length === before) return res.status(404).send();
  res.status(204).send();
});

/**
 * @swagger
 * /hello:
 *   get:
 *     summary: Teste simples
 *     responses:
 *       200:
 *         description: OK
 */
app.get('/hello', (_req, res) => res.json({ msg: 'hello' })); // 👈 rota correta

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`API em http://localhost:${PORT}`);
  console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
  console.log(`OpenAPI JSON: http://localhost:${PORT}/api-docs.json`);
});

