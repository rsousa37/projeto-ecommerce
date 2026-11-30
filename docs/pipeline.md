# Pipeline de CI/CD da Mini Loja

## Objetivo
A pipeline existe para automatizar a verificação e a entrega da Mini Loja a cada alteração no repositório, eliminando o problema do "na minha máquina funciona".
Ela garante um ambiente reproduzível, testes unitários e de integração obrigatórios, cobertura mínima (90% de linhas, instruções e funções e 80% de ramos), um artefato
versionado e uma imagem Docker testada, mantendo a main sempre funcional.
Além de validar o código (testes e cobertura), a pipeline agora garante que a aplicação pode ser empacotada em uma imagem Docker e que o contêiner criado a partir dela realmente sobe e responde.

## Visão geral
Build → Testes (unitários e integração, em paralelo) → Cobertura → Artefato e  Imagem Docker (em paralelo entre si)

| Job | O que faz | Quando falha |
|-----|-----------|--------------|
| 1 - Build | Instala as dependências com npm ci, confere os arquivos da loja e a sintaxe do JavaScript | Dependência ou arquivo ausente, erro de sintaxe |
| 2a - Testes unitários | Executa npm run test:unit | Algum teste unitário falha |
| 2b - Testes de integração | Executa npm run test:integration | Algum teste de integração falha |
| 2c - Validação de cobertura | Mede a cobertura e confere os limiares | Cobertura abaixo do mínimo |
| 3 - Artefato | Gera o pacote versionado da aplicação | Falha ao gerar ou publicar o pacote |
| 4 - Imagem Docker | Constrói a imagem, sobe um contêiner, testa a loja e guarda a imagem | Falha no docker build, o contêiner não responde ou a página não tem o conteúdo esperado |


### Detalhamento dos jobs

Os jobs são encadeados com a instrução needs do GitHub Actions: um job só começa quando os anteriores terminam com sucesso. Se algum falhar, os seguintes são pulados
e a pipeline termina em vermelho, o que impede que código com problema chegue ao artefato e à imagem.

1 - Build

Prepara o ambiente e confirma que o projeto está montado corretamente. Baixa o código, instala o Node.js 22 e as dependências com npm ci, que segue exatamente o package-lock.json e, por isso, dá o mesmo resultado em qualquer máquina. Depois
verifica se os arquivos principais da loja existem (login.html, produtos.html, carrinho.html, estilo.css e loja.js), checa a sintaxe do JavaScript e registra as versões do Node e do npm usadas. Falha quando uma dependência não pode ser instalada, quando o lock está fora de sincronia, quando algum arquivo da loja está
ausente ou quando há erro de sintaxe.

2a - Testes unitários

Executa os testes unitários (npm run test:unit), que verificam cada função da lógica da loja isoladamente: login, sessão, busca de produto, carrinho, total e formatação de
preço. Falha quando qualquer um dos 14 testes não passa.

2b - Testes de integração

Executa os testes de integração (npm run test:integration), que verificam várias funções trabalhando juntas, como no uso real: login, escolha de produtos, remoção, finalização da compra e logout. Roda em paralelo com o job 2a, porque os dois só
dependem do build, o que economiza tempo. Falha quando qualquer um dos 4 testes não passa.

2c - Validação de cobertura

Só começa depois que os dois grupos de testes passam. Executa todos os testes com o c8, que mede quanto do código é exercitado, e confere os limiares mínimos: 90% delinhas, instruções e funções e 80% de ramos. Guarda o relatório em HTML como artefato
(relatorio-de-cobertura), mesmo quando falha, para facilitar a análise. Falha quando a cobertura fica abaixo de algum limiar.

3 - Artefato

Roda depois da cobertura. Lê a versão do package.json e monta o nome do pacote no padrão mini-loja-vX.Y.Z-buildN, em que N é o número da execução. Gera um arquivo build-info.txt com versão, build, commit e data, empacota a pasta src, o README.md

###  Job 4 - Imagem Docker

Depende do job de cobertura (needs: coverage), então só roda se o build e todos os testes passaram. Roda **em paralelo** com o job 3 - Artefato.

Etapas:

1. Definir o nome e a versão da imagem: lê a versão do package.json e monta a tag mini-loja:X.Y.Z-buildN (N é o número da execução da pipeline).
2. Construir a imagem Docker: docker build usando o Dockerfile da raiz.
3. Listar a imagem construída: docker images mini-loja.
4. Testar o contêiner: sobe um contêiner na porta 8080, tenta acessar  http://localhost:8080/login.html por até 15 segundos e confere se a página contém o texto "Mini Loja". Em seguida, mostra os logs do contêiner.
5. Exportar a imagem: docker save compactado em .tar.gz.
6. Publicar a imagem como artefato: guarda o arquivo na execução, por 30 dias.

Teste do contêiner: é ele que comprova que a imagem não só foi construída, mas funciona. Se o servidor não subir ou a página não responder, o job falha e a pipeline fica vermelha.

## Quando executa

Em todo push na main e em todo pull request para a main.

NOVO O job Docker também roda nos pull requests, então a imagem é validada antes do merge.

## Dependências e ambiente

Node 22, npm ci e package-lock.json (explique o problema "na minha máquina funciona").

No Docker, o ambiente é definido pelo Dockerfile: imagem base node:22-alpine, diretório de trabalho /app, instalação das dependências de produção com npm ci --omit=dev (o servidor serve) e comando de inicialização que serve a pasta src na porta 8080. O .dockerignore mantém fora da imagem os arquivos desnecessários (testes, documentação, .git, node_modules).

## Testes e cobertura

O projeto tem 18 testes automatizados, escritos com o executor nativo do Node.js (node:test):

- 14 testes unitários**, que verificam cada função da loja isoladamente (login, sessão, produtos, carrinho, total e formatação de preço).
- 4 testes de integração**, que verificam o fluxo completo: login, compra, finalização e logout.

A cobertura é medida com o c8 e a pipeline falha se ficar abaixo de 90% de linhas, instruções e funções ou de 80% de ramos. O relatório em HTML fica disponível como artefato da execução.

## Artefato e versionamento

O artefato é gerado só depois que build, testes e cobertura passam, e recebe o nome: mini-loja-vX.Y.Z-buildN

- X.Y.Z é a versão da aplicação no `package.json`, seguindo o versionamento semântico (SemVer): X (maior) muda quando há mudança incompatível, Y (menor) quando entra uma funcionalidade nova e Z (correção) quando há ajuste de erro.
- N é o número da execução da pipeline, que aumenta a cada build.

O pacote é um arquivo .tar.gz com a pasta src (a loja), o README.md e o build-info.txt, que registra versão, build, commit e data de geração.

Como baixar: na aba Actions do repositório, abra a execução desejada e, na seção Artifacts no fim da página, clique no nome do artefato. O download vem em .zip; basta descompactá-lo para obter o .tar.gz.

A pipeline também publica a imagem Docker exportada, com o nome mini-loja-imagem-vX.Y.Z-buildN, que é baixada da mesma forma.


Artefato da imagem Docker: a pipeline também publica a imagem exportada, com o padrão mini-loja-imagem-vX.Y.Z-buildN.

- A tag da imagem usa dois-pontos (mini-loja:X.Y.Z-buildN) e o nome do arquivo usa hífen, porque o GitHub não aceita : em nomes de artefato.
- Como baixar: aba Actions → execução → seção Artifacts. O download vem em .zip; descompacte para obter o .tar.gz.
- Como usar a imagem baixada:
 
  docker load -i mini-loja-imagem-vX.Y.Z-buildN.tar.gz
  docker run -d --name mini-loja -p 8080:8080 mini-loja:X.Y.Z-buildN
 
## Como rodar localmente

npm ci, npm test e npm run coverage.

 Com Docker:

docker build -t mini-loja:1.0.0 .
docker run -d --name mini-loja -p 8080:8080 mini-loja:1.0.0

Acesse http://localhost:8080/login.html. Para remover o contêiner: docker rm -f mini-loja.

Evidências do job Docker: print do grafo da pipeline com o job "4 - Imagem Docker", log do step "Construir a imagem Docker", log do step "Testar a imagem" e o artefato da imagem na seção Artifacts.

## Problemas encontrados e soluções


| Problema | Causa | Solução |
|----------|-------|---------|
| A pipeline não rodou depois do push da branch ci/pipeline | A pipeline só dispara em pushes na main e em pull requests para a main, e o PR ainda não tinha sido aberto | Abrir o Pull Request da branch para a `main`, o que disparou a execução |
| O job 2a (testes unitários) falhou na primeira execução | O arquivo tests/unit/loja.unit.test.js não tinha sido criado, e o npm run test:unit acusou "Could not find" | Criar o arquivo de testes unitários e enviar um novo push; a execução seguinte ficou verde |
| Não foi possível aprovar o próprio Pull Request | O GitHub não permite que o autor aprove o próprio PR | O outro integrante da dupla revisou e aprovou o PR antes do merge |
| O git diff parecia travado no terminal | A saída foi aberta no visualizador (pager) do Git, que fica aguardando uma tecla | Apertar q para sair, ou usar git --no-pager diff |

Na primeira execução com falha, os jobs de cobertura e de artefato foram pulados. Isso confirmou que a pipeline é interrompida quando os testes falham, como esperado.
