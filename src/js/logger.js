// src/js/logger.js
const crypto = require("crypto");

function gerarTraceId() {
  return crypto.randomUUID().slice(0, 8);
}

function escreverLog({ level = "INFO", action, error_code = null, message, trace_id, extra = {} }) {
  const registro = {
    timestamp: new Date().toISOString(),
    level,
    action,
    trace_id: trace_id || gerarTraceId(),
    error_code,
    message,
    ...extra,
  };

  console.log(JSON.stringify(registro));
}

module.exports = { escreverLog, gerarTraceId };
