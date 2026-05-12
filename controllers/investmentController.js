const Investment = require("../models/Investment");

const calculateAgioCharge = (investedAssets, agioPercent) => {
  return (Number(investedAssets) * Number(agioPercent)) / 100;
};

const calculateSavingAgioCharge = (savingPlans, savingPlansPercent) => {
  return (Number(savingPlans) * Number(savingPlansPercent)) / 100;
};

const calculateManagementFeeQuarter = (investedAssets, savingPlans, managementFee) => {
  return ((Number(investedAssets) + Number(savingPlans)) * Number(managementFee)) / 100 / 4;
};

const createInvestment = async (req, res) => {
  try {
    const { date, name, investedAssets, agioPercent, savingPlans, savingPlansPercent, managementFee, notes } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const agioCharge = calculateAgioCharge(investedAssets || 0, agioPercent || 0);
    const savingAgioCharge = calculateSavingAgioCharge(savingPlans || 0, savingPlansPercent || 0);
    const mgtFeeQuarter = calculateManagementFeeQuarter(investedAssets || 0, savingPlans || 0, managementFee || 0);

    const investment = await Investment.create({
      userId: req.user.userId,
      date: date ? new Date(date) : new Date(),
      name,
      investedAssets: investedAssets || 0,
      agioPercent: agioPercent || 0,
      agioCharge,
      savingPlans: savingPlans || 0,
      savingPlansPercent: savingPlansPercent || 0,
      savingAgioCharge,
      managementFee: managementFee || 0,
      managementFeeQuarter: mgtFeeQuarter,
      notes,
    });

    res.status(201).json({
      message: "Investment created",
      investment,
    });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const getInvestments = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'admin') {
      if (req.query.userId) {
        query.userId = req.query.userId;
      }
    } else {
      query.userId = req.user.userId;
    }

    const investments = await Investment.find(query).sort({ createdAt: -1 });
    
    let filtered = investments;
    
    if (req.query.year || req.query.month) {
      filtered = investments.filter(inv => {
        const ref = new Date(inv.date || inv.createdAt);
        const invYear = ref.getFullYear().toString();
        const invMonth = (ref.getMonth() + 1).toString();
        
        if (req.query.year && req.query.year !== invYear) return false;
        if (req.query.month && req.query.month !== invMonth) return false;
        return true;
      });
    }
    
    res.json(filtered);
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const updateInvestment = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, name, investedAssets, agioPercent, savingPlans, savingPlansPercent, managementFee, status, notes } = req.body;

    const agioCharge = calculateAgioCharge(investedAssets || 0, agioPercent || 0);
    const savingAgioCharge = calculateSavingAgioCharge(savingPlans || 0, savingPlansPercent || 0);
    const mgtFeeQuarter = calculateManagementFeeQuarter(investedAssets || 0, savingPlans || 0, managementFee || 0);

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const investment = await Investment.findOneAndUpdate(
      query,
      {
        ...(date ? { date: new Date(date) } : {}),
        name,
        investedAssets: investedAssets || 0,
        agioPercent: agioPercent || 0,
        agioCharge,
        savingPlans: savingPlans || 0,
        savingPlansPercent: savingPlansPercent || 0,
        savingAgioCharge,
        managementFee: managementFee || 0,
        managementFeeQuarter: mgtFeeQuarter,
        status,
        notes,
      },
      { new: true }
    );

    if (!investment) {
      return res.status(404).json({ message: "Investment not found" });
    }

    res.json({ message: "Investment updated", investment });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const deleteInvestment = async (req, res) => {
  try {
    const { id } = req.params;

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const investment = await Investment.findOneAndDelete(query);

    if (!investment) {
      return res.status(404).json({ message: "Investment not found" });
    }

    res.json({ message: "Investment deleted" });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createInvestment, getInvestments, updateInvestment, deleteInvestment };