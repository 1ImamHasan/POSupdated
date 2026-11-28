const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: "global_settings", unique: true },
    shopName: { type: String, default: "My Shop" },
    shopPhone: { type: String, default: "" },
    shopAddress: { type: String, default: "" },
    shopTagline: { type: String, default: "Thank you for your purchase" },
    currencySymbol: { type: String, default: "৳" },
    invoicePrefix: { type: String, default: "INV" },
    logoUrl: { type: String, default: "" },
    lowStockThreshold: { type: Number, default: 5 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Setting", settingSchema);
