const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minLength: 2,
      maxLength: 100,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      minLength: 20,
      maxLength: 2000,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      lowercase: true,
    },
    price: {
      type: Number,
      required: [true, "price is required"],
      min: [0, "Price cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Price must be a whole number in kobo",
      },
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a number",
      },
    },
    images: {
      type: [imageSchema],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: "A product can have at most 5 images",
      },
      default: [],
    },
    isActive: { type: Boolean, default: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

productSchema.index({ category: 1, price: 1 });
productSchema.index({ isActive: 1, createdAt: -1 });

module.exports = mongoose.model("Product", productSchema);
