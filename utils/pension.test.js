const test = require("node:test");
const assert = require("node:assert/strict");

const { calculatePensionMetrics } = require("./pension");

test("calculatePensionMetrics derives BWS and commission for monthly contributions", () => {
  const result = calculatePensionMetrics({ amount: 200, years: 25, period: "monthly" });

  assert.deepEqual(result, { bws: 60000, commission: 3000 });
});

test("calculatePensionMetrics derives BWS and commission for yearly contributions", () => {
  const result = calculatePensionMetrics({ amount: 1000, years: 10, period: "yearly" });

  assert.deepEqual(result, { bws: 10000, commission: 500 });
});
