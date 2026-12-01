import { test } from "node:test";
import assert from "node:assert/strict";
import { classify, matches } from "../src/classify.js";
test("classifies recognized document content and leaves unknowns for review", () => {
  assert.equal(classify("PASSPORT United States"), "Identity");
  assert.equal(classify("Employment Authorization Card"), "Immigration");
  assert.equal(classify("Automobile insurance policy number"), "Insurance");
  assert.equal(classify("Bank statement October"), "Financial");
  assert.equal(classify("holiday with friends"), "Other");
});
test("search matches multiple terms across fields without interpreting markup", () => {
  const d = {
    name: "Travel document",
    category: "Identity",
    text: "Alex Morgan PASSPORT",
    notes: "Renew in 2031",
  };
  assert.equal(matches(d, "passport alex"), true);
  assert.equal(matches(d, "identity 2031"), true);
  assert.equal(matches(d, "passport jamie"), false);
  assert.equal(matches(d, "<script>"), false);
});
