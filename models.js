const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    lastName: { type: String, required: true, trim: true, maxlength: 100 },
    firstName: { type: String, required: true, trim: true, maxlength: 100 },
    middleName: { type: String, trim: true, maxlength: 100, default: "" },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      unique: true,
    },
  },
  { timestamps: true }
);

const campaignSchema = new mongoose.Schema({
  subject: { type: String, required: true, trim: true, maxlength: 200 },
  body: { type: String, required: true, trim: true, maxlength: 10000 },
  recipients: {
    type: [{ name: String, email: String }],
    required: true,
    validate: {
      validator: (recipients) => recipients.length > 0 && recipients.length <= 500,
      message: "Оберіть від 1 до 500 адрес для симуляції.",
    },
  },
  status: { type: String, enum: ["simulated"], default: "simulated" },
  simulatedAt: { type: Date, default: Date.now },
});

module.exports = {
  Contact: mongoose.model("Contact", contactSchema),
  Campaign: mongoose.model("Campaign", campaignSchema),
};
