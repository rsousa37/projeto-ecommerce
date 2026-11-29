# Mini Loja

A **Mini Loja** é uma aplicação de comércio eletrônico desenvolvida para fins acadêmicos, utilizando tecnologias fundamentais do desenvolvimento web: HTML5, CSS3 e JavaScript puro.

O projeto tem como objetivo implementar uma plataforma de e-commerce simplificada, permitindo a autenticação de usuários, a visualização de produtos, o gerenciamento de um carrinho de compras e a finalização de pedidos.

A aplicação funciona diretamente no navegador, sem necessidade de instalação de dependências ou configuração de servidor. O armazenamento das informações de sessão e do carrinho é realizado localmente por meio do `localStorage` do navegador.

## Funcionalidades do sistema

- **Autenticação de usuário:** realiza a validação das credenciais de acesso e controla a navegação, restringindo o acesso às demais páginas para usuários não autenticados.
- **Catálogo de produtos:** apresenta os produtos disponíveis, exibindo seus respectivos nomes e preços, além de permitir a inclusão de itens no carrinho de compras.
- **Gerenciamento do carrinho:** disponibiliza a visualização dos produtos selecionados, permite a remoção de itens, controla suas quantidades e calcula automaticamente o valor total da compra.
- **Finalização de pedidos:** realiza a confirmação da compra, apresenta o valor total do pedido e esvazia o carrinho após a conclusão.
- **Encerramento de sessão:** permite ao usuário finalizar sua sessão de acesso, retornando à tela de login.

## Tecnologias utilizadas

O desenvolvimento da aplicação utiliza as seguintes tecnologias:

- **HTML5:** responsável pela estruturação e organização dos elementos das páginas.
- **CSS3:** utilizado na estilização e apresentação visual da interface.
- **JavaScript:** responsável pela implementação das regras de negócio, validações e funcionalidades da aplicação.
- **LocalStorage:** mecanismo de armazenamento local utilizado para persistir as informações de login e os dados do carrinho de compras no navegador.

## Estrutura do projeto

A organização dos arquivos foi definida para separar a aplicação, a documentação e os recursos destinados à execução dos testes.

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

### Organização dos diretórios

- **docs/:** reúne os documentos técnicos e descritivos do projeto.
- **src/:** contém os arquivos responsáveis pela interface e pelo funcionamento da aplicação.
- **tests/:** armazena os arquivos utilizados para verificar o comportamento das funcionalidades implementadas.

## Instalação e execução

A aplicação foi desenvolvida para funcionar diretamente em navegadores modernos, dispensando a instalação de ferramentas adicionais ou a inicialização de um servidor.

Para executar o sistema:

1. Baixe ou clone o repositório do projeto.
2. Acesse a pasta `projeto-ecommerce`.
3. Abra o arquivo `src/login.html` em um navegador.
4. Utilize as credenciais de acesso disponibilizadas para realizar a autenticação.

**Credenciais de acesso para testes:**

| Usuário | Senha |
|---|---|
| aluno | 1234 |

## Execução dos testes

O projeto disponibiliza mecanismos de teste para verificar o funcionamento das principais funcionalidades implementadas, especialmente os processos de autenticação e gerenciamento do carrinho de compras.

Existem duas formas de executar os testes:

**1. Pelo terminal**

Requer Node.js versão 14 ou superior.

```bash
node tests/testes.js
```

**2. Pelo navegador**

Abra diretamente o arquivo:

```text
tests/testes.html
```

**Observação:** a execução dos testes pelo navegador realiza a limpeza dos dados de login e do carrinho armazenados no `localStorage`.

## Documentação técnica

A documentação complementar está disponível no diretório `docs/`, contemplando diferentes aspectos da implementação e organização do sistema.

- **Requisitos (`requisitos.md`):** apresenta os objetivos do projeto, os requisitos funcionais e as limitações identificadas.
- **Fluxo de telas (`fluxo-de-telas.md`):** descreve a navegação entre as páginas e as etapas de utilização da aplicação.
- **Modelo de dados (`modelo-de-dados.md`):** documenta a organização dos dados, incluindo informações fixas e dados armazenados localmente.
- **Relatório (`relatorio.md`):** apresenta o relatório final do desenvolvimento do projeto.

## Equipe de desenvolvimento

| Integrante | Responsabilidades |
|---|---|
| Robson S. de Sousa | Gerenciamento do repositório GitHub, desenvolvimento dos estilos CSS e elaboração da documentação. |
| Marcos | Desenvolvimento das funcionalidades da loja, implementação da lógica da aplicação e elaboração dos testes. |

## Limitações técnicas

Por se tratar de uma aplicação acadêmica desenvolvida com tecnologias web básicas, o sistema apresenta algumas limitações estruturais:

- **Autenticação simplificada:** as credenciais de acesso estão definidas diretamente no código-fonte, no arquivo `src/js/loja.js`.
- **Armazenamento local:** os dados são mantidos exclusivamente no navegador do usuário, sem integração com banco de dados ou servidor externo.
- **Ausência de integração financeira:** o sistema não possui integração com gateways de pagamento ou processamento de transações financeiras reais.
- **Ausência de cadastro de usuários:** não existe funcionalidade para criação de novas contas ou gerenciamento de registros de usuários.
- **Ausência de controle de estoque:** a aplicação não realiza monitoramento ou atualização da disponibilidade dos produtos.

---

**Mini Loja — Projeto acadêmico de desenvolvimento web.**
