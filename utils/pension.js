const toNumber = (value) => Number(value) || 0;

const calculatePensionMetrics = ({ amount, years, period = "monthly" }) => {
  const contribution = toNumber(amount);
  const termYears = toNumber(years);
  const multiplier = period === "yearly" ? 1 : 12;
  const bws = contribution * termYears * multiplier;
  const commission = bws * 0.05;

  return { bws, commission };
};

module.exports = { calculatePensionMetrics };
