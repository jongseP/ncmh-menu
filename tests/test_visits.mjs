// functions/api/visits.js를 Node 내장 sqlite로 D1 흉내 내서 확인
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { onRequest } from "../functions/api/visits.js";

const sql = new DatabaseSync(":memory:");
sql.exec("CREATE TABLE visits (day TEXT PRIMARY KEY, n INTEGER NOT NULL)");
sql.exec("INSERT INTO visits VALUES ('2020-01-01', 5)");
const DB = { prepare: q => ({ bind: (...a) => ({ run: async () => sql.prepare(q).run(...a), first: async () => sql.prepare(q).get(...a) }) }) };
const call = async method => (await onRequest({ request: new Request("http://x/api/visits", { method }), env: { DB } })).json();

assert.deepEqual(await call("GET"), { today: 0, total: 5 });
assert.deepEqual(await call("POST"), { today: 1, total: 6 });
assert.deepEqual(await call("POST"), { today: 2, total: 7 });
assert.deepEqual(await call("GET"), { today: 2, total: 7 });
console.log("ok");
