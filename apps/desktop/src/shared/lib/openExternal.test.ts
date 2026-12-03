import assert from "node:assert/strict";
import test from "node:test";

import { isExternalAppHref, isNovaMailAppUrl } from "./openExternal.ts";

test("isExternalAppHref flags http(s)/mailto/tel and dangerous schemes", () => {
  assert.equal(isExternalAppHref("https://example.com/path"), true);
  assert.equal(isExternalAppHref("http://example.com"), true);
  assert.equal(isExternalAppHref("mailto:a@b.de"), true);
  assert.equal(isExternalAppHref("tel:+491234"), true);
  assert.equal(isExternalAppHref("javascript:alert(1)"), true);
  assert.equal(isExternalAppHref("data:text/html,hi"), true);
});

test("isExternalAppHref leaves in-app and hash links alone", () => {
  assert.equal(isExternalAppHref("#section"), false);
  assert.equal(isExternalAppHref(""), false);
  assert.equal(isExternalAppHref(null), false);
  assert.equal(isExternalAppHref("https://localhost/index.html"), false);
  assert.equal(isExternalAppHref("http://127.0.0.1:1420/"), false);
  assert.equal(isExternalAppHref("https://tauri.localhost/"), false);
});

test("isNovaMailAppUrl recognizes shell hosts", () => {
  assert.equal(isNovaMailAppUrl(new URL("https://localhost/x")), true);
  assert.equal(isNovaMailAppUrl(new URL("http://asset.localhost/blob")), true);
  assert.equal(isNovaMailAppUrl(new URL("https://news.example/")), false);
});
