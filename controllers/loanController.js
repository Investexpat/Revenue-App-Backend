const Loan = require("../models/Loan");

const calculateCommission = (amount, bagPercent) => {
  return (Number(amount) * Number(bagPercent)) / 100;
};

const createLoan = async (req, res) => {
  try {
    const { name, amount, bagPercent, notes } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const commission = calculateCommission(amount || 0, bagPercent || 0);

    const loan = await Loan.create({
      userId: req.user.userId,
      name,
      amount: amount || 0,
      bagPercent: bagPercent || 0,
      commission,
      notes,
    });

    res.status(201).json({
      message: "Loan created",
      loan,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getLoans = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'admin') {
      if (req.query.userId) {
        query.userId = req.query.userId;
      }
    } else {
      query.userId = req.user.userId;
    }

    const loans = await Loan.find(query).sort({ createdAt: -1 });
    
    let filtered = loans;
    
    if (req.query.year || req.query.month) {
      filtered = loans.filter(loan => {
        const created = new Date(loan.createdAt);
        const loanYear = created.getFullYear().toString();
        const loanMonth = (created.getMonth() + 1).toString();
        
        if (req.query.year && req.query.year !== loanYear) return false;
        if (req.query.month && req.query.month !== loanMonth) return false;
        return true;
      });
    }
    
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateLoan = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, amount, bagPercent, status, notes } = req.body;

    const commission = calculateCommission(amount || 0, bagPercent || 0);

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const loan = await Loan.findOneAndUpdate(
      query,
      {
        name,
        amount: amount || 0,
        bagPercent: bagPercent || 0,
        commission,
        status,
        notes,
      },
      { new: true }
    );

    if (!loan) {
      return res.status(404).json({ message: "Loan not found" });
    }

    res.json({ message: "Loan updated", loan });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteLoan = async (req, res) => {
  try {
    const { id } = req.params;

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const loan = await Loan.findOneAndDelete(query);

    if (!loan) {
      return res.status(404).json({ message: "Loan not found" });
    }

    res.json({ message: "Loan deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createLoan, getLoans, updateLoan, deleteLoan };