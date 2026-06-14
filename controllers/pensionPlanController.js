const PensionPlan = require("../models/PensionPlan");
const mongoose = require('mongoose');
const { deriveStoredPeriod, matchesPeriod } = require("../utils/period");

const createPensionPlan = async (req, res) => {
  try {
    const { date, name, amount, year, month, bws, commission, period } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const storedPeriod = deriveStoredPeriod({ date, year, month });

    const pensionPlan = await PensionPlan.create({
      userId: req.user.userId,
      date: date ? new Date(date) : new Date(),
      name,
      amount: amount || 0,
      year: storedPeriod.year,
      month: storedPeriod.month,
      bws: bws || 0,
      commission: commission || 0,
      period: period || 'yearly',
    });

    res.status(201).json({
      message: "Pension plan created",
      pensionPlan,
    });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const getPensionPlans = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'admin') {
      if (req.query.userId) {
        query.userId = req.query.userId;
      }
    } else {
      query.userId = req.user.userId;
    }

    if (req.query.period) {
      query.period = req.query.period;
    }

    const pensionPlans = await PensionPlan.find(query).sort({ createdAt: -1 });
    
    let filtered = pensionPlans;
    
    if (req.query.year || req.query.month) {
      filtered = pensionPlans.filter((plan) => matchesPeriod(plan, req.query));
    }
    
    res.json(filtered);
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const updatePensionPlan = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid plan ID" });
    }

    const { date, name, amount, year, month, bws, commission, period } = req.body;
    const storedPeriod = deriveStoredPeriod({ date, year, month });

    const query = req.user.role === 'admin'
      ? { _id: id }
      : { _id: id, userId: req.user.userId };

    const pensionPlan = await PensionPlan.findOneAndUpdate(
      query,
      {
        ...(date ? { date: new Date(date) } : {}),
        name,
        amount,
        year: storedPeriod.year,
        month: storedPeriod.month,
        bws,
        commission,
        period,
      },
      { new: true }
    );

    if (!pensionPlan) {
      return res.status(404).json({ message: "Pension plan not found" });
    }

    res.json({ message: "Pension plan updated", pensionPlan });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const deletePensionPlan = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid plan ID" });
    }

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const pensionPlan = await PensionPlan.findOneAndDelete(query);

    if (!pensionPlan) {
      return res.status(404).json({ message: "Pension plan not found" });
    }

    res.json({ message: "Pension plan deleted" });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createPensionPlan, getPensionPlans, updatePensionPlan, deletePensionPlan };
