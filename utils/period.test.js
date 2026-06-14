const test = require("node:test");
const assert = require("node:assert/strict");

const {
  deriveStoredPeriod,
  getRecordPeriod,
  matchesPeriod,
} = require("./period");

test("deriveStoredPeriod falls back to date when year and month are omitted", () => {
  const period = deriveStoredPeriod({ date: "2026-05-14" });

  assert.deepEqual(period, { year: "2026", month: "5" });
});

test("deriveStoredPeriod preserves explicit year and month values", () => {
  const period = deriveStoredPeriod({
    date: "2026-05-14",
    year: "2024",
    month: "11",
  });

  assert.deepEqual(period, { year: "2024", month: "11" });
});

test("getRecordPeriod prefers stored year and month over date", () => {
  const period = getRecordPeriod({
    date: new Date("2026-05-14T00:00:00.000Z"),
    year: "2023",
    month: "9",
  });

  assert.deepEqual(period, { year: "2023", month: "9" });
});

test("matchesPeriod filters records by explicit stored period", () => {
  const record = {
    date: new Date("2026-05-14T00:00:00.000Z"),
    year: "2024",
    month: "7",
  };

  assert.equal(matchesPeriod(record, { year: "2024", month: "7" }), true);
  assert.equal(matchesPeriod(record, { year: "2026", month: "7" }), false);
  assert.equal(matchesPeriod(record, { year: "2024", month: "8" }), false);
});
