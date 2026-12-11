import { test } from "node:test";
import assert from "node:assert/strict";
import { openCommand } from "../src/utils.js";
import { describe as describeError, year } from "../src/api.js";

const url = "https://example.com/embed/movie/155";

test("macOS opens the default browser, or a named app with -a", () => {
  assert.deepEqual(openCommand(url, undefined, "darwin").args, [url]);
  assert.deepEqual(openCommand(url, "Firefox", "darwin").args, ["-a", "Firefox", url]);
});

test("Linux uses xdg-open by default and runs a named browser directly", () => {
  assert.equal(openCommand(url, undefined, "linux").cmd, "xdg-open");
  const named = openCommand(url, "firefox", "linux");
  assert.equal(named.cmd, "firefox");
  assert.equal(named.wait, false);
});

test("Windows goes through cmd /c start", () => {
  assert.deepEqual(openCommand(url, undefined, "win32").args.slice(0, 2), ["/c", "start"]);
});

test("unknown platforms are rejected", () => {
  assert.throws(() => openCommand(url, undefined, "aix"));
});

test("year copes with missing dates", () => {
  assert.equal(year("2008-07-16"), "2008");
  assert.equal(year(""), "????");
  assert.equal(year(undefined), "????");
});

test("TMDB errors get readable messages", () => {
  assert.match(describeError({ response: { status: 401 } }), /token/);
  assert.match(describeError({ code: "ECONNABORTED", request: {} }), /timed out/);
  assert.match(describeError({ request: {} }), /connection/);
});
