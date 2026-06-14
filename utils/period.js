const toPeriodValue = (value) => {
  if (value === undefined || value === null || value === "") return "";
  const numeric = Number(value);
  if (Number.isFinite(numeric)) return String(numeric);
  return String(value).trim();
};

const parseDate = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const fromDate = (value) => {
  const date = parseDate(value);
  if (!date) return { year: "", month: "" };
  return {
    year: String(date.getUTCFullYear()),
    month: String(date.getUTCMonth() + 1),
  };
};

const deriveStoredPeriod = ({ date, year, month }) => {
  const fromInputDate = fromDate(date);
  return {
    year: toPeriodValue(year) || fromInputDate.year,
    month: toPeriodValue(month) || fromInputDate.month,
  };
};

const getRecordPeriod = (record) => {
  if (!record || typeof record !== "object") return { year: "", month: "" };
  return deriveStoredPeriod({
    date: record.date || record.createdAt,
    year: record.year,
    month: record.month,
  });
};

const matchesPeriod = (record, filters = {}) => {
  const yearFilter = toPeriodValue(filters.year);
  const monthFilter = toPeriodValue(filters.month);
  if (!yearFilter && !monthFilter) return true;

  const { year, month } = getRecordPeriod(record);
  if (yearFilter && year !== yearFilter) return false;
  if (monthFilter && month !== monthFilter) return false;
  return true;
};

module.exports = {
  deriveStoredPeriod,
  getRecordPeriod,
  matchesPeriod,
  toPeriodValue,
};
