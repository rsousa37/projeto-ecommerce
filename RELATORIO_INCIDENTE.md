Arquitetura e observabilidade: aplicação mini-loja em Node.js (server.js na porta 8080), logs estruturados em JSON com trace_id, exposição de métricas em /metrics 
via prom-client, coleta no Prometheus (miniloja-prometheus, porta 9090) e visualização no Grafana (miniloja-grafana, porta 3000) via Docker Compose.

Incidente de conectividade (context deadline exceeded): descrição do bloqueio inicial no scrape entre o contêiner na rede projeto-ecommerce_default (172.18.0.0/16) e
 o serviço rodando no host, a escuta em 0.0.0.0, o apontamento para o gateway (172.18.0.1:8080) e a liberação da sub-rede Docker no ufw para a porta 8080/tcp.

Painéis e regras de alerta: resumo das cinco métricas visualizadas no Grafana e dos limiares definidos em monitoring/alerts.yml (CPU, taxa de erro e latência p95).
