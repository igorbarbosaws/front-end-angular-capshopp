# CapShopp

**Várias lojas. Um só carrinho.**

Documentação do Projeto Final — Residência Porto Digital – SENAC – 3º Período – Capgemini

**Equipe:** Igor Barbosa, Evencio Neto, Jennifer Almeida, Edson Aguiar e Paulo Coutinho  
**Data de entrega:** 01/12/2026

🔗 **Aplicação publicada:** https://capshopp.netlify.app/login

---

## Sumário

1. [Identificação da equipe](#1-identificação-da-equipe)
2. [Descrição do projeto](#2-descrição-do-projeto)
3. [Tecnologias e versões utilizadas](#3-tecnologias-e-versões-utilizadas)
4. [Como configurar e executar localmente](#4-como-configurar-e-executar-localmente)
5. [Comunicação entre frontend e backend](#5-comunicação-entre-frontend-e-backend)
6. [Estrutura dos repositórios](#6-estrutura-dos-repositórios)
7. [Telas da aplicação](#7-telas-da-aplicação)
8. [Limitações conhecidas](#8-limitações-conhecidas)
9. [Referências](#9-referências)

---

## 1. Identificação da equipe

| Campo | Informação |
|---|---|
| Nome do projeto | CapShopp |
| Curso / turma | Residência Porto Digital – SENAC – 3º Período – Capgemini |
| Aplicação publicada | https://capshopp.netlify.app/login |
| Repositório do frontend | https://github.com/igorbarbosaws/front-end-angular-capshopp/ |
| Repositório do backend | https://github.com/EdsonAguiar888/backend-capshopp |

### Integrantes

| Nome | Responsabilidade |
|---|---|
| Igor Barbosa | Base do projeto, núcleo, autenticação, carrinho e navegação (frontend) |
| Evencio Neto | Área do cliente: catálogo, produto, carrinho e compra (frontend) |
| Jennifer Almeida | Área do lojista, pedidos e painel do administrador (frontend) |
| Edson Aguiar | Backend: desenvolvimento do código |
| Paulo Coutinho | Backend: documentação |

### Proposta

O CapShopp é um marketplace multi-lojas em que o cliente navega pelos produtos de todas as lojas, monta um único carrinho e compra de uma só vez. Cada loja recebe o seu próprio pedido. O projeto é de caráter educacional e não envolve pagamento real.

---

## 2. Descrição do projeto

### 2.1 Objetivo

Aplicar, em uma solução completa, a integração entre um frontend Angular e uma API REST em Java com Spring Boot, demonstrando como usuários, lojas, produtos e pedidos se relacionam em um comércio eletrônico. O cenário central é: o lojista cadastra produtos; o cliente consulta o catálogo e confirma uma compra; o backend valida o estoque, cria pedidos separados por loja e atualiza as quantidades; o administrador acompanha indicadores e contas.

### 2.2 Perfis de usuário e funcionalidades

| Perfil | O que faz | Telas |
|---|---|---|
| Cliente | Busca produtos, compra, acompanha e cancela pedidos | Catálogo, detalhe do produto, carrinho, meus pedidos |
| Lojista | Cadastra e gerencia os produtos da loja e atende os pedidos | Meus produtos, formulário de produto, pedidos da loja |
| Administrador | Acompanha o sistema (não acessa pedidos) | Dashboard, lojas, clientes |

### 2.3 Regras de negócio

- A busca do catálogo é feita apenas por nome.
- Produto com estoque zero aparece no catálogo, mas não pode ser comprado.
- Produto inativo não aparece no catálogo e não pode ser comprado.
- A compra com itens de várias lojas gera um pedido por loja.
- Se faltar estoque em qualquer item, a compra inteira falha, sem compra parcial (a operação é transacional).
- O estoque é descontado uma vez, na compra; cancelar o pedido devolve o estoque uma vez.
- Só pedidos `PENDENTE` podem ser concluídos (pelo lojista) ou cancelados (pelo cliente ou pelo lojista dono do pedido). Os estados possíveis são `PENDENTE`, `CONCLUIDO` e `CANCELADO`.
- O preço do item fica gravado no pedido e não muda se o produto for reajustado depois.
- Produto que já está em algum pedido não é excluído, apenas desativado.
- Imagem do produto no frontend: link de imagem.
- O carrinho é individual e fica guardado no navegador, mesmo após o logout. Não existe entidade de carrinho no backend.

---

## 3. Tecnologias e versões utilizadas

| Camada | Tecnologia | Versão |
|---|---|---|
| Frontend | Angular (componentes standalone, signals, RxJS) | 22 |
| Frontend | TypeScript e SCSS | 6.0.3 |
| Frontend | Node.js / npm | 24.22.1 / 11.19.1 |
| Backend | Java | 21 |
| Backend | Spring Boot (Spring Web MVC) | 4.1.2 |
| Backend | Spring Data JPA / Hibernate | n/a |
| Backend | Maven | 3.3.4 |
| Banco de dados | H2 em memória | n/a |
| Documentação da API | Swagger | `backend-capshopp/docs/swaggercapshopp.yaml` |
| Deploy do frontend | Netlify | https://capshopp.netlify.app/login |

O frontend usa rotas carregadas sob demanda (*lazy loading*) e guards por perfil. Não foi usada biblioteca externa de estilização além de SCSS.

---

## 4. Como configurar e executar localmente

### 4.1 Pré-requisitos

- Git
- JDK 21
- Maven
- Node.js 22 ou superior
- npm

### 4.2 Clonar os repositórios

```bash
git clone https://github.com/EdsonAguiar888/backend-capshopp.git
git clone https://github.com/igorbarbosaws/front-end-angular-capshopp/
```

### 4.3 Executar o backend

Na pasta do backend, execute:

```bash
mvn spring-boot:run
```

A API sobe em `http://localhost:8080` e os endpoints ficam sob o prefixo `/api`.

O banco H2 é em memória: ao iniciar, o Hibernate recria o esquema e o arquivo `data.sql` carrega os dados de demonstração. Os cadastros e pedidos feitos durante o uso são perdidos quando a aplicação é reiniciada. Configuração utilizada:

```properties
spring.datasource.url=jdbc:h2:mem:capshopp;DB_CLOSE_DELAY=-1
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.defer-datasource-initialization=true
spring.sql.init.mode=always
```

Documentação Swagger: `http://localhost:8080/apicapshopp/doc`

### 4.4 Executar o frontend

Na pasta do frontend:

```bash
npm install
npm start
```

A aplicação abre em `http://localhost:4200`.

### 4.5 Frontend com dados simulados ou com a API

As telas dependem apenas dos contratos definidos em `src/app/core/api/apis.ts` (`AuthApi`, `ProdutoApi`, `PedidoApi` e `AdminApi`). A flag `useMock`, em `src/app/core/config.ts`, define quem atende esses contratos:

- **`useMock: true`:** base de demonstração no navegador (`localStorage`, pasta `core/mock`), sem necessidade de backend.
- **`useMock: false`:** API Spring Boot (pasta `core/http`), com URL base em `apiBaseUrl` (padrão `/api`).

Para usar a API local, suba o backend e inicie o frontend com o proxy, que encaminha `/api` para `http://localhost:8080`:

```bash
npm start -- --proxy-config proxy.conf.json
```

Versão publicada no Netlify: utilizando API, sem deploy.

### 4.6 Contas de teste

#### Frontend com base simulada

Senha de todas as contas: `123456`.

| Perfil | Nome | E-mail |
|---|---|---|
| Administrador | Renata Figueiredo | renata.figueiredo@teste.com |
| Lojista | TechNova Eletrônicos | technova@teste.com |
| Lojista | Arena Gamer | arenagamer@teste.com |
| Cliente | Ana Beatriz Souza | ana.souza@teste.com |
| Cliente | Carlos Eduardo Lima | carlos.lima@teste.com |

A TechNova vende o smartphone e o notebook. A Arena Gamer vende o headset e o teclado, este sem estoque de propósito, para demonstrar o bloqueio de compra. No Dashboard do administrador, o botão **Restaurar dados iniciais** devolve a base de demonstração ao estado de partida.

#### Backend com seed do `data.sql`

Senha de todas as contas: `12345` (texto puro, apenas para demonstração local).

| Perfil | Nome | E-mail | ID |
|---|---|---|---|
| ADMIN | Administrador CapShopp | admin@teste.com | 1 |
| LOJISTA | Loja 1 | loja1@teste.com | 2 |
| LOJISTA | Loja 2 | loja2@teste.com | 3 |
| CLIENTE | Cliente 1 | cliente1@teste.com | 4 |
| CLIENTE | Cliente 2 | cliente2@teste.com | 5 |

Os IDs são os observados nos testes; o código deve depender dos IDs efetivamente gerados pelo banco.

---

## 5. Comunicação entre frontend e backend

### 5.1 Arquitetura

O backend segue a organização em camadas:

- **Controller:** método HTTP, URL e JSON.
- **DTO:** campos aceitos e devolvidos.
- **Service:** regras de negócio, estoque, perfis e status.
- **Repository:** Spring Data JPA.
- **Entity/Enums:** tabelas `Usuario`, `Produto`, `Pedido` e `ItemPedido`, além de perfil e status.

Fluxo de uma requisição:

```
Angular -> Controller -> Service -> Repository -> H2
                  DTO de resposta (JSON) <-
```

No frontend, a conversão entre os DTOs da API e os modelos de tela é feita em `core/http/mappers.ts`, e os endereços ficam centralizados em `core/http/api-urls.ts`. Erros devolvidos pela API (por exemplo, estoque insuficiente) são exibidos ao usuário com a mensagem enviada pelo servidor.

### 5.2 Endpoints

URL base local: `http://localhost:8080/api`

| Método | Endpoint | Descrição | Usado no frontend |
|---|---|---|---|
| `POST` | `/auth/login` | Valida credenciais e retorna o perfil | Login |
| `GET` | `/catalogo?nome=` | Lista produtos ativos; busca por nome | Catálogo e busca |
| `GET` | `/produtos/{id}` | Consulta um produto | Detalhe do produto |
| `GET` | `/produtos?lojistaId=` | Lista os produtos da loja | Meus produtos |
| `POST` | `/produtos` | Cadastra produto | Formulário de produto |
| `PUT` | `/produtos/{id}` | Atualiza produto | Formulário de produto |
| `PATCH` | `/produtos/{id}/desativar` | Marca o produto como inativo | Meus produtos |
| `DELETE` | `/produtos/{id}` | Exclui produto sem pedidos associados | Meus produtos |
| `POST` | `/compras` | Confirma a compra e gera um pedido por loja | Carrinho |
| `GET` | `/pedidos?clienteId=` | Lista os pedidos do cliente | Meus pedidos |
| `GET` | `/pedidos?lojistaId=` | Lista os pedidos da loja | Pedidos da loja |
| `GET` | `/pedidos/{id}` | Consulta um pedido com seus itens | Detalhe do pedido |
| `PATCH` | `/pedidos/{id}/concluir` | Conclui pedido pendente | Pedidos da loja |
| `PATCH` | `/pedidos/{id}/cancelar` | Cancela pedido pendente e repõe o estoque | Meus pedidos / pedidos da loja |
| `GET` | `/admin/dashboard` | Totais de lojas, clientes, produtos e contas, com listas de lojas e clientes | Dashboard, lojas e clientes |
| `GET` | `/usuarios` | Lista contas | Não utilizado |
| `GET` | `/usuarios/{id}` | Consulta conta por ID | Não utilizado |
| `POST` | `/usuarios` | Cria conta | Não utilizado |
| `PUT` | `/usuarios/{id}` | Atualiza conta | Não utilizado |
| `DELETE` | `/usuarios/{id}` | Exclui conta quando permitido | Não utilizado |

### 5.3 Exemplos de requisições

#### Login

Retorna objeto com `id`, `nome`, `email` e `perfil`. Credenciais incorretas retornam HTTP `401`.

```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{"email":"cliente1@teste.com","senha":"12345"}
```

#### Cadastro de produto

Retorna HTTP `201` com o `ProdutoResponse`, incluindo `id` e `ativo=true`.

```http
POST http://localhost:8080/api/produtos
Content-Type: application/json

{
  "lojistaId": 2,
  "nome": "Fone",
  "descricao": "Com fio",
  "preco": 49.90,
  "estoque": 20,
  "imagem": "https://example.com/fone.jpg"
}
```

#### Compra com produtos de duas lojas

Retorna HTTP `201` com dois `PedidoResponse`, um por loja, cada um com seus itens, total e status `PENDENTE`.

```http
POST http://localhost:8080/api/compras
Content-Type: application/json

{
  "clienteId": 4,
  "itens": [
    {"produtoId": 1, "quantidade": 1},
    {"produtoId": 3, "quantidade": 1}
  ]
}
```

### 5.4 Fluxo de compra de ponta a ponta

1. **Login:** o backend valida e-mail e senha e devolve `id`, `nome`, `email` e `perfil`; o Angular escolhe a área correspondente ao perfil.
2. **Catálogo:** o cliente pesquisa produtos ativos e o frontend adiciona os itens escolhidos ao carrinho.
3. **Confirmação:** o Angular envia `POST /api/compras` com o `clienteId` e a lista de itens.
4. **Validação:** o service verifica o cliente, os itens, a quantidade positiva, o produto ativo e o estoque disponível.
5. **Separação por loja:** os itens são agrupados por lojista; uma compra com produtos de duas lojas gera dois pedidos.
6. **Persistência:** o estoque é descontado e os pedidos são gravados como `PENDENTE`, com o preço unitário da compra.
7. **Acompanhamento:** cliente e lojista consultam os pedidos; o lojista pode concluir e um pedido `PENDENTE` pode ser cancelado.
8. **Cancelamento:** o backend repõe o estoque uma única vez; pedidos `CONCLUIDO` ou `CANCELADO` não podem ser cancelados novamente.

---

## 6. Estrutura dos repositórios

### Frontend

```
src/app/
├── app.component.ts           raiz: router-outlet, avisos e janela de confirmação
├── app.config.ts              providers; escolhe a fonte de dados (simulada ou API)
├── app.routes.ts              rotas por perfil, com carregamento sob demanda
├── core/
│   ├── models.ts              tipos do domínio
│   ├── config.ts              APP_CONFIG { useMock, apiBaseUrl }
│   ├── guards.ts              authGuard, loginGuard, perfilGuard, inicioGuard
│   ├── api/apis.ts            contratos: AuthApi, ProdutoApi, PedidoApi, AdminApi
│   ├── mock/                  base de demonstração (localStorage)
│   ├── http/                  endereços, DTOs, conversores, interceptores
│   ├── services/              Auth, Cart, Toast, Confirm, Busca
│   └── util/                  ilustração padrão para produtos sem imagem
├── shared/                    cartão de produto, imagem, status, estoque, avisos
└── features/
    ├── login/                 login
    ├── shell/                 cabeçalho, menu por perfil e rodapé
    ├── catalogo/              catálogo e detalhe do produto
    ├── carrinho/              carrinho e confirmação da compra
    ├── pedidos/               lista e detalhe (cliente e lojista)
    ├── lojista/               meus produtos e formulário com upload de imagem
    └── admin/                 dashboard, lojas e clientes
```

### Backend

```
backend-capshopp/
├── .mvn/
│   └── wrapper/
│       └── maven-wrapper.properties
├── docs/
│   └── swaggercapshopp.yaml
├── src/
│   ├── main/
│   │   ├── java/com/capshopp/backend_capshopp/
│   │   │   ├── Controller/
│   │   │   │   ├── PedidoController.java
│   │   │   │   ├── ProdutoController.java
│   │   │   │   └── UsuarioController.java
│   │   │   ├── Entity/
│   │   │   │   ├── ItemPedido.java
│   │   │   │   ├── Pedido.java
│   │   │   │   ├── Produto.java
│   │   │   │   └── Usuario.java
│   │   │   ├── Enums/
│   │   │   │   ├── PerfilUsuario.java
│   │   │   │   └── StatusPedido.java
│   │   │   ├── Repository/
│   │   │   │   ├── ItemPedidoRepository.java
│   │   │   │   ├── PedidoRepository.java
│   │   │   │   ├── ProdutoRepository.java
│   │   │   │   └── UsuarioRepository.java
│   │   │   ├── Service/
│   │   │   │   ├── PedidoService.java
│   │   │   │   ├── ProdutoService.java
│   │   │   │   └── UsuarioService.java
│   │   │   ├── dto/
│   │   │   │   ├── ContaResponse.java
│   │   │   │   ├── ItemCompraRequest.java
│   │   │   │   ├── ItemPedidoResponse.java
│   │   │   │   ├── LoginRequest.java
│   │   │   │   ├── PedidoRequest.java
│   │   │   │   ├── PedidoResponse.java
│   │   │   │   ├── ProdutoRequest.java
│   │   │   │   ├── ProdutoResponse.java
│   │   │   │   └── UsuarioRequest.java
│   │   │   └── BackendCapshoppApplication.java
│   │   └── resources/
│   │       ├── static/
│   │       │   └── swaggercapshopp.yaml
│   │       ├── application.properties
│   │       └── data.sql
│   └── test/java/com/capshopp/backend_capshopp/
│       └── BackendCapshoppApplicationTests.java
├── .gitattributes
├── .gitignore
├── CapShopp_CRUD_REST.http
├── mvnw
├── mvnw.cmd
└── pom.xml
```

### Deploy

O frontend é publicado no Netlify. O arquivo `netlify.toml` define o comando de build (`npm run build`), a pasta publicada (`dist/front-end-angular-capshopp/browser`) e o redirecionamento de qualquer rota para `index.html`, necessário para que as rotas do Angular funcionem ao atualizar a página.

---

## 7. Telas da aplicação

### Login

![Tela de login](docs/telas/login.png)

### Dashboard do administrador

![Dashboard do administrador](docs/telas/dashboard.png)

### Meus produtos (lojista)

![Meus produtos do lojista](docs/telas/meus-produtos.png)

### Catálogo (cliente)

![Catálogo de produtos](docs/telas/catalogo.png)

### Carrinho (cliente)

![Carrinho com itens de duas lojas](docs/telas/carrinho.png)

### Meus pedidos (cliente)

![Meus pedidos do cliente](docs/telas/meus-pedidos.png)

---

## 8. Limitações conhecidas

Por se tratar de um projeto acadêmico, esta versão tem limitações assumidas:

- A autenticação é demonstrativa: o login devolve o perfil, sem JWT, cookie de sessão ou proteção efetiva dos endpoints. A separação de telas por perfil no Angular (guards) não equivale a segurança.
- O backend não impõe autorização por usuário: `clienteId` e `lojistaId` são informados pelo consumidor da API.
- As senhas do seed estão em texto puro, apenas para demonstração local.
- Não há pagamento real e não há controle de concorrência (bloqueio) para compras simultâneas; esse cenário não foi validado.
- O banco H2 é em memória e os dados não persistem entre reinicializações.
- A consulta de pedidos aceita filtro por cliente ou por lojista, mas não a combinação dos dois.

---

## 9. Referências

- [Spring Boot — inicialização de dados SQL](https://docs.spring.io/spring-boot/how-to/data-initialization.html)
- [Spring Data JPA — transações](https://docs.spring.io/spring-data/jpa/reference/jpa/transactions.html)
- [Spring Framework — REST controllers](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html)
- [Repositório do frontend — igorbarbosaws/front-end-angular-capshopp](https://github.com/igorbarbosaws/front-end-angular-capshopp/)
- [Repositório do backend — EdsonAguiar888/backend-capshopp](https://github.com/EdsonAguiar888/backend-capshopp)
- [Aplicação publicada](https://capshopp.netlify.app/login)
