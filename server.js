// server.js
const http = require("http");
const fs = require("fs");
const path = require("path");
const client = require("prom-client");
const { escreverLog, gerarTraceId } = require("./src/js/logger");

const PORTA = 8080;
const PASTA_PUBLICA = path.resolve(__dirname, "src");

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Quantidade total de requisições HTTP",
  labelNames: ["method", "route", "status"],
  registers: [register],
});

const httpRequestErrorsTotal = new client.Counter({
  name: "http_request_errors_total",
  help: "Quantidade total de requisições com erro HTTP (5xx)",
  labelNames: ["method", "route", "status"],
  registers: [register],
});

const httpRequestDurationSeconds = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Tempo de resposta das requisições HTTP em segundos",
  labelNames: ["method", "route", "status"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2],
  registers: [register],
});

const TIPOS_MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

function resolverArquivoPublico(urlBruta) {
  const semQuery = (urlBruta || "/").split("?")[0];
  let decodificada;

  try {
    decodificada = decodeURIComponent(semQuery);
  } catch {
    return null;
  }

  if (decodificada.includes("\0")) {
    return null;
  }

  const alvoRelativo = decodificada === "/" ? "login.html" : decodificada.replace(/^\/+/, "");
  const segmentos = alvoRelativo.split("/").filter(Boolean);

  if (segmentos.some((seg) => seg === "." || seg === "..")) {
    return null;
  }

  const caminhoResolvido = path.resolve(PASTA_PUBLICA, ...segmentos);
  const raizComSeparador = PASTA_PUBLICA.endsWith(path.sep)
    ? PASTA_PUBLICA
    : `${PASTA_PUBLICA}${path.sep}`;

  if (caminhoResolvido !== PASTA_PUBLICA && !caminhoResolvido.startsWith(raizComSeparador)) {
    return null;
  }

  return caminhoResolvido;
}

const server = http.createServer(async (req, res) => {
  const traceId = req.headers["x-trace-id"] || gerarTraceId();
  res.setHeader("X-Trace-Id", traceId);

  // ---------------- Endurecimento DAST: Cabeçalhos de segurança HTTP e diretivas de cache ----------------
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
  );
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  // --------------------------------------------------------------------------------------------

  const fimCronometro = httpRequestDurationSeconds.startTimer();

  res.on("finish", () => {
    const rota = req.url.split("?")[0];
    const status = String(res.statusCode);
    const labels = { method: req.method, route: rota, status };

    httpRequestsTotal.inc(labels);
    fimCronometro(labels);

    if (res.statusCode >= 500) {
      httpRequestErrorsTotal.inc(labels);
    }
  });

  if (req.method === "GET" && req.url === "/metrics") {
    res.writeHead(200, { "Content-Type": register.contentType });
    return res.end(await register.metrics());
  }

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

  // CORREÇÃO: Substituir eval() por cálculo explícito com validação estrita ------------------------
  if (req.method === "GET" && req.url.startsWith("/api/debug-calc")) {
    const urlObj = new URL(req.url, `http://${req.headers.host || `localhost:${PORTA}`}`);
    const a = Number(urlObj.searchParams.get("a") ?? "2");
    const b = Number(urlObj.searchParams.get("b") ?? "21");
    const op = urlObj.searchParams.get("op") || "mul";

    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(
        JSON.stringify({
          erro: "Parâmetros 'a' e 'b' devem ser números válidos",
          trace_id: traceId,
        })
      );
    }

    const operacoes = {
      add: (x, y) => x + y,
      sub: (x, y) => x - y,
      mul: (x, y) => x * y,
      div: (x, y) => {
        if (y === 0) return null;
        return x / y;
      },
    };

    if (!Object.prototype.hasOwnProperty.call(operacoes, op)) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(
        JSON.stringify({
          erro: "Operação inválida. Use: add, sub, mul ou div",
          trace_id: traceId,
        })
      );
    }

    const resultado = operacoes[op](a, b);
    if (resultado === null) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(
        JSON.stringify({
          erro: "Divisão por zero não permitida",
          trace_id: traceId,
        })
      );
    }

    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(
      JSON.stringify({
        a,
        b,
        op,
        resultado,
        trace_id: traceId,
      })
    );
  }
  // -------------------------------------------------------------------------------------------------------------------------------

  const caminhoArquivo = resolverArquivoPublico(req.url);

  if (!caminhoArquivo) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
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

server.listen(PORTA, "0.0.0.0", () => {
  escreverLog({
    level: "INFO",
    action: "startup",
    message: `Servidor mini-loja rodando em http://localhost:${PORTA}`,
  });
});
