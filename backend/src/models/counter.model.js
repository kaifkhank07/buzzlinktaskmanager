import mongoose from "mongoose";

const counterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },

    seq: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// One counter for each name + customer combination.
//
// Examples:
// { name: "customer", customer: null }
// { name: "client", customer: null }
// { name: "user", customer: null }
// { name: "user", customer: CustomerA }
// { name: "user", customer: CustomerB }
counterSchema.index(
  { name: 1, customer: 1 },
  { unique: true }
);

export default mongoose.model("Counter", counterSchema);