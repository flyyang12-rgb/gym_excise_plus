const assert = require("node:assert/strict");
const http = require("node:http");
const path = require("node:path");
const { spawn } = require("node:child_process");
const test = require("node:test");

function startServer() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["server.js"], {
      cwd: path.join(__dirname, ".."),
      env: { ...process.env, PORT: "0" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`server did not start: ${output}`));
    }, 8000);
    child.stdout.on("data", (chunk) => {
      output += chunk;
      const match = output.match(/http:\/\/localhost:(\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve({ child, port: Number(match[1]) });
      }
    });
    child.stderr.on("data", (chunk) => {
      output += chunk;
    });
    child.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`server exited early (${code}): ${output}`));
    });
  });
}

function request(port, requestPath, method = "GET") {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: "127.0.0.1", port, path: requestPath, method }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks),
      }));
    });
    req.on("error", reject);
    req.end();
  });
}

test("server serves local media with real MIME types and survives malformed URLs", async () => {
  const { child, port } = await startServer();
  try {
    const index = await request(port, "/");
    assert.equal(index.status, 200);
    assert.match(index.headers["content-type"], /text\/html/);

    const gif = await request(port, "/exercise-media/0001-2gPfomN.gif");
    assert.equal(gif.status, 200);
    assert.equal(gif.headers["content-type"], "image/gif");
    assert.match(gif.body.subarray(0, 6).toString(), /^GIF8[79]a$/);

    const malformed = await request(port, "/%E0%A4%A");
    assert.equal(malformed.status, 400);

    const stillAlive = await request(port, "/style.css");
    assert.equal(stillAlive.status, 200);
    assert.match(stillAlive.headers["content-type"], /text\/css/);

    // URL 解析会折叠明文的 ../ 和编码后的点号，这里用编码斜杠验证服务端自己的目录校验。
    const traversal = await request(port, "/..%2fpackage.json");
    assert.equal(traversal.status, 403);

    const notFound = await request(port, "/missing-file.js");
    assert.equal(notFound.status, 404);
  } finally {
    child.kill();
  }
});
