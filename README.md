

````markdown name=README.md
# Mini Loja

Aplicação de e-commerce acadêmica desenvolvida com HTML5, CSS3 e JavaScript puro. Ela roda diretamente no navegador e utiliza `localStorage` para armazenar a sessão e os itens do carrinho.

## Funcionalidades

- Login com validação de usuário e senha
- Listagem de produtos
- Adição e remoção de itens no carrinho
- Cálculo automático do valor total
- Finalização do pedido
- Encerramento da sessão

## Tecnologias

- HTML5
- CSS3
- JavaScript
- `localStorage`

## Estrutura do projeto

```text
projeto-ecommerce/
├── README.md
├── dependências.txt
├── docs/
│   ├── requisitos.md
│   ├── fluxo-de-telas.md
│   ├── modelo-de-dados.md
│   └── relatorio.md
├── src/
│   ├── login.html
│   ├── produtos.html
│   ├── carrinho.html
│   ├── css/
│   │   └── estilo.css
│   └── js/
│       └── loja.js
└── tests/
    ├── testes.js
    └── testes.html
```

- `docs/`: documentação técnica do projeto
- `src/`: código da aplicação
- `tests/`: testes automatizados

## Como executar

1. Baixe ou clone o repositório.
2. Acesse a pasta `projeto-ecommerce`.
3. Abra `src/login.html` em um navegador moderno.

Não é necessário iniciar um servidor para utilizar a aplicação.

### Credenciais de teste

| Usuário | Senha |
|---|---|
| aluno | 1234 |

## Como executar os testes

### Pelo terminal

Requer Node.js 14 ou superior:

```bash
node tests/testes.js
```

### Pelo navegador

Abra o arquivo `tests/testes.html` em um navegador.

**Atenção:** esse modo limpa os dados de login e carrinho armazenados no `localStorage`.

## Documentação

- [Requisitos](docs/requisitos.md)
- [Fluxo de telas](docs/fluxo-de-telas.md)
- [Modelo de dados](docs/modelo-de-dados.md)
- [Relatório](docs/relatorio.md)

## Equipe

| Integrante | Responsabilidades |
|---|---|
| Robson S. de Sousa | Repositório GitHub, estilos CSS e documentação |
| Marcos | Desenvolvimento da loja, funcionalidades e testes |

## Limitações conhecidas

- A autenticação usa credenciais fixas no código-fonte.
- Os dados são armazenados apenas no navegador.
- Não há integração com pagamento real.
- Não há cadastro de usuários.
- Não há controle de estoque.
````

