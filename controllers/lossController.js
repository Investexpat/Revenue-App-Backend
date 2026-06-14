const Loss = require("../models/Loss");
const InsurancePremium = require("../models/InsurancePremium");
const { matchesPeriod } = require("../utils/period");

const createLoss = async (req, res) => {
  try {
    const {
      date,
      name,
      investmentsLoss,
      savingPlansLoss,
      lostMembers,
      stornoCancellations,
      notes,
    } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const loss = await Loss.create({
      userId: req.user.userId,
      date: date ? new Date(date) : new Date(),
      name,
      investmentsLoss: investmentsLoss || 0,
      savingPlansLoss: savingPlansLoss || 0,
      lostMembers: lostMembers || 0,
      stornoCancellations: stornoCancellations || 0,
      notes,
    });

    res.status(201).json({
      message: "Loss record created",
      loss,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getLosses = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === "admin") {
      if (req.query.userId) {
        query.userId = req.query.userId;
      }
    } else {
      query.userId = req.user.userId;
    }

    const losses = await Loss.find(query).sort({ createdAt: -1 });
    const insurancePremiums = await InsurancePremium.find(query);
    const filteredInsurancePremiums = insurancePremiums.filter((ins) =>
      matchesPeriod(ins, req.query),
    );
    const totalPremiums = filteredInsurancePremiums.reduce(
      (sum, ins) => sum + (ins.premiums || 0),
      0,
    );

    const filtered = (req.query.year || req.query.month)
      ? losses.filter((loss) => matchesPeriod(loss, req.query))
      : losses;

    const lossesWithChurn = filtered.map((loss) => ({
      ...loss.toObject(),
      churnRate:
        totalPremiums > 0
          ? ((loss.stornoCancellations || 0) / totalPremiums * 100).toFixed(2)
          : 0,
    }));

    res.json(lossesWithChurn);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateLoss = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      date,
      name,
      investmentsLoss,
      savingPlansLoss,
      lostMembers,
      stornoCancellations,
      status,
      notes,
    } = req.body;

    const query = req.user.role === "admin"
      ? { _id: id }
      : { _id: id, userId: req.user.userId };

    const loss = await Loss.findOneAndUpdate(
      query,
      {
        ...(date ? { date: new Date(date) } : {}),
        name,
        investmentsLoss: investmentsLoss || 0,
        savingPlansLoss: savingPlansLoss || 0,
        lostMembers: lostMembers || 0,
        stornoCancellations: stornoCancellations || 0,
        status,
        notes,
      },
      { new: true },
    );

    if (!loss) {
      return res.status(404).json({ message: "Loss record not found" });
    }

    res.json({ message: "Loss record updated", loss });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteLoss = async (req, res) => {
  try {
    const { id } = req.params;
    const query = req.user.role === "admin"
      ? { _id: id }
      : { _id: id, userId: req.user.userId };

    const loss = await Loss.findOneAndDelete(query);

    if (!loss) {
      return res.status(404).json({ message: "Loss record not found" });
    }

    res.json({ message: "Loss record deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createLoss, getLosses, updateLoss, deleteLoss };
