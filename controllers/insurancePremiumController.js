const InsurancePremium = require("../models/InsurancePremium");

const createInsurancePremium = async (req, res) => {
  try {
    const { name, type, premiums, commission, notes } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: "Name and type are required" });
    }

    const insurancePremium = await InsurancePremium.create({
      userId: req.user.userId,
      name,
      type,
      premiums: premiums || 0,
      commission: commission || 0,
      notes,
    });

    res.status(201).json({
      message: "Insurance premium created",
      insurancePremium,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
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
      filtered = insurancePremiums.filter(ins => {
        const created = new Date(ins.createdAt);
        const insYear = created.getFullYear().toString();
        const insMonth = (created.getMonth() + 1).toString();
        
        if (req.query.year && req.query.year !== insYear) return false;
        if (req.query.month && req.query.month !== insMonth) return false;
        return true;
      });
    }
    
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateInsurancePremium = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, premiums, commission, status, notes } = req.body;

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const insurancePremium = await InsurancePremium.findOneAndUpdate(
      query,
      {
        name,
        type,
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
    res.status(500).json({ message: err.message });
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
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createInsurancePremium, getInsurancePremiums, updateInsurancePremium, deleteInsurancePremium };