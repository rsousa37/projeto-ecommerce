# Terraform da Mini Loja
# Cria um contêiner Docker a partir da imagem construída na Prática 3.

terraform {
  required_version = ">= 1.5"

  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

# Provedor: diz ao Terraform que vai conversar com o Docker do computador
provider "docker" {}

# Recurso: o contêiner da Mini Loja (equivale a um "docker run")
resource "docker_container" "mini_loja" {
  name    = var.nome_container
  image   = var.imagem
  restart = "unless-stopped"

  ports {
    internal = 8080
    external = var.porta_externa
  }
}
