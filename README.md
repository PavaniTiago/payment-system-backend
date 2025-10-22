# Sistema de Pagamentos - API RESTful

API RESTful para gerenciamento de clientes e cobranças com suporte a múltiplos métodos de pagamento (PIX, Cartão de Crédito e Boleto Bancário).

## 🚀 Tecnologias

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- Helmet (segurança)
- CORS

## 📋 Pré-requisitos

- Node.js (versão 18 ou superior)
- PostgreSQL (versão 14 ou superior)
- npm ou yarn

## 🔧 Instalação

1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd payment-system-backend
```

2. Instale as dependências
```bash
npm install
```

3. Configure as variáveis de ambiente
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/payment_system?schema=public"
PORT=3000
NODE_ENV=development
```

4. Execute as migrações do banco de dados
```bash
npm run prisma:migrate
```

5. Gere o Prisma Client
```bash
npm run prisma:generate
```

## 🎮 Executando a aplicação

### Modo de desenvolvimento
```bash
npm run dev
```

### Build de produção
```bash
npm run build
npm start
```

A API estará disponível em `http://localhost:3000`

## 📚 Documentação da API

### Base URL
```
http://localhost:3000/api/v1
```

### Endpoints

#### Clientes (Customers)

##### Criar cliente
```http
POST /api/v1/customers
Content-Type: application/json

{
  "name": "João Silva",
  "email": "joao@example.com",
  "document": "12345678900",
  "phone": "11999999999"
}
```

**Resposta (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "João Silva",
    "email": "joao@example.com",
    "document": "12345678900",
    "phone": "11999999999",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

##### Listar todos os clientes
```http
GET /api/v1/customers
```

##### Buscar cliente por ID
```http
GET /api/v1/customers/:id
```

##### Atualizar cliente
```http
PUT /api/v1/customers/:id
Content-Type: application/json

{
  "name": "João Silva Santos",
  "phone": "11988888888"
}
```

##### Deletar cliente
```http
DELETE /api/v1/customers/:id
```

#### Cobranças (Charges)

##### Criar cobrança PIX
```http
POST /api/v1/charges
Content-Type: application/json
Idempotency-Key: unique-key-123

{
  "customerId": "customer-uuid",
  "amount": 100.50,
  "currency": "BRL",
  "paymentMethod": "PIX",
  "paymentDetails": {
    "pixKey": "joao@example.com",
    "expiresAt": "2024-12-31T23:59:59.000Z"
  }
}
```

##### Criar cobrança Cartão de Crédito
```http
POST /api/v1/charges
Content-Type: application/json
Idempotency-Key: unique-key-456

{
  "customerId": "customer-uuid",
  "amount": 250.00,
  "currency": "BRL",
  "paymentMethod": "CREDIT_CARD",
  "paymentDetails": {
    "cardNumber": "4111111111111111",
    "cardHolder": "JOAO SILVA",
    "expiryMonth": 12,
    "expiryYear": 2025,
    "cvv": "123",
    "installments": 3
  }
}
```

##### Criar cobrança Boleto
```http
POST /api/v1/charges
Content-Type: application/json
Idempotency-Key: unique-key-789

{
  "customerId": "customer-uuid",
  "amount": 500.00,
  "currency": "BRL",
  "paymentMethod": "BOLETO",
  "paymentDetails": {
    "dueDate": "2024-12-31T23:59:59.000Z"
  }
}
```

**Resposta (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "customerId": "customer-uuid",
    "amount": "100.50",
    "currency": "BRL",
    "paymentMethod": "PIX",
    "status": "PENDING",
    "idempotencyKey": "unique-key-123",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "pixPayment": {
      "id": "uuid",
      "pixKey": "joao@example.com",
      "qrCode": "qr-code-data",
      "expiresAt": "2024-12-31T23:59:59.000Z"
    },
    "customer": { ... }
  }
}
```

##### Listar todas as cobranças
```http
GET /api/v1/charges
```

##### Buscar cobrança por ID
```http
GET /api/v1/charges/:id
```

##### Buscar cobranças de um cliente
```http
GET /api/v1/charges/customer/:customerId
```

##### Atualizar status da cobrança
```http
PATCH /api/v1/charges/:id/status
Content-Type: application/json

{
  "status": "PAID"
}
```

**Status disponíveis:**
- `PENDING`: Aguardando pagamento
- `PAID`: Pago
- `FAILED`: Falhou
- `EXPIRED`: Expirado
- `CANCELLED`: Cancelado

#### Health Check
```http
GET /health
```

### Respostas de Erro

#### Validação (400)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format",
    "details": {}
  }
}
```

#### Não encontrado (404)
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Customer not found"
  }
}
```

#### Conflito (409)
```json
{
  "success": false,
  "error": {
    "code": "CONFLICT",
    "message": "Email already registered"
  }
}
```

## 🔒 Funcionalidades de Segurança

- **Helmet**: Headers de segurança HTTP
- **CORS**: Controle de acesso de origem cruzada
- **Validações**: Validação de dados de entrada
- **Idempotência**: Controle de requisições duplicadas via header `Idempotency-Key`

## 📦 Estrutura do Projeto

```
src/
├── config/          # Configurações (banco de dados)
├── controllers/     # Controladores das rotas
├── services/        # Lógica de negócio
├── repositories/    # Acesso a dados
├── routes/          # Definição de rotas
├── middlewares/     # Middlewares (errors, async)
├── utils/           # Utilitários e validadores
├── types/           # Tipos TypeScript
├── app.ts           # Configuração do Express
└── server.ts        # Entrada da aplicação
```

## 🗄️ Modelagem do Banco de Dados

### Customer
- `id`: UUID (PK)
- `name`: String
- `email`: String (Unique)
- `document`: String (Unique)
- `phone`: String
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Charge
- `id`: UUID (PK)
- `customerId`: UUID (FK)
- `amount`: Decimal
- `currency`: String
- `paymentMethod`: Enum (PIX, CREDIT_CARD, BOLETO)
- `status`: Enum (PENDING, PAID, FAILED, EXPIRED, CANCELLED)
- `idempotencyKey`: String (Unique, Nullable)
- `createdAt`: DateTime
- `updatedAt`: DateTime

### PixPayment
- `id`: UUID (PK)
- `chargeId`: UUID (FK, Unique)
- `pixKey`: String
- `qrCode`: String
- `expiresAt`: DateTime

### CreditCardPayment
- `id`: UUID (PK)
- `chargeId`: UUID (FK, Unique)
- `cardNumber`: String (últimos 4 dígitos)
- `cardHolder`: String
- `expiryMonth`: Integer
- `expiryYear`: Integer
- `cvv`: String
- `installments`: Integer

### BoletoPayment
- `id`: UUID (PK)
- `chargeId`: UUID (FK, Unique)
- `boletoNumber`: String (Unique)
- `barCode`: String
- `dueDate`: DateTime

## 🧪 Scripts Disponíveis

- `npm run dev`: Executa em modo desenvolvimento
- `npm run build`: Compila o TypeScript
- `npm start`: Executa a versão compilada
- `npm run prisma:generate`: Gera o Prisma Client
- `npm run prisma:migrate`: Executa as migrações
- `npm run prisma:studio`: Abre o Prisma Studio

## 📝 Regras de Negócio

### Clientes
- Email e documento únicos
- CPF (11 dígitos) ou CNPJ (14 dígitos)
- Telefone com 10 ou 11 dígitos
- Nome mínimo de 3 caracteres

### Cobranças
- Valor deve ser positivo
- Idempotência via header opcional
- Cada tipo de pagamento tem validações específicas
- Transições de status validadas

### PIX
- PIX Key obrigatória
- Data de expiração futura
- QR Code gerado automaticamente

### Cartão de Crédito
- Validação Luhn para número do cartão
- CVV de 3 ou 4 dígitos
- Data de validade futura
- 1 a 12 parcelas
- Armazena apenas últimos 4 dígitos

### Boleto
- Data de vencimento futura
- Número do boleto gerado automaticamente
- Código de barras gerado automaticamente

## 🔄 Controle de Idempotência

A API suporta idempotência para criação de cobranças através do header `Idempotency-Key`:

```http
POST /api/v1/charges
Idempotency-Key: unique-request-id-123
```

Se uma requisição com a mesma chave for enviada novamente, a cobrança existente será retornada sem criar uma nova.