const ClientInvestment = require("../models/ClientInvestment");
const mongoose = require('mongoose');

const createClientInvestment = async (req, res) => {
  try {
    const { name, investedAssets, agioPercent, savingPlans, savingPlansPercent, managementFee } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const num = (value) => parseFloat(value) || 0;
    
    const agioCharge = num(investedAssets) * (num(agioPercent) / 100);
    const savingAgioCharge = num(savingPlans) * (num(savingPlansPercent) / 100);
    const managementFeeQuarter = (num(investedAssets) + num(savingPlans)) * (num(managementFee) / 100 / 4);

    const clientInvestment = await ClientInvestment.create({
      userId: req.user?.userId,
      name,
      investedAssets: num(investedAssets),
      agioPercent: num(agioPercent),
      agioCharge,
      savingPlans: num(savingPlans),
      savingPlansPercent: num(savingPlansPercent),
      savingAgioCharge,
      managementFee: num(managementFee),
      managementFeeQuarter,
    });

    res.status(201).json({
      message: "Client investment created",
      clientInvestment,
    });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const getClientInvestments = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'admin') {
      if (req.query.userId) {
        query.userId = req.query.userId;
      }
    } else {
      query.userId = req.user.userId;
    }

    const clientInvestments = await ClientInvestment.find(query).sort({ createdAt: -1 });
    
    let filtered = clientInvestments;
    
    if (req.query.year || req.query.month) {
      filtered = clientInvestments.filter(inv => {
        const created = new Date(inv.createdAt);
        const invYear = created.getFullYear().toString();
        const invMonth = (created.getMonth() + 1).toString();
        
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

const updateClientInvestment = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid investment ID" });
    }

    const { name, investedAssets, agioPercent, savingPlans, savingPlansPercent, managementFee } = req.body;

    const num = (value) => parseFloat(value) || 0;
    
    const agioCharge = num(investedAssets) * (num(agioPercent) / 100);
    const savingAgioCharge = num(savingPlans) * (num(savingPlansPercent) / 100);
    const managementFeeQuarter = (num(investedAssets) + num(savingPlans)) * (num(managementFee) / 100 / 4);

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const clientInvestment = await ClientInvestment.findOneAndUpdate(
      query,
      {
        name,
        investedAssets: num(investedAssets),
        agioPercent: num(agioPercent),
        agioCharge,
        savingPlans: num(savingPlans),
        savingPlansPercent: num(savingPlansPercent),
        savingAgioCharge,
        managementFee: num(managementFee),
        managementFeeQuarter,
      },
      { new: true }
    );

    if (!clientInvestment) {
      return res.status(404).json({ message: "Client investment not found" });
    }

    res.json({ message: "Client investment updated", clientInvestment });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const deleteClientInvestment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid investment ID" });
    }

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const clientInvestment = await ClientInvestment.findOneAndDelete(query);

    if (!clientInvestment) {
      return res.status(404).json({ message: "Client investment not found" });
    }

    res.json({ message: "Client investment deleted" });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createClientInvestment, getClientInvestments, updateClientInvestment, deleteClientInvestment };