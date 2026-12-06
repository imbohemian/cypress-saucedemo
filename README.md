# 🧪 Automação E2E — Swag Labs (SauceDemo) com Cypress

Projeto de automação de testes ponta a ponta (E2E) construído **puramente com Cypress** e a estrutura nativa do **Mocha** (`describe`, `context` e `it`), sem Cucumber/Gherkin e **sem nenhuma espera fixa** (`cy.wait(ms)`).

| | |
|---|---|
| **Sistema alvo** | Swag Labs — e-commerce de demonstração da Sauce Labs |
| **URL** | https://www.saucedemo.com |
| **Funcionalidades cobertas** | Login · Vitrine de produtos (ordenação) · Carrinho · Checkout |
| **Total de testes** | 24 blocos `it` |
| **Stack** | Node.js · Cypress 16 · Mocha (nativo do Cypress) · GitHub Actions |
| **Vídeo de demonstração** | https://youtu.be/YMD1JN_eBUM |

---

## 📑 Sumário

1. [Por que o SauceDemo?](#-por-que-o-saucedemo)
2. [Regras de negócio levantadas](#-regras-de-negócio-levantadas)
3. [Mapeamento dos casos de teste](#-mapeamento-dos-casos-de-teste)
4. [Estratégia de resiliência](#-estratégia-de-resiliência-sem-esperas-fixas)
5. [Estrutura do projeto](#-estrutura-do-projeto)
6. [Como instalar e executar](#-como-instalar-e-executar)
7. [Integração contínua](#-integração-contínua-github-actions)

---

## 🎯 Por que o SauceDemo?

O Swag Labs simula o fluxo completo de uma loja virtual (login → vitrine → carrinho → pagamento) e foi criado especificamente para prática de automação. Ele é estável, público, não exige cadastro e expõe o atributo **`data-test`** em praticamente todos os elementos, o que permite construir seletores robustos e independentes de layout.

Usuários disponibilizados pela própria aplicação (senha `secret_sauce` para todos):

| Usuário | Comportamento |
|---|---|
| `standard_user` | Usuário comum, fluxo feliz |
| `locked_out_user` | Usuário bloqueado, não consegue entrar |

---

## 📋 Regras de negócio levantadas

### 1. Login
| ID | Regra |
|---|---|
| RN01 | Somente usuários cadastrados, com a senha correta, podem acessar a loja. Após o login o usuário é levado para a vitrine (`/inventory.html`). |
| RN02 | Ao informar usuário/senha inválidos, o sistema exibe: *"Epic sadface: Username and password do not match any user in this service"*. |
| RN03 | Usuários bloqueados não podem entrar, mesmo com a senha correta: *"Epic sadface: Sorry, this user has been locked out."* |
| RN04 | Usuário e senha são obrigatórios: *"Username is required"* / *"Password is required"*. |
| RN05 | A mensagem de erro pode ser fechada pelo usuário. |
| RN06 | Páginas internas só podem ser acessadas por usuários autenticados; o acesso direto redireciona para o login com aviso. |
| RN07 | O Logout encerra a sessão e devolve o usuário à tela de login. |

### 2. Vitrine de produtos (ordenação)
| ID | Regra |
|---|---|
| RN08 | A vitrine exibe 6 produtos, ordenados por nome de A a Z por padrão. |
| RN09 | O usuário pode ordenar por nome (A→Z, Z→A) e por preço (menor→maior, maior→menor). |

### 3. Carrinho
| ID | Regra |
|---|---|
| RN10 | Ao adicionar um produto, o ícone do carrinho mostra a quantidade de itens e o botão muda de "Add to cart" para "Remove". |
| RN11 | O produto pode ser removido tanto pela vitrine quanto pela página do carrinho; com 0 itens o contador não é exibido. |
| RN12 | O carrinho lista nome, quantidade e preço de cada item adicionado. |
| RN13 | Os itens do carrinho são mantidos ao recarregar a página. |
| RN14 | O botão "Continue Shopping" devolve o usuário à vitrine. |

### 4. Checkout
| ID | Regra |
|---|---|
| RN15 | Para avançar, o comprador deve informar Nome, Sobrenome e CEP — todos obrigatórios (*"Error: \<Campo\> is required"*). |
| RN16 | O resumo do pedido mostra o subtotal (soma dos itens), o imposto de **8%** sobre o subtotal e o total (subtotal + imposto). |
| RN17 | Ao finalizar, é exibida a confirmação *"Thank you for your order!"* e o carrinho é esvaziado. |
| RN18 | Cancelar na tela de resumo devolve o usuário à vitrine sem perder os itens do carrinho. |

---

## 🗺️ Mapeamento dos casos de teste

### Login — `cypress/e2e/01-login.cy.js`
| CT | Regra | O que é testado | Resultado esperado |
|---|---|---|---|
| CT01 | RN01 | Login com `standard_user` / `secret_sauce` | Redireciona para `/inventory.html`, título "Products" e 6 produtos visíveis |
| CT02 | RN07 | Logout pelo menu lateral | Volta para a tela de login e o cookie de sessão é removido |
| CT03 | RN02 | Login com usuário e senha inexistentes | Mensagem de credenciais inválidas; usuário permanece no login |
| CT04 | RN03 | Login com `locked_out_user` | Mensagem de usuário bloqueado; usuário permanece no login |
| CT05 | RN04 | Login sem informar o usuário | Mensagem "Username is required" |
| CT06 | RN04 | Login sem informar a senha | Mensagem "Password is required" |
| CT07 | RN05 | Fechar a mensagem de erro (botão X) | A mensagem deixa de ser exibida |
| CT08 | RN06 | Acessar `/inventory.html` sem login | Redireciona para o login com o aviso de acesso restrito |

### Vitrine de produtos — `cypress/e2e/02-produtos.cy.js`
| CT | Regra | O que é testado | Resultado esperado |
|---|---|---|---|
| CT09 | RN08 | Ordenação padrão | Filtro em "Name (A to Z)" e nomes em ordem alfabética |
| CT10 | RN09 | Ordenar por nome Z→A | Nomes em ordem alfabética inversa |
| CT11 | RN09 | Ordenar por preço menor→maior | Preços em ordem crescente |
| CT12 | RN09 | Ordenar por preço maior→menor | Preços em ordem decrescente |

### Carrinho — `cypress/e2e/03-carrinho.cy.js`
| CT | Regra | O que é testado | Resultado esperado |
|---|---|---|---|
| CT13 | RN10 | Adicionar 1 produto pela vitrine | Contador do carrinho = 1 e botão muda para "Remove" |
| CT14 | RN11 | Remover o produto pela vitrine | Contador some e o botão volta a "Add to cart" |
| CT15 | RN12 | Adicionar 2 produtos e abrir o carrinho | 2 itens listados, cada um com quantidade 1 e o preço correto |
| CT16 | RN11 | Remover 1 de 2 produtos dentro do carrinho | Resta 1 item; o removido não aparece; contador = 1 |
| CT17 | RN13 | Recarregar a página do carrinho | O item continua no carrinho e o contador = 1 |
| CT18 | RN14 | Clicar em "Continue Shopping" | Volta para a vitrine (`/inventory.html`) |

### Checkout — `cypress/e2e/04-checkout.cy.js`
| CT | Regra | O que é testado | Resultado esperado |
|---|---|---|---|
| CT19 | RN15 | Continuar sem o Nome | "Error: First Name is required" e permanece na etapa 1 |
| CT20 | RN15 | Continuar sem o Sobrenome | "Error: Last Name is required" e permanece na etapa 1 |
| CT21 | RN15 | Continuar sem o CEP | "Error: Postal Code is required" e permanece na etapa 1 |
| CT22 | RN16 | Resumo com Backpack ($29.99) + Bike Light ($9.99) | Subtotal $39.98, imposto $3.20 (8%) e total $43.18 |
| CT23 | RN17 | Finalizar a compra | "Thank you for your order!", carrinho vazio e retorno à vitrine |
| CT24 | RN18 | Cancelar na tela de resumo | Volta à vitrine com os 2 itens ainda no carrinho |

> CT19 a CT21 são gerados a partir de uma lista de dados (data-driven), um `it` por campo obrigatório.

---

## 🛡️ Estratégia de resiliência (sem esperas fixas)

- **Zero `cy.wait(ms)`**: o projeto confia no *retry* automático do Cypress. Cada `get`/`should` é repetido até a condição ser verdadeira ou estourar o `defaultCommandTimeout` (10 s) — o teste segue assim que o elemento fica pronto.
- **Seletores estáveis**: todos os elementos são localizados pelo atributo `data-test` (ex.: `[data-test="login-button"]`); só o botão do menu usa `id` (`#react-burger-menu-btn`), pois não possui `data-test`.
- **Asserções que esperam o estado certo**: ex.: após clicar em "Add to cart", o comando `addToCart` só termina quando o botão "Remove" aparece, garantindo que a ação foi processada.
- **Asserções com callback** (`should(($els) => ...)`) na ordenação: a lista inteira é revalidada até ficar na ordem esperada.
- **`cy.session`**: o login dos testes de Carrinho/Checkout é feito uma vez e reaproveitado, deixando a suíte mais rápida e isolando cada teste (o carrinho começa vazio em todo `it`).
- **Isolamento de rede externa**: as chamadas de telemetria do site (Backtrace) são respondidas localmente com `cy.intercept`.
- **Dados em fixtures**: usuários, produtos e dados do comprador ficam em `cypress/fixtures`, separados da lógica dos testes.

---

## 📁 Estrutura do projeto

```
.
├── .github/workflows/cypress.yml   # Pipeline de CI (GitHub Actions)
├── cypress/
│   ├── e2e/
│   │   ├── 01-login.cy.js          # Funcionalidade: Login (8 testes)
│   │   ├── 02-produtos.cy.js       # Funcionalidade: Ordenação da vitrine (4 testes)
│   │   ├── 03-carrinho.cy.js       # Funcionalidade: Carrinho (6 testes)
│   │   └── 04-checkout.cy.js       # Funcionalidade: Checkout (6 testes)
│   ├── fixtures/
│   │   ├── users.json              # Usuários de teste
│   │   ├── products.json           # Produtos usados nos cenários
│   │   └── checkout.json           # Dados do comprador
│   └── support/
│       ├── commands.js             # Comandos customizados (login, addToCart, ...)
│       └── e2e.js                  # Configuração global executada antes dos testes
├── cypress.config.js               # baseUrl, timeouts, viewport, retries
├── package.json                    # Dependências e scripts npm
└── README.md
```

### Comandos customizados
| Comando | O que faz |
|---|---|
| `cy.loginViaUI(usuario, senha)` | Abre a tela de login, preenche os campos informados e clica em Login |
| `cy.loginAsStandardUser()` | Login com `standard_user` reaproveitando a sessão (`cy.session`) e abre a vitrine |
| `cy.addToCart(idDoProduto)` | Clica em "Add to cart" e aguarda o botão "Remove" aparecer |
| `cy.cartBadgeShouldBe(n)` | Valida o contador do carrinho (n = 0 → contador não existe) |
| `cy.fillCheckoutInfo({...})` | Preenche Nome/Sobrenome/CEP informados e clica em Continue |

---

## ▶️ Como instalar e executar

### Pré-requisitos
- [Node.js](https://nodejs.org/) **20 ou superior** (inclui o npm)
- Google Chrome (opcional — o Cypress também roda no Electron, que já vem embutido)
- Acesso à internet (os testes rodam contra https://www.saucedemo.com)

### 1. Clonar o repositório
```bash
git clone https://github.com/imbohemian/cypress-saucedemo.git
cd cypress-saucedemo
```

### 2. Instalar as dependências
```bash
npm install
```
> O `npm install` baixa o Cypress e o binário do Test Runner. Para conferir: `npx cypress verify`.

### 3. Executar pela interface gráfica (modo interativo)
```bash
npm run cy:open
# ou: npx cypress open
```
Na janela do Cypress, escolha **E2E Testing** → navegador **Chrome** → clique no arquivo de teste desejado (ex.: `01-login.cy.js`).

### 4. Executar em modo headless (linha de comando)
```bash
npm run cy:run
# ou: npx cypress run
```
Para rodar no Chrome em vez do Electron:
```bash
npm run cy:run:chrome
```
Para rodar apenas uma funcionalidade:
```bash
npx cypress run --spec "cypress/e2e/03-carrinho.cy.js"
```
Ao final, o Cypress exibe no terminal um resumo com a quantidade de testes aprovados/reprovados por arquivo. Em caso de falha, screenshots são salvos em `cypress/screenshots/`.

---

## 🔁 Integração contínua (GitHub Actions)

A cada `push` ou `pull request`, o workflow `.github/workflows/cypress.yml` instala as dependências e executa toda a suíte em modo headless no Chrome. O resultado fica visível na aba **Actions** do repositório.

---

## 🎬 Vídeo de demonstração

https://youtu.be/YMD1JN_eBUM

---

## 👤 Autor

**Guilherme** (edite com seu nome completo e link do GitHub/LinkedIn) — Projeto desenvolvido como desafio de automação de testes (QA).
