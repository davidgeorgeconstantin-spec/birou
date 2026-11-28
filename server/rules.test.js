import assert from "node:assert/strict";
import test from "node:test";
import { canTransition, validateTicket } from "./rules.js";

test("a closed ticket can only be reopened", () => {
  assert.equal(canTransition("closed", "open"), true);
  assert.equal(canTransition("closed", "waiting"), false);
  assert.equal(canTransition("open", "closed"), true);
});

test("ticket needs a real title", () => {
  assert.equal(validateTicket({ title: "Site-ul nu încarcă", requester: "Ion" }), null);
  assert.match(validateTicket({ title: "bug", requester: "Ion" }), /Titlul/);
});
