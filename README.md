# API de compras — Monólito Full Cycle

API HTTP em Express para cadastrar produtos e clientes, processar pedidos e consultar a nota fiscal gerada no checkout. O projeto mantém os módulos do repositório base e usa o Use Case de checkout do template.

## Requisitos

- Node.js 16 ou superior
- npm

## Instalação e execução

```bash
npm install
npm start
```

A API ficará disponível em `http://localhost:3000` (ou na porta definida pela variável `PORT`). Os dados são mantidos em memória durante a execução do processo.

## Endpoints

### `POST /products`

```json
{
  "name": "Curso Full Cycle",
  "description": "Curso de arquitetura de software",
  "purchasePrice": 100,
  "stock": 10
}
```

Retorna `201` e o produto criado, incluindo seu `id`.

### `POST /clients`

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "document": "12345678900",
  "address": {
    "street": "Main Street",
    "number": "10",
    "complement": "Apt 2",
    "city": "London",
    "state": "LN",
    "zipCode": "12345"
  }
}
```

Retorna `201` e o cliente criado, incluindo seu `id`.

### `POST /checkout`

```json
{
  "clientId": "<id do cliente>",
  "products": [{ "productId": "<id do produto>" }]
}
```

Retorna `201` com o pedido processado. A nota fiscal fica disponível pelo ID do pedido.

### `GET /invoice/{id}`

Retorna `200` com a nota fiscal ou `404` quando não existir.

## Testes

```bash
npm run test
```

O comando executa a verificação de tipos TypeScript e a suíte Jest, incluindo os testes E2E com Supertest.
