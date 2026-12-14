// src/js/logger.js
const crypto = require("crypto");

const CAMPOS_SENSIVEIS = new Set([
  "senha",
  "password",
  "pass",
  "token",
  "authorization",
  "cookie",
  "cpf",
  "cnpj",
  "cartao",
  "card",
  "cvv",
  "email",
  "payload",
  "body",
]);

function mascararValor(valor, chave = "") {
  if (CAMPOS_SENSIVEIS.has(String(chave).toLowerCase())) {
    return "[REDACTED]";
  }

  if (Array.isArray(valor)) {
    return valor.map((item) => mascararValor(item, chave));
  }

  if (valor !== null && typeof valor === "object") {
    const copia = {};
    for (const [k, v] of Object.entries(valor)) {
      copia[k] = mascararValor(v, k);
    }
    return copia;
  }

  return valor;
}

function gerarTraceId() {
  return crypto.randomUUID().slice(0, 8);
}

function escreverLog({ level = "INFO", action, error_code = null, message, trace_id, extra = {} }) {
  const extraSanitizado = mascararValor(extra);

  const registro = {
    timestamp: new Date().toISOString(),
    level,
    action,
    trace_id: trace_id || gerarTraceId(),
    error_code,
    message,
    ...(extraSanitizado && typeof extraSanitizado === "object" ? extraSanitizado : {}),
  };

  console.log(JSON.stringify(registro));
}

module.exports = { escreverLog, gerarTraceId };
