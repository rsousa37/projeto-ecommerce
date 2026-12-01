# Infraestrutura da Mini Loja (Terraform, Ansible e Kubernetes)

## Objetivo

Depois de conteinerizar a Mini Loja (Prática 3), o desafio passa a ser administrar a
infraestrutura de forma automatizada. Neste trabalho, a infraestrutura é descrita por
arquivos de texto (Infraestrutura como Código, ou IaC), que ficam versionados no Git
junto com o restante do projeto.

## Conceitos (com as nossas palavras)

| Conceito | O que entendemos |
|----------|------------------|
| **IaC** | Em vez de configurar tudo na mão, escrevemos a infraestrutura em arquivos. Assim ela pode ser versionada, repetida e destruída de forma controlada |
| **Terraform** | Ferramenta que lê arquivos `.tf` e cria a infraestrutura (declarativa: dizemos o que queremos, e ele descobre o que fazer) |
| **Ansible** | Ferramenta que automatiza a preparação e a configuração de máquinas usando um roteiro em YAML (playbook) |
| **Kubernetes** | Orquestrador de contêineres: decide onde os contêineres rodam, quantas cópias existem e cuida delas |
| **Orquestração** | Gerenciar vários contêineres de forma automática (criar, distribuir, reiniciar e escalar) |
| **Réplica** | Uma cópia do mesmo contêiner (pod) rodando ao mesmo tempo |
| **Self-healing (autocura)** | Se um pod morre, o Kubernetes cria outro para manter o número de réplicas desejado |
| **Auto-scaling (autoescala)** | O número de réplicas aumenta ou diminui sozinho conforme a carga (no Kubernetes, o HPA) |

**Terraform x Ansible:** o Terraform *cria* a infraestrutura; o Ansible *prepara e configura*
o que já existe. Os dois se complementam.

## Estrutura de pastas

```
infrastructure/
├── terraform/    main.tf, variables.tf, outputs.tf
├── ansible/      ansible.cfg, inventory.ini, preparar-ambiente.yml
└── kubernetes/   configmap.yaml, deployment.yaml, service.yaml
    └── opcional/ hpa.yaml
```

## Pré-requisitos

- Docker funcionando e a imagem `mini-loja:1.0.0` construída (`docker build -t mini-loja:1.0.0 .`)
- Terraform, Ansible, kubectl e minikube instalados
- Git e o repositório do projeto

## Como executar

### 1. Terraform (porta 8081)

```bash
cd infrastructure/terraform
terraform init
terraform fmt
terraform validate
terraform plan
terraform apply
```

Abrir `http://localhost:8081/login.html`. Para remover tudo de forma controlada:
`terraform destroy`.

### 2. Ansible (porta 8082)

```bash
cd infrastructure/ansible
ansible-playbook preparar-ambiente.yml --syntax-check
ansible-playbook preparar-ambiente.yml --ask-become-pass
```

Abrir `http://localhost:8082/login.html`. Rodando o playbook uma segunda vez, as
tarefas já cumpridas aparecem como `ok` (sem alteração), o que mostra a idempotência.

### 3. Kubernetes (minikube)

```bash
minikube start --driver=docker --cpus=2 --memory=3072
minikube image load mini-loja:1.0.0
kubectl apply -f infrastructure/kubernetes/
kubectl get all
minikube service mini-loja --url
```

## Simulação de escalabilidade

```
1 réplica  →  3 réplicas  →  10 réplicas
```

```bash
kubectl scale deployment mini-loja --replicas=3
kubectl get pods
kubectl scale deployment mini-loja --replicas=10
kubectl get deployment mini-loja
kubectl scale deployment mini-loja --replicas=1
```

**Relação com os conceitos:**

- **Escalabilidade:** aumentar o número de réplicas distribui melhor o acesso. O Service
  reparte as requisições entre os pods.
- **Self-healing:** ao apagar um pod (`kubectl delete pod <nome>`), o Deployment cria outro
  imediatamente para voltar ao número de réplicas desejado. As probes de readiness e
  liveness também evitam mandar tráfego para um pod com problema e reiniciam pods travados.
- **Auto-scaling:** nesta etapa a mudança de 1 para 3 e para 10 réplicas é feita à mão. O
  HPA (`kubernetes/opcional/hpa.yaml`) faria isso sozinho, aumentando as réplicas quando o
  uso de CPU passa de 50% e diminuindo quando a carga cai (mínimo 1, máximo 10).

## Diagrama da infraestrutura

```mermaid
flowchart TD
    DEV[Desenvolvedor] -->|git push| GIT[(Repositório GitHub)]
    GIT --> CI["Pipeline CI/CD<br/>build, testes e imagem"]
    CI --> IMG["Imagem Docker<br/>mini-loja:1.0.0"]
    subgraph IAC["infrastructure/"]
        TF["Terraform<br/>docker_container"] --> C1["Contêiner<br/>porta 8081"]
        AN["Ansible<br/>playbook"] --> C2["Contêiner<br/>porta 8082"]
        K8S["Kubernetes<br/>manifestos"] --> POD["Pods<br/>1, 3 e 10 réplicas"]
    end
    IMG --> TF
    IMG --> AN
    IMG --> K8S
    POD --> SVC["Service<br/>distribui as requisições"]
    USER[Usuário] --> SVC
    USER --> C1
    USER --> C2
```

Versão em texto:

```
Desenvolvedor -> Git -> Pipeline -> Imagem Docker (mini-loja:1.0.0)
                                        |
        +-------------------------------+-------------------------------+
        |                               |                               |
    Terraform                        Ansible                       Kubernetes
        |                               |                               |
 Contêiner :8081                 Contêiner :8082          Deployment -> Pods (1, 3, 10)
                                                                        |
                                                                    Service
```

## Evidências

(Inserir os prints: `terraform plan`, `apply` e `destroy`; `ansible-playbook` (1ª e 2ª
execução); `kubectl get pods` com 1, 3 e 10 réplicas; pod apagado e recriado; a loja
aberta no navegador em cada ambiente.)

## Dificuldades encontradas

(Descrever o que deu errado e como foi resolvido.)

## Conclusão

(Escrever o que foi aprendido sobre IaC, orquestração, autocura e escalabilidade.)
