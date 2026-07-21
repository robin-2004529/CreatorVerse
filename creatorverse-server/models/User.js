import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },

    // 👇 NEW PROFILE FIELDS
    bio: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      default: "",
    },
    avatar: {
      type: String,
      default: "",
    },

        // inside the schema, alongside bio/avatar:
    skills: {
      type: [String],
      default: [],
    },
    stats: {
      projects: { type: String, default: "" },
      clients: { type: String, default: "" },
      experience: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);