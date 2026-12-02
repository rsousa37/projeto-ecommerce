variable "imagem" {
  description = "Imagem Docker da Mini Loja (construída na Prática 3)"
  type        = string
  default     = "mini-loja:1.0.0"
}

variable "nome_container" {
  description = "Nome do contêiner criado pelo Terraform"
  type        = string
  default     = "mini-loja-terraform"
}

variable "porta_externa" {
  description = "Porta do computador usada para acessar a loja"
  type        = number
  default     = 8081
}
