// server.js
const http = require("http");
const fs = require("fs");
const path = require("path");
const { escreverLog, gerarTraceId } = require("./src/js/logger");

const PORTA = 8080;
const PASTA_PUBLICA = path.join(__dirname, "src");

const TIPOS_MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

const server = http.createServer((req, res) => {
  const traceId = req.headers["x-trace-id"] || gerarTraceId();
  res.setHeader("X-Trace-Id", traceId);

  if (req.method === "POST" && req.url === "/api/checkout") {
    escreverLog({
      level: "INFO",
      action: "checkout",
      trace_id: traceId,
      message: "Iniciando processamento do checkout",
    });

    if (process.env.SIMULAR_DB_TIMEOUT === "true") {
      escreverLog({
        level: "ERROR",
        action: "checkout",
        trace_id: traceId,
        error_code: "DB_TIMEOUT",
        message: "Falha na comunicação",
      });

      res.writeHead(504, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(
        JSON.stringify({
          erro: "Falha na comunicação com o banco de dados",
          trace_id: traceId,
        })
      );
    }

    escreverLog({
      level: "INFO",
      action: "checkout",
      trace_id: traceId,
      message: "Checkout concluído com sucesso",
    });

    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(
      JSON.stringify({
        status: "Pedido confirmado",
        trace_id: traceId,
      })
    );
  }

  const urlLimpa = req.url === "/" ? "/login.html" : req.url.split("?")[0];
  const caminhoArquivo = path.join(PASTA_PUBLICA, urlLimpa);

  if (!caminhoArquivo.startsWith(PASTA_PUBLICA)) {
    res.writeHead(403);
    return res.end("Acesso negado");
  }

  fs.readFile(caminhoArquivo, (err, conteudo) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Arquivo não encontrado");
    }

    const ext = path.extname(caminhoArquivo);
    res.writeHead(200, { "Content-Type": TIPOS_MIME[ext] || "application/octet-stream" });
    res.end(conteudo);
  });
});

server.listen(PORTA, () => {
  escreverLog({
    level: "INFO",
    action: "startup",
    message: `Servidor mini-loja rodando em http://localhost:${PORTA}`,
  });
});
