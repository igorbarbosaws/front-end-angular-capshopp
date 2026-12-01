# CapShopp

**Várias lojas. Um só carrinho.**

Marketplace multi-lojas em que o cliente navega pelos produtos de todas as lojas, monta um único carrinho e compra de uma vez. Cada loja recebe o seu próprio pedido.

**Acesse a aplicação:** https://capshopp.netlify.app/login

**API (back-end):** https://backend-capshopp.onrender.com/api/catalogo

> A API roda em um plano gratuito que "dorme" após alguns minutos sem uso. Na primeira visita pode levar cerca de 1 minuto para responder; depois fica rápida. Os dados ficam em um banco H2 em memória, então voltam ao estado inicial (seed) quando o serviço reinicia.

## Perfis

| Perfil | O que faz | Telas |
|---|---|---|
| Cliente | Busca produtos, compra, acompanha e cancela pedidos | Catálogo, detalhe do produto, carrinho, meus pedidos |
| Lojista | Cadastra e gerencia os produtos da loja e atende os pedidos | Meus produtos, formulário de produto, pedidos da loja |
| Administrador | Acompanha o sistema (não acessa pedidos) | Dashboard, lojas, clientes |

## Contas para teste

São as mesmas cinco contas do seed do back-end. Senha de todas: `12345`. Digite e-mail e senha na tela de login.

| Perfil | Nome | E-mail |
|---|---|---|
| Administrador | Administrador CapShopp | admin@teste.com |
| Lojista | Loja 1 | loja1@teste.com |
| Lojista | Loja 2 | loja2@teste.com |
| Cliente | Cliente 1 | cliente1@teste.com |
| Cliente | Cliente 2 | cliente2@teste.com |

Produtos iniciais: a Loja 1 vende Camiseta (R$ 59,90, 15 unidades) e Mochila (R$ 129,90, 8); a Loja 2 vende Mouse (R$ 79,90, 10) e Teclado (R$ 149,90, 5). 
## Regras de negócio

- A busca do catálogo é só por nome.
- Produto com estoque zero aparece no catálogo, mas não pode ser comprado.
- A compra com itens de várias lojas gera **um pedido por loja**.
- Se faltar estoque em qualquer item, a compra inteira falha, sem compra parcial.
- O estoque é descontado uma vez, na compra; cancelar o pedido devolve o estoque uma vez.
- Só pedidos **PENDENTES** podem ser concluídos (pelo lojista) ou cancelados (pelo cliente ou pelo lojista dono do pedido).
- O preço do item fica gravado no pedido e não muda se o produto for reajustado depois.
- Produto que já está em algum pedido não é excluído, só desativado.
- A imagem do produto é informada por URL (`https://...`) ou por caminho do próprio site (`/produtos/camiseta.png`, arquivos em `public/produtos/`); sem imagem, o sistema usa uma ilustração padrão.
- O carrinho é individual e fica guardado no navegador, mesmo após o logout.

## Tecnologias

- **Front-end:** Angular 22 (componentes standalone, signals, RxJS), TypeScript e SCSS, com rotas carregadas sob demanda e guards por perfil.
- **Back-end:** API REST em Java 21 e Spring Boot, com Spring Data JPA e banco H2 (repositório `EdsonAguiar888/backend-capshopp`), com documentação Swagger.
- **Publicação:** front-end no Netlify e back-end no Render (Docker).

## Como rodar localmente

Requisitos: Node.js 22 ou superior.

```bash
npm install
npm start
```

Abre em `http://localhost:4200`. O `npm start` usa o `proxy.conf.json`, que encaminha as chamadas `/api` para `http://localhost:8080`; portanto, suba o back-end local antes (`./mvnw spring-boot:run` na pasta do back-end). Para usar a API publicada sem rodar o back-end, troque o `target` do `proxy.conf.json` por `https://backend-capshopp.onrender.com`.

Para gerar a versão de produção:

```bash
npm run build   # saída em dist/front-end-angular-capshopp/browser
```

## Estrutura

```
src/app/
├── app.component.ts      raiz: router-outlet, avisos e janela de confirmação
├── app.config.ts         providers; escolhe a fonte de dados (simulada ou API)
├── app.routes.ts         rotas por perfil, com carregamento sob demanda
├── core/
│   ├── models.ts         tipos do domínio
│   ├── config.ts         APP_CONFIG { useMock, apiBaseUrl }
│   ├── guards.ts         authGuard, loginGuard, perfilGuard, inicioGuard
│   ├── api/apis.ts       contratos abstratos: AuthApi, ProdutoApi, PedidoApi, AdminApi
│   ├── mock/             base de demonstração (localStorage) com as regras de negócio
│   ├── http/             acesso à API: endereços, DTOs, conversores, interceptores
│   ├── services/         AuthService, CartService, ToastService, ConfirmService, BuscaService
│   └── util/             ilustração padrão para produtos sem imagem
├── shared/               cartão de produto, imagem, status, estoque, avisos e confirmação
└── features/
    ├── login/            login
    ├── shell/            cabeçalho, menu por perfil e rodapé
    ├── catalogo/         catálogo e detalhe do produto
    ├── carrinho/         carrinho e confirmação da compra
    ├── pedidos/          lista e detalhe (cliente e lojista)
    ├── lojista/          meus produtos e formulário de produto
    └── admin/            dashboard, lojas e clientes
```

As telas dependem apenas dos contratos de `core/api/apis.ts`. A flag `useMock` em `src/app/core/config.ts` define como eles são atendidos: pela API Spring Boot (`core/http`, `useMock: false`, modo do site publicado) ou por uma base de demonstração no navegador (`core/mock`, `useMock: true`), que traz os mesmos dados iniciais e as mesmas regras e permite desenvolver sem back-end. Nenhuma tela, rota ou serviço muda entre os dois modos.

## Integração com a API

O front chama a API em `apiBaseUrl` (padrão `/api`), sempre pelo mesmo endereço do site:

- **Desenvolvimento:** o proxy do Angular (`proxy.conf.json`) encaminha `/api` ao back-end.
- **Publicado:** o Netlify encaminha `/api/*` ao back-end no Render (regra em `netlify.toml`), então o navegador fala só com o próprio site e não precisa de CORS.

| Ação | Chamada |
|---|---|
| Entrar | `POST /api/auth/login` |
| Catálogo e busca por nome | `GET /api/catalogo?nome=` |
| Detalhe do produto | `GET /api/produtos/{id}` |
| Produtos da loja | `GET /api/produtos?lojistaId=` |
| Criar e editar produto | `POST /api/produtos` · `PUT /api/produtos/{id}` |
| Desativar e excluir produto | `PATCH /api/produtos/{id}/desativar` · `DELETE /api/produtos/{id}` (409 se o produto tiver pedidos) |
| Confirmar compra | `POST /api/compras` |
| Listar e detalhar pedidos | `GET /api/pedidos?clienteId=` ou `?lojistaId=` · `GET /api/pedidos/{id}` |
| Concluir e cancelar pedido | `PATCH /api/pedidos/{id}/concluir` · `PATCH /api/pedidos/{id}/cancelar` |
| Dashboard, lojas e clientes | `GET /api/admin/dashboard` |

Os endereços ficam em `core/http/api-urls.ts` e a conversão dos campos em `core/http/mappers.ts`. A API identifica o cliente e o lojista pelos ids enviados (`clienteId`, `lojistaId`), sem sessão nem token. Os produtos do seed trazem endereços de imagem de exemplo (`example.com`); o front os troca pelas imagens de `public/produtos/`. Erros da API aparecem ao usuário em mensagens claras (por exemplo, "E-mail ou senha incorretos" ou estoque insuficiente).

## Deploy

- **Front-end (Netlify):** o `netlify.toml` define o build (`npm run build`), a pasta publicada (`dist/front-end-angular-capshopp/browser`), o encaminhamento de `/api/*` ao back-end e o redirecionamento das demais rotas para `index.html`, necessário para as rotas do Angular funcionarem ao atualizar a página. Cada push na `main` publica uma nova versão.
- **Back-end (Render):** serviço web com Docker (`Dockerfile` na raiz do repositório do back-end, build em duas etapas com Maven e Java 21). Para fechar o console do banco, defina `SPRING_H2_CONSOLE_ENABLED=false` nas variáveis do serviço.

## Equipe

- **Igor Barbosa:** base do projeto, núcleo, autenticação, carrinho e navegação.
- **Evencio Neto:** área do cliente (catálogo, produto, carrinho e compra).
- **Mayara Almeida:** lojista, pedidos e painel do administrador.
- **Edson** (código) e **Paulo** (documentação): back-end.
