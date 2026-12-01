const Forecast = require('../models/Forecast');
const User = require('../models/User');

const THIRD_PARTY_FEE_RATE = 0.1;
const MAX_LIMIT = 200;

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const toIso = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const roundMoney = (value) => Math.round(value * 100) / 100;

const getPayments = async (req, res) => {
  try {
    const from = parseDate(req.query.from);
    const to = parseDate(req.query.to);

    if (req.query.from && !from) {
      return res.status(400).json({ message: 'Invalid from date' });
    }
    if (req.query.to && !to) {
      return res.status(400).json({ message: 'Invalid to date' });
    }
    if (from && to && from > to) {
      return res.status(400).json({ message: 'from must be before to' });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const clauses = [
      {
        $or: [
          { actualRevenue: { $gt: 0 } },
          { status: { $in: ['refunded', 'cancelled'] } },
        ],
      },
    ];

    if (from || to) {
      const dateCondition = {};
      if (from) dateCondition.$gte = from;
      if (to) dateCondition.$lte = to;

      clauses.push({
        $or: [
          { date: dateCondition },
          {
            $and: [
              { $or: [{ date: { $exists: false } }, { date: null }] },
              { createdAt: dateCondition },
            ],
          },
        ],
      });
    }

    const filter = clauses.length === 1 ? clauses[0] : { $and: clauses };

    const [total, forecasts] = await Promise.all([
      Forecast.countDocuments(filter),
      Forecast.find(filter)
        .sort({ date: 1, createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const userIds = [...new Set(forecasts.map((forecast) => forecast.userId).filter(Boolean))];
    const users = userIds.length
      ? await User.find({ userId: { $in: userIds } }, 'userId name commission').lean()
      : [];
    const userMap = new Map(users.map((user) => [user.userId, user]));

    const data = forecasts.map((forecast) => {
      const user = userMap.get(forecast.userId);
      const grossRevenue = Number(forecast.actualRevenue) || 0;
      const thirdPartyFee = roundMoney(grossRevenue * THIRD_PARTY_FEE_RATE);
      const netRevenue = roundMoney(grossRevenue - thirdPartyFee);
      const commissionPct = Number(user?.commission) || 0;
      const advisorPayout = roundMoney(netRevenue * (commissionPct / 100));
      const investExpatShare = roundMoney(netRevenue - advisorPayout);

      return {
        payment_id: String(forecast._id),
        payment_date: toIso(forecast.date || forecast.createdAt),
        amount: grossRevenue,
        currency: forecast.currency || 'EUR',
        status: forecast.status || 'paid',
        aiva_contact_id: forecast.aivaContactId || null,
        aiva_opportunity_id: forecast.aivaOpportunityId || null,
        advisor: forecast.advisor || user?.name || null,
        advisor_user_id: forecast.userId || null,
        advisor_commission_pct: user ? commissionPct : null,
        revenue_type: forecast.revenueType || null,
        advising_on: forecast.advisingOn || null,
        original_payment_id: forecast.originalPaymentId || null,
        gross_revenue: grossRevenue,
        third_party_fee: thirdPartyFee,
        net_revenue: netRevenue,
        invest_expat_share: user ? investExpatShare : null,
        advisor_payout: user ? advisorPayout : null,
        created_at: toIso(forecast.createdAt),
        updated_at: toIso(forecast.updatedAt),
      };
    });

    res.json({
      data,
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
        has_next: page * limit < total,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getPayments };
