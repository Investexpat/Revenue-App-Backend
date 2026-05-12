const Loan = require("../models/Loan");

const calculateCommission = (amount, bagPercent) => {
  return (Number(amount) * Number(bagPercent)) / 100;
};

const createLoan = async (req, res) => {
  try {
    const { date, name, amount, bagPercent, notes } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const commission = calculateCommission(amount || 0, bagPercent || 0);

    const loan = await Loan.create({
      userId: req.user.userId,
      date: date ? new Date(date) : new Date(),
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
    console.error(err); res.status(500).json({ message: "Internal server error" });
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
        const ref = new Date(loan.date || loan.createdAt);
        const loanYear = ref.getFullYear().toString();
        const loanMonth = (ref.getMonth() + 1).toString();

        if (req.query.year && req.query.year !== loanYear) return false;
        if (req.query.month && req.query.month !== loanMonth) return false;
        return true;
      });
    }
    
    res.json(filtered);
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const updateLoan = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, name, amount, bagPercent, status, notes } = req.body;

    const commission = calculateCommission(amount || 0, bagPercent || 0);

    const query = req.user.role === 'admin'
      ? { _id: id }
      : { _id: id, userId: req.user.userId };

    const loan = await Loan.findOneAndUpdate(
      query,
      {
        ...(date ? { date: new Date(date) } : {}),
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
    console.error(err); res.status(500).json({ message: "Internal server error" });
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
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createLoan, getLoans, updateLoan, deleteLoan };