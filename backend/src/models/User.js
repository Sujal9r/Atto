import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { SYSTEM_ROLE_KEYS } from "../utils/roles.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: [...SYSTEM_ROLE_KEYS, "custom"],
      default: "user",
    },
    customRole: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      default: null,
    },
    permissions: {
      type: [String],
      default: [],
    },
    avatar: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    resetToken: String,
    resetTokenExpire: Date,
    attendanceLogs: [
      {
        checkIn: { type: Date, required: true },
        checkOut: { type: Date },
        duration: { type: Number }, // in minutes
      },
    ],
  },
  { timestamps: true },
);

// hash password before save
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// compare entered password with hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
