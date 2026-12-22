import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { AppEnv } from "./poc-join.js";

// ADR 0014: the instance serves the web client at its own origin. The files are read once at start into
// memory and served by exact path, so no request path ever reaches the file system.

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  // Background blur (ADR 0016): the MediaPipe runtime and the segmentation model under media/.
  ".wasm": "application/wasm",
  ".tflite": "application/octet-stream",
};

// F06-04: compressed once at load. Images and fonts are already compressed; the model barely shrinks.
const COMPRESSIBLE = new Set([".html", ".js", ".css", ".svg", ".json", ".webmanifest", ".txt", ".wasm"]);

const IMMUTABLE = "public, max-age=31536000, immutable";
// Vite names built assets `name-<hash>.ext` under assets/.
const HASHED = /^\/assets\/[^/]+-[A-Za-z0-9_-]{8,}\.[a-z0-9]+$/;

interface WebFile {
  body: Buffer;
  /** Present only when it is smaller than `body`. */
  gzip?: Buffer;
  type: string;
  cache: string;
}

/** The LiveKit origin the page may open: wss on a public host, ws only on loopback for development. */
export function liveKitConnect(env: AppEnv): string | undefined {
  try {
    const url = new URL(env.LIVEKIT_URL ?? "");
    const loopback = url.hostname === "127.0.0.1" || url.hostname === "localhost";
    if (url.protocol !== "wss:" && !(url.protocol === "ws:" && loopback)) return undefined;
    return `${url.protocol}//${url.host}`;
  } catch {
    return undefined;
  }
}

export function webClientCsp(env: AppEnv): string {
  const livekit = liveKitConnect(env);
  return [
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval'",
    // ADR 0026: hash of an empty <style>; Fluent/Griffel fills it through CSSOM insertRule.
    "style-src 'self' 'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='",
    `connect-src 'self'${livekit ? ` ${livekit}` : ""}`,
    "media-src 'self' blob: mediastream:",
    "img-src 'self' blob: data:",
    // ADR 0027: the PWA manifest and its service worker come only from this origin.
    "manifest-src 'self'",
    "worker-src 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join("; ");
}

/** Whether `Accept-Encoding` allows gzip: named with q above 0, or covered by `*`. */
function acceptsGzip(header: string | string[] | undefined): boolean {
  const weights = new Map<string, number>();
  for (const part of String(header ?? "").split(",")) {
    const [name = "", ...params] = part.split(";").map((piece) => piece.trim().toLowerCase());
    const q = params.find((piece) => piece.startsWith("q="));
    weights.set(name, q === undefined ? 1 : Number(q.slice(2)));
  }
  return (weights.get("gzip") ?? weights.get("*") ?? 0) > 0;
}

function sendFile(request: FastifyRequest, reply: FastifyReply, headers: Record<string, string>, file: WebFile): FastifyReply {
  reply.headers(headers).header("cache-control", file.cache).type(file.type);
  if (file.gzip === undefined) return reply.send(file.body);
  // CORS already set `Vary: Origin`; both must reach the caches in between.
  const vary = reply.getHeader("vary");
  reply.header("vary", vary === undefined ? "Accept-Encoding" : `${String(vary)}, Accept-Encoding`);
  if (!acceptsGzip(request.headers["accept-encoding"])) return reply.send(file.body);
  return reply.header("content-encoding", "gzip").send(file.gzip);
}

function loadFiles(root: string): Map<string, WebFile> {
  const files = new Map<string, WebFile>();
  for (const entry of readdirSync(root, { recursive: true })) {
    const relative = String(entry).split(path.sep).join("/");
    const full = path.join(root, relative);
    if (!statSync(full).isFile()) continue;
    const extension = path.extname(relative).toLowerCase();
    const type = TYPES[extension];
    if (type === undefined) continue;
    const route = `/${relative}`;
    const file: WebFile = { body: readFileSync(full), type, cache: HASHED.test(route) ? IMMUTABLE : "no-cache" };
    if (COMPRESSIBLE.has(extension)) {
      const gzip = gzipSync(file.body, { level: 9 });
      if (gzip.length < file.body.length) file.gzip = gzip;
    }
    files.set(route, file);
  }
  return files;
}

/** Registers the web client when `root` holds a built index.html. Without it the API runs as before. */
export function registerWebClient(app: FastifyInstance, env: AppEnv, root: string | undefined): boolean {
  if (root === undefined || !existsSync(path.join(root, "index.html"))) return false;
  const files = loadFiles(root);
  const index = files.get("/index.html");
  if (index === undefined) return false;
  files.delete("/index.html");
  const headers = {
    "content-security-policy": webClientCsp(env),
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
  };
  const page = { ...index, cache: "no-store" };

  for (const [route, file] of files) {
    if (route.startsWith("/api/") || route.startsWith("/convite/") || route.startsWith("/health/")) continue;
    app.get(route, async (request, reply) => sendFile(request, reply, headers, file));
  }
  app.get("/", async (request, reply) => sendFile(request, reply, headers, page));

  // Any other page path opens the client. /api and /health keep the plain JSON 404 the client reads as an outdated API.
  app.setNotFoundHandler(async (request, reply) => {
    const pathname = request.url.split("?")[0] ?? "";
    const apiPath = pathname === "/api" || pathname.startsWith("/api/") || pathname.startsWith("/health/");
    if ((request.method === "GET" || request.method === "HEAD") && !apiPath && !path.extname(pathname)) {
      return sendFile(request, reply.code(200), headers, page);
    }
    return reply.code(404).send({ message: `Route ${request.method}:${pathname} not found`, error: "Not Found", statusCode: 404 });
  });
  return true;
}
