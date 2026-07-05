const Forecast = require("../models/Forecast");
const mongoose = require('mongoose');
const { deriveStoredPeriod, matchesPeriod } = require("../utils/period");

const createForecast = async (req, res) => {
  try {
    const { date, clientName, advisingOn, expectedRevenue, actualRevenue, year, month } = req.body;

    if (!clientName) {
      return res.status(400).json({ message: "Client name is required" });
    }

    const period = deriveStoredPeriod({ date, year, month });

    const forecast = await Forecast.create({
      userId: req.user.userId,
      date: date ? new Date(date) : new Date(),
      clientName,
      advisingOn,
      expectedRevenue: expectedRevenue || 0,
      actualRevenue: actualRevenue || 0,
      year: period.year,
      month: period.month,
    });

    res.status(201).json({
      message: "Forecast created",
      forecast,
    });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const getForecasts = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'admin') {
      if (req.query.userId) {
        query.userId = req.query.userId;
      }
    } else {
      query.userId = req.user.userId;
    }

    const forecasts = await Forecast.find(query).sort({
  date: 1,
  createdAt: 1,
});
    
    let filtered = forecasts;
    
    if (req.query.year || req.query.month) {
      filtered = forecasts.filter((forecast) => matchesPeriod(forecast, req.query));
    }
    
    res.json(filtered);
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const updateForecast = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid forecast ID" });
    }

    const { date, clientName, advisingOn, expectedRevenue, actualRevenue, year, month } = req.body;
    const period = deriveStoredPeriod({ date, year, month });

    const query = req.user.role === 'admin'
      ? { _id: id }
      : { _id: id, userId: req.user.userId };

    const forecast = await Forecast.findOneAndUpdate(
      query,
      {
        ...(date ? { date: new Date(date) } : {}),
        clientName,
        advisingOn,
        expectedRevenue,
        actualRevenue,
        year: period.year,
        month: period.month,
      },
      { new: true }
    );

    if (!forecast) {
      return res.status(404).json({ message: "Forecast not found" });
    }

    res.json({ message: "Forecast updated", forecast });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const deleteForecast = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid forecast ID" });
    }

    const query = req.user.role === 'admin' 
      ? { _id: id } 
      : { _id: id, userId: req.user.userId };

    const forecast = await Forecast.findOneAndDelete(query);

    if (!forecast) {
      return res.status(404).json({ message: "Forecast not found" });
    }

    res.json({ message: "Forecast deleted" });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createForecast, getForecasts, updateForecast, deleteForecast };
