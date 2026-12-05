# Monólito Full Cycle — API de compras

API REST desenvolvida em TypeScript e Express para demonstrar o fluxo de compra em um sistema monolítico modular. A aplicação permite cadastrar produtos e clientes, processar um pedido e consultar a nota fiscal criada no checkout.

O projeto parte do [repositório base do curso](https://github.com/devfullcycle/fc-monolito) e mantém os módulos de domínio e casos de uso organizados por contexto.

## Fluxo de compra

```mermaid
flowchart LR
  A[Cadastro de produto] --> C[Checkout]
  B[Cadastro de cliente] --> C
  C --> D[Validação de cliente e estoque]
  D --> E[Criação do pedido]
  E --> F[Emissão da nota fiscal]
  F --> G[Consulta da nota fiscal]
```

## Tecnologias

- TypeScript
- Express
- Jest e Supertest para testes E2E
- Use Cases, facades, gateways e entidades dos módulos do monólito

## Pré-requisitos

- Node.js 16 ou superior
- npm

## Instalação e execução

```bash
npm install
npm start
```

Por padrão, a API escuta em `http://localhost:3000`. Para usar outra porta, defina a variável `PORT` antes de iniciar o processo.

> **Armazenamento:** os adaptadores usados pela API guardam clientes, produtos, pedidos e notas fiscais em memória. Os dados são perdidos quando o processo é encerrado.

## Endpoints

Todas as requisições com corpo devem enviar JSON com o cabeçalho `Content-Type: application/json`.

### Cadastrar produto — `POST /products`

```json
{
  "name": "Curso Full Cycle",
  "description": "Curso de arquitetura de software",
  "purchasePrice": 100,
  "stock": 10
}
```

Retorna `201 Created` com o produto criado e seu `id`. Também é possível enviar um `id` opcional no corpo.

### Cadastrar cliente — `POST /clients`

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

Retorna `201 Created` com o cliente e seu `id`. O campo `id` também pode ser informado opcionalmente.

### Processar compra — `POST /checkout`

Use os IDs retornados pelos cadastros de produto e cliente:

```json
{
  "clientId": "<id do cliente>",
  "products": [
    { "productId": "<id do produto>" }
  ]
}
```

O checkout valida a existência do cliente, a disponibilidade do produto e o estoque, cria o pedido e emite a nota fiscal pelo módulo Invoice. Retorna `201 Created` com o ID do pedido, o total, os produtos e `invoiceId`.

### Consultar nota fiscal — `GET /invoice/{id}`

Informe o `invoiceId` retornado pelo checkout. Retorna `200 OK` com os dados da nota (cliente, documento, endereço, itens, total e data de criação) ou `404 Not Found` quando não houver nota com esse ID.

Erros durante o processamento retornam JSON no formato:

```json
{ "error": "Descrição do erro" }
```

## Testes

```bash
npm run test
```

O comando verifica os tipos TypeScript e executa todos os testes Jest, incluindo o fluxo E2E dos quatro endpoints com Supertest.

## Estrutura do código

- `src/api.ts`: configura as rotas HTTP e traduz requisições e respostas.
- `src/server.ts`: inicia o servidor Express.
- `src/application.ts`: compõe os módulos e adaptadores usados pela API.
- `src/modules/`: entidades, gateways, facades e casos de uso organizados por módulo.
- `src/modules/invoice/`: módulo de nota fiscal, com entidades, Value Object de endereço, Use Cases, gateway, repositório em memória, Facade e Factory.
- `src/api.e2e.spec.ts`: testes E2E do fluxo de compra.
