import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("../client/node_modules/typescript/lib/typescript.js");
const reducerSource = fs.readFileSync(
  new URL("../client/src/components/game/reducers.ts", import.meta.url),
  "utf8"
);
const compiled = ts.transpile(reducerSource, {
  module: ts.ModuleKind.CommonJS,
  target: ts.ScriptTarget.ES2022
});
const exports = {};
new Function("exports", compiled)(exports);

const markers = {
  options: { e4: { background: "green" } },
  lastMove: { e2: { background: "gold" } },
  rightClicked: { a1: { backgroundColor: "red" } },
  check: { e8: { background: "orange" } }
};

const afterLiveSync = exports.squareReducer(markers, {
  lastMove: undefined,
  check: undefined
});

assert.deepEqual(afterLiveSync.lastMove, {}, "missing live last-move state must clear to an empty map");
assert.deepEqual(afterLiveSync.check, {}, "missing check state must clear to an empty map");
assert.deepEqual(Object.keys(afterLiveSync.check), [], "rendering may enumerate the cleared check map");
assert.deepEqual(afterLiveSync.options, markers.options, "partial updates must retain legal-move highlights");
assert.deepEqual(afterLiveSync.rightClicked, markers.rightClicked, "partial updates must retain user markers");

const afterSelection = exports.squareReducer(afterLiveSync, {
  options: { d4: { background: "green" } }
});
assert.deepEqual(afterSelection.options, { d4: { background: "green" } });
assert.deepEqual(afterSelection.lastMove, {});
assert.deepEqual(afterSelection.check, {});
assert.deepEqual(afterSelection.rightClicked, markers.rightClicked);

console.log("Live square-state contract passed: undefined update maps normalize safely and partial updates preserve other markers.");
