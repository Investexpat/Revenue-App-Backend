const jwt = require('jsonwebtoken');
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateUserId = require("../utils/generateUserId");

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, commission } = req.body;

    if (!name || !password) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    const userId = await generateUserId();
    const hashedPassword = await bcrypt.hash(password, 10);

    const isAdminCreator = req.user && req.user.role === "admin";
    const userRole = isAdminCreator && role ? role : "user";
    const commissionValue = isAdminCreator && commission !== undefined && commission !== null && commission !== ""
      ? Math.min(100, Math.max(0, Number(commission) || 0))
      : 0;

    const newUser = await User.create({
      userId,
      email,
      name,
      password: hashedPassword,
      role: userRole,
      commission: commissionValue,
      createdBy: req.user?.id,
    });

    if (isAdminCreator && email) {
      try {
        const token = crypto.randomBytes(32).toString("hex");

        await PasswordReveal.create({
          token,
          email,
          plainPassword: password,
        });

        await sendNewUserEmail({ to: email, name, token });
      } catch (mailErr) {
        console.error("Failed to send welcome email:", mailErr.message);
      }
    }

    res.status(201).json({
      message: "User created",
      userId: newUser.userId,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      commission: newUser.commission,
    });

  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ message: "identifier and password are required" });
    }

    const user = await User.findOne({
      $or: [{ userId: identifier }, { email: identifier }]
    });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = require('jsonwebtoken').sign(
      { id: user._id, userId: user.userId, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        userId: user.userId,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { userId, role } = req.body;

    if (!userId || !role) {
      return res.status(400).json({ message: "userId and role are required" });
    }

    const updatedUser = await User.findOneAndUpdate(
      { userId },
      { role },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User role updated",
      userId: updatedUser.userId,
      name: updatedUser.name,
      role: updatedUser.role,
    });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, role, commission } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    const update = {};
    if (typeof name === "string" && name.trim()) update.name = name.trim();
    if (typeof email === "string") update.email = email.trim().toLowerCase();
    if (typeof role === "string" && role) update.role = role;
    if (commission !== undefined && commission !== null && commission !== "") {
      const parsed = Number(commission);
      if (Number.isFinite(parsed)) update.commission = Math.min(100, Math.max(0, parsed));
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const updatedUser = await User.findOneAndUpdate(
      { userId },
      update,
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User updated",
      user: updatedUser,
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Email already in use" });
    }
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    const deletedUser = await User.findOneAndDelete({ userId });

    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User deleted successfully",
      userId: deletedUser.userId,
      name: deletedUser.name,
    });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.user.userId }, '-password');
    if (!user) {
      return res.status(401).json({ message: "User not found", code: "USER_NOT_FOUND" });
    }
    res.json({
      userId: user.userId,
      email: user.email,
      name: user.name,
      role: user.role,
      commission: user.commission,
    });
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
  }
};

const crypto = require("crypto");
const PasswordResetOtp = require("../models/PasswordResetOtp");
const PasswordReveal = require("../models/PasswordReveal");
const { sendOtpEmail, sendNewUserEmail } = require("../utils/mailer");

const requestPasswordResetOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.json({ message: "If an account with that email exists, a verification code has been sent." });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    await PasswordResetOtp.create({
      email: email.toLowerCase().trim(),
      hashedOtp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    try {
      await sendOtpEmail({ to: email, otp });
    } catch (mailErr) {
      console.error("Failed to send OTP email:", mailErr.message);
      return res.status(500).json({ message: "Failed to send verification code. Please try again." });
    }

    res.json({ message: "If an account with that email exists, a verification code has been sent." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const verifyPasswordResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and verification code are required" });
    }

    const record = await PasswordResetOtp.findOne({
      email: email.toLowerCase().trim(),
      consumed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({ message: "Invalid or expired verification code" });
    }

    if (record.attempts >= record.maxAttempts) {
      record.consumed = true;
      await record.save();
      return res.status(400).json({ message: "Too many attempts. Please request a new code." });
    }

    const hashedInput = crypto.createHash("sha256").update(otp).digest("hex");

    if (record.hashedOtp !== hashedInput) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ message: "Invalid verification code" });
    }

    record.consumed = true;
    await record.save();

    const resetToken = jwt.sign(
      { purpose: "password-reset", email: email.toLowerCase().trim() },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    );

    res.json({ message: "Code verified", resetToken });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const resetPasswordWithOtp = async (req, res) => {
  try {
    const { resetToken, email, newPassword } = req.body;

    if (!resetToken || !email || !newPassword) {
      return res.status(400).json({ message: "Reset token, email, and new password are required" });
    }

    let decoded;
    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    if (decoded.purpose !== "password-reset" || decoded.email !== email.toLowerCase().trim()) {
      return res.status(400).json({ message: "Invalid reset token" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await User.findOneAndUpdate({ email: email.toLowerCase().trim() }, { password: hashedPassword });

    await PasswordResetOtp.updateMany(
      { email: email.toLowerCase().trim(), consumed: false },
      { consumed: true }
    );

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const revealPassword = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }

    const record = await PasswordReveal.findOne({ token, consumed: false });

    if (!record) {
      return res.status(404).json({ message: "This link has expired or already been used." });
    }

    record.consumed = true;
    await record.save();

    res.json({ password: record.plainPassword });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createUser, loginUser, updateUserRole, updateUser, deleteUser, getMe, requestPasswordResetOtp, verifyPasswordResetOtp, resetPasswordWithOtp, revealPassword };