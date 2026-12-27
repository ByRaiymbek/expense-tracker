import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
process.env.STORAGE = "memory";
const { default: app } = await import("../src/app.js");
test("Array storage: CRUD, references and pagination", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  async function request(method, path, status, body) {
    const r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    assert.equal(r.status, status);
    if (status === 204) return assert.equal(await r.text(), "");
    const data = await r.json();
    if (status === 201)
      assert.equal(r.headers.get("location"), "/api/" + path + "/" + data.id);
    return data;
  }
  const c = await request("POST", "categories", 201, { name: "Travel" });
  await request("POST", "categories", 409, { name: "Travel" });
  const body = {
    title: "Train",
    amount: 10,
    categoryId: c.id,
    date: "2026-12-01",
  };
  const e = await request("POST", "expenses", 201, body);
  await request("PUT", "categories/" + c.id, 200, { name: "Transport" });
  assert.equal(
    (await request("GET", "expenses/" + e.id, 200)).category_name,
    "Transport",
  );
  await request("PUT", "expenses/" + e.id, 200, { ...body, amount: 12 });
  assert.equal(
    (await request("GET", "expenses?limit=1", 200)).data[0].amount,
    "12.00",
  );
  await request("DELETE", "categories/" + c.id, 204);
  assert.equal(
    (await request("GET", "expenses/" + e.id, 200)).category_id,
    null,
  );
  await request("POST", "expenses", 400, body);
  await request("DELETE", "expenses/" + e.id, 204);
  await request("GET", "expenses/" + e.id, 404);
});
