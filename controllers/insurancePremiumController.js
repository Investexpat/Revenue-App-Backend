const InsurancePremium = require("../models/InsurancePremium");
const { deriveStoredPeriod, matchesPeriod } = require("../utils/period");

const createInsurancePremium = async (req, res) => {
  try {
    const { date, name, type, premiums, commission, year, month, notes } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: "Name and type are required" });
    }

    const storedPeriod = deriveStoredPeriod({ date, year, month });

    const insurancePremium = await InsurancePremium.create({
      userId: req.user.userId,
      date: date ? new Date(date) : new Date(),
      name,
      type,
      year: storedPeriod.year,
      month: storedPeriod.month,
      premiums: premiums || 0,
      commission: commission || 0,
      notes,
    });

    res.status(201).json({
      message: "Insurance premium created",
      insurancePremium,
    });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const getInsurancePremiums = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'admin') {
      if (req.query.userId) {
        query.userId = req.query.userId;
      }
    } else {
      query.userId = req.user.userId;
    }

    const insurancePremiums = await InsurancePremium.find(query).sort({ createdAt: -1 });
    
    let filtered = insurancePremiums;
    
    if (req.query.year || req.query.month) {
      filtered = insurancePremiums.filter((ins) => matchesPeriod(ins, req.query));
    }
    
    res.json(filtered);
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const updateInsurancePremium = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, name, type, premiums, commission, year, month, status, notes } = req.body;
    const storedPeriod = deriveStoredPeriod({ date, year, month });

    const query = req.user.role === 'admin'
      ? { _id: id }
      : { _id: id, userId: req.user.userId };

    const insurancePremium = await InsurancePremium.findOneAndUpdate(
      query,
      {
        ...(date ? { date: new Date(date) } : {}),
        name,
        type,
        year: storedPeriod.year,
        month: storedPeriod.month,
        premiums: premiums || 0,
        commission: commission || 0,
        status,
        notes,
      },
      { new: true }
    );

    if (!insurancePremium) {
      return res.status(404).json({ message: "Insurance premium not found" });
    }

    res.json({ message: "Insurance premium updated", insurancePremium });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const deleteInsurancePremium = async (req, res) => {
  try {
    const { id } = req.params;

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const insurancePremium = await InsurancePremium.findOneAndDelete(query);

    if (!insurancePremium) {
      return res.status(404).json({ message: "Insurance premium not found" });
    }

    res.json({ message: "Insurance premium deleted" });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createInsurancePremium, getInsurancePremiums, updateInsurancePremium, deleteInsurancePremium };
