const http = require("http");
const fs = require("fs");
const path = require("path");
const { handleAiCoachRequest } = require("./ai-coach-handler");

function loadLocalEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;

  const envText = fs.readFileSync(envPath, "utf8");
  envText.split(/\r?\n/).forEach((line) => {
    const cleanLine = line.trim();
    if (!cleanLine || cleanLine.startsWith("#")) return;

    const separatorIndex = cleanLine.indexOf("=");
    if (separatorIndex === -1) return;

    const key = cleanLine.slice(0, separatorIndex).trim();
    const value = cleanLine.slice(separatorIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  });
}

loadLocalEnv();

const port = Number(process.env.PORT || 5500);
const rootDir = __dirname;

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webm": "video/webm",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function serveStatic(req, res) {
  let requestPath;
  try {
    requestPath = decodeURIComponent(new URL(req.url, `http://localhost:${port}`).pathname);
  } catch {
    res.statusCode = 400;
    res.end("Bad request");
    return;
  }

  const filePath = path.join(rootDir, requestPath === "/" ? "index.html" : requestPath);
  const normalizedPath = path.normalize(filePath);
  const insideRoot = normalizedPath === rootDir || normalizedPath.startsWith(rootDir + path.sep);

  if (!insideRoot) {
    res.statusCode = 403;
    res.end("Forbidden");
    return;
  }

  fs.readFile(normalizedPath, (error, content) => {
    if (error) {
      const notFound = error.code === "ENOENT" || error.code === "EISDIR";
      res.statusCode = notFound ? 404 : 500;
      res.end(notFound ? "Not found" : "Server error");
      return;
    }

    const extension = path.extname(normalizedPath).toLowerCase();
    res.setHeader("Content-Type", mimeTypes[extension] || "application/octet-stream");
    res.setHeader(
      "Cache-Control",
      extension === ".html" || extension === ".css" || extension === ".js" ? "no-cache" : "public, max-age=86400",
    );
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/ai-coach")) {
    handleAiCoachRequest(req, res);
    return;
  }

  serveStatic(req, res);
});

server.listen(port, () => {
  const { port: listeningPort } = server.address();
  console.log(`Fitness helper running at http://localhost:${listeningPort}`);
});
