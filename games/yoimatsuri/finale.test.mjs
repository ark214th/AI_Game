import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source = readFileSync(new URL("./finale.js", import.meta.url), "utf8");
const { score, showDuration, skyStart } = new Function(
  "Image",
  "tau",
  "sin",
  "cos",
  source + "\nreturn {score,showDuration,skyStart}",
)(class {}, 2 * Math.PI, Math.sin, Math.cos);
test("進化した装備だけが固有の花火になる", () => {
  for (const ids of [[], [0], [1, 3, 5, 7, 9], [0, 2, 4, 6, 8]]) {
    const list = score(
      Array.from({ length: 10 }, (_, i) => (ids.includes(i) ? 6 : 4)),
    );
    assert.deepEqual(
      list.filter((s) => typeof s.type === "number").map((s) => s.type),
      ids,
    );
    assert.ok(list.every((s) => s.x > 0 && s.x < 1 && s.y > 0 && s.y < 1));
    assert.equal(list.at(-1).type, "crown");
    assert.ok(list.at(-1).t + skyStart + 2 < showDuration);
  }
});
