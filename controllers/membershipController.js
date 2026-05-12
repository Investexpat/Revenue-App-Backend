const Membership = require("../models/Membership");

const createMembership = async (req, res) => {
  try {
    const { date, name, memberships, notes } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }
    const membership = await Membership.create({
      userId: req.user.userId,
      date: date ? new Date(date) : new Date(),
      name,
      memberships: memberships || 0,
      notes,
    });
    res.status(201).json({ message: "Membership created", membership });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const getMemberships = async (req, res) => {
  try {
    const query = {};
    if (req.user.role === "admin") {
      if (req.query.userId) query.userId = req.query.userId;
    } else {
      query.userId = req.user.userId;
    }

    const memberships = await Membership.find(query).sort({ createdAt: -1 });

    let filtered = memberships;
    if (req.query.year || req.query.month) {
      filtered = memberships.filter((m) => {
        const ref = new Date(m.date || m.createdAt);
        const y = ref.getFullYear().toString();
        const mo = (ref.getMonth() + 1).toString();
        if (req.query.year && req.query.year !== y) return false;
        if (req.query.month && req.query.month !== mo) return false;
        return true;
      });
    }

    res.json(filtered);
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const updateMembership = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, name, memberships, notes } = req.body;
    const query =
      req.user.role === "admin"
        ? { _id: id }
        : { _id: id, userId: req.user.userId };

    const membership = await Membership.findOneAndUpdate(
      query,
      { ...(date ? { date: new Date(date) } : {}), name, memberships: memberships || 0, notes },
      { new: true },
    );

    if (!membership) {
      return res.status(404).json({ message: "Membership not found" });
    }
    res.json({ message: "Membership updated", membership });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const deleteMembership = async (req, res) => {
  try {
    const { id } = req.params;
    const query =
      req.user.role === "admin"
        ? { _id: id }
        : { _id: id, userId: req.user.userId };

    const membership = await Membership.findOneAndDelete(query);
    if (!membership) {
      return res.status(404).json({ message: "Membership not found" });
    }
    res.json({ message: "Membership deleted" });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  createMembership,
  getMemberships,
  updateMembership,
  deleteMembership,
};
