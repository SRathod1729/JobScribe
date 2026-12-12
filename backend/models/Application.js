import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: true,
      trim: true,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      default: "",
    },
    jobType: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Saved", "Applied", "Interview", "Offer", "Rejected"],
      default: "Applied",
    },
    url: {
      type: String,
      default: "",
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    jobDescription: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    migrationKey: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      set: (value) => (
        value == null || (typeof value === "string" && value.trim() === "")
          ? undefined
          : value
      ),
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Application", applicationSchema);
