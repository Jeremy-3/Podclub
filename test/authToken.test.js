import assert from "node:assert/strict";
import test from "node:test";
import { requireAccessToken } from "../src/utils/authToken.js";

test("reads access tokens from direct login responses", () => {
  assert.equal(requireAccessToken({ access_token: "direct-token" }), "direct-token");
});

test("reads access tokens from response envelopes", () => {
  assert.equal(
    requireAccessToken({ success: true, data: { access_token: "enveloped-token" } }),
    "enveloped-token"
  );
});

test("rejects responses without a usable access token", () => {
  assert.throws(
    () => requireAccessToken({ success: true, data: { token: "wrong-field" } }),
    /did not return an access token/
  );
});
