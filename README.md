# 💊 Sistema de Estoque de Produtos Farmacêuticos — Teste Técnico Day Pharma

## 🌐 Aplicação Publicada Online (Demonstração)

- **Sistema Web (Frontend - Vercel):** https://desafio-daypharma.vercel.app
- **API REST (Backend - Render):** https://desafio-daypharma.onrender.com/api
- **Documentação Interativa (Swagger UI):** https://desafio-daypharma.onrender.com/swagger-ui.html
- ### Credenciais para Teste Online

| Perfil | E-mail | Senha |
| :--- | :--- | :--- |
| **Administrador** | `admin@daypharma.com` | `admin123` |
| **Operador** | `operador@daypharma.com` | `operador123` |

*(Também é possível criar uma conta de operador na hora pela aba **"Criar Conta"** na tela de login).*

> **Nota sobre o ambiente gratuito:** O back-end está hospedado no plano gratuito do Render, que entra em modo de suspensão após 15 minutos de inatividade. Caso seja o primeiro acesso após um período ocioso, a primeira requisição pode levar cerca de **40 a 60 segundos** para reativar o servidor.


Aplicação Full-Stack desenvolvida para gerenciamento de estoque farmacêutico com controle rigoroso de **lotes por local de armazenamento**, **alertas automáticos de vencimento e estoque mínimo**, **rastreabilidade de movimentações (entradas e saídas)** e **autenticação com controle de permissões (RBAC)**.

---

## 📋 Funcionalidades Implementadas

- **Catálogo de Produtos e Lotes por Local:** Organização hierárquica de medicamentos com múltiplos lotes distribuídos entre ambientes (`CENTRAL`, `FRACIONADOS`, `CONTROLADOS` e `VOLUMOSOS`).
- **Indicadores em Tempo Real (Dashboard):** Cards consolidados exibindo total de produtos cadastrados, itens abaixo do estoque mínimo, lotes próximos do vencimento (janela de 60 dias) e lotes vencidos.
- **Busca e Filtros Combinados:** Pesquisa instantânea por nome do medicamento, código (`MED-XXX`) ou número de lote, combinada com filtro por local de armazenamento e pílulas de alerta rápido.
- **Alertas Inteligentes de Validade e Saldo:**
  - Contagem regressiva dinâmica em dias (`Vence em X dias`) para lotes com validade inferior a 60 dias.
  - Identificação automática de lotes vencidos (`Vencido`) e produtos abaixo do estoque mínimo (`Abaixo do Mínimo` / `Sem Estoque`).
- **Movimentação de Estoque Segura:** Registro de **Entradas** e **Saídas** diretamente por lote com atualização transacional de saldo, validações numéricas inteiras estritas e **bloqueio de saldo negativo**.
- **Histórico Auditável com Filtros:** Consulta cronológica completa das movimentações com filtro por período (`De` / `Até`), busca por texto e filtro por tipo (`Entrada` / `Saída`).
- **Autenticação JWT e Controle de Permissões (RBAC):**
  - Login seguro com token **JWT Stateless** e senhas criptografadas com **BCrypt**.
  - **Perfil `ADMIN`:** Acesso irrestrito (cadastro de novos produtos, adição de novos lotes, consultas e movimentações).
  - **Perfil `OPERADOR`:** Acesso operacional (consulta de estoque, indicadores, histórico e movimentações de entrada/saída, com bloqueio visual e na API para criação de produtos/lotes).
  - Auto-cadastro de novos operadores na tela de login (`POST /api/auth/registrar`).
- **Interface Responsiva e Acessível:** Layout adaptável para desktop e dispositivos móveis (tabela completa em telas maiores e cards empilhados no mobile), com atributos ARIA (`aria-modal`, `aria-label`, `aria-expanded`) e fechamento de modais via tecla `Esc`.

---

## 🏗️ Arquitetura e Decisões Técnicas

### Backend (`/backend`)
- **Tecnologias:** Java 17, Spring Boot 4.2.0, Spring Data JPA, Spring Security, Bean Validation, MySQL 8.0 e SpringDoc OpenAPI (Swagger UI).
- **Arquitetura em Camadas:** Separação clara de responsabilidades entre `domain` (entidades e regras de domínio), `repository` (persistência JPA), `service` (regras de negócio transacionais), `controller` (endpoints REST), `dto` (records de entrada/saída), `security` (filtros e geração de JWT) e `exception` (tratamento global padronizado de erros HTTP).
- **Carga Inicial Idempotente (`DataSeeder`):** Popula automaticamente o banco de dados na primeira execução a partir dos arquivos JSON iniciais e configura os usuários padrão via variáveis de ambiente sem expor senhas fixas no código-fonte.
- **Testes Automatizados:** Testes unitários cobrindo regras críticas de negócio (entradas, saídas, bloqueio de saldo negativo, cálculo de vencimento e dashboard) com **JUnit 5** e **Mockito**.

### Frontend (`/frontend`)
- **Tecnologias:** Next.js (App Router), React, JavaScript e Tailwind CSS.
- **Componentização:** Componentes reutilizáveis (`Navbar`, `ListaProdutos`, `BadgeStatus`, `Modal`, `FormularioProduto`, `FormularioLote`, `FormularioMovimentacao`) com camada centralizada de comunicação HTTP (`api.js`) que injeta automaticamente o header `Authorization: Bearer <token>` e trata sessões expiradas.

---

## 🐳 Como Executar com Docker (Recomendado)

### Pré-requisitos
- [Docker](https://docker.com) e **Docker Compose** instalados.

### Passo a Passo
1. Na raiz do projeto, suba todos os serviços (**MySQL 8**, **Backend Spring Boot** e **Frontend Next.js**) com um único comando:

```bash
docker compose up --build
```

2. Aguarde a inicialização dos containers e acesse no navegador:
   - **Aplicação Web (Frontend):** http://localhost:3000
   - **Documentação Interativa da API (Swagger UI):** http://localhost:8080/swagger-ui.html

### Credenciais de Acesso (Ambiente Docker)

| Perfil | E-mail | Senha Padrão | Permissões |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@daypharma.com` | `admin123` | Acesso total (produtos, lotes, consultas e movimentações) |
| **Operador** | `operador@daypharma.com` | `operador123` | Consultas, filtros, histórico e movimentações de entrada/saída |

*(Também é possível criar novas contas de operador diretamente pela aba **"Criar Conta"** na tela de login).*

### Variáveis de Ambiente (`docker-compose.yml`)

| Variável | Descrição | Valor Padrão |
| :--- | :--- | :--- |
| `SPRING_DATASOURCE_URL` | URL JDBC de conexão com o MySQL | `jdbc:mysql://mysql:3306/estoque_db` |
| `CORS_ALLOWED_ORIGINS` | Origens permitidas no CORS (separadas por vírgula) | `http://localhost:3000` |
| `ADMIN_EMAIL` | E-mail do administrador inicial | `admin@daypharma.com` |
| `ADMIN_PASSWORD` | Senha do administrador inicial | `admin123` |
| `OPERADOR_EMAIL` | E-mail do operador inicial | `operador@daypharma.com` |
| `OPERADOR_PASSWORD` | Senha do operador inicial | `operador123` |

---

## 💻 Como Executar Localmente (Sem Docker Compose)

### Pré-requisitos
- Java JDK 17+ e Maven 3.8+
- Node.js 20+ e npm
- MySQL 8.0 rodando na porta `3306` (`root` / `root`)

### 1. Backend
```bash
cd backend
# Linux/Mac:
./mvnw spring-boot:run
# Windows:
mvnw.cmd spring-boot:run
```
*(Defina `ADMIN_PASSWORD` e `OPERADOR_PASSWORD` nas variáveis de ambiente caso deseje que o `DataSeeder` crie os usuários iniciais no banco local).*

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Acesse http://localhost:3000 no navegador.

---

## 🔌 Documentação da API REST & Testes

### Endpoints Principais

| Método | Rota | Permissão | Descrição |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Público | Autentica usuário e retorna token JWT |
| `POST` | `/api/auth/registrar` | Público | Cadastra novo operador e retorna token JWT |
| `GET` | `/api/dashboard/resumo` | Autenticado | Retorna métricas consolidadas do estoque |
| `GET` | `/api/produtos` | Autenticado | Lista produtos e lotes com filtros opcionais |
| `GET` | `/api/produtos/{id}` | Autenticado | Detalha um produto específico e seus lotes |
| `POST` | `/api/produtos` | `ROLE_ADMIN` | Cadastra um novo medicamento |
| `POST` | `/api/produtos/{id}/lotes` | `ROLE_ADMIN` | Adiciona um novo lote a um medicamento |
| `GET` | `/api/movimentacoes` | Autenticado | Lista o histórico completo de movimentações |
| `POST` | `/api/movimentacoes` | Autenticado | Registra entrada ou saída de estoque em um lote |

### Testes Automatizados (Backend)
Na pasta `backend`, execute:

```bash
./mvnw test
```

---
