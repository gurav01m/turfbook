import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, maxlength: 80, required: true, trim: true },
    email: { type: String, maxlength: 120, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    mobile: { type: String, maxlength: 20, trim: true, default: '' },
    address: { type: String, maxlength: 300, trim: true, default: '' },
    city: { type: String, maxlength: 60, trim: true, default: '' },
    // Owner-only business details
    businessName: { type: String, maxlength: 120, trim: true, default: '' },
    role: { type: String, enum: ['user', 'owner', 'admin'], default: 'user' },
    // Admin sets this after checking an owner's details
    verified: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
