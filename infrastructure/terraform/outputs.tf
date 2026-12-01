output "url_da_loja" {
  description = "Endereço para abrir a loja no navegador"
  value       = "http://localhost:${var.porta_externa}/login.html"
}

output "nome_do_container" {
  description = "Nome do contêiner criado"
  value       = docker_container.mini_loja.name
}
