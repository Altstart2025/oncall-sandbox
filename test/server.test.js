import assert from "node:assert/strict";
import { test, after } from "node:test";
import http from "node:http";
import { handler } from "../src/server.js";

const srv = http.createServer(handler);
await new Promise((resolve) => srv.listen(0, resolve));
const { port } = srv.address();

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:${port}${path}`, (res) => {
      let raw = "";
      res.on("data", (chunk) => { raw += chunk; });
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) });
        } catch (e) {
          reject(e);
        }
      });
    }).on("error", reject);
  });
}

after(() => srv.close());

test("GET / returns {ok:true}", async () => {
  const { status, body } = await get("/");
  assert.equal(status, 200);
  assert.deepEqual(body, { ok: true });
});

test("GET /version returns 200 with a version key", async () => {
  const { status, body } = await get("/version");
  assert.equal(status, 200);
  assert.ok("version" in body);
});
