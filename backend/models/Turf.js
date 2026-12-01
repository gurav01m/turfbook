import mongoose from 'mongoose';

const turfSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    academyName: { type: String, required: true, trim: true },
    sportsName: { type: String, required: true, trim: true }, // e.g. "Football, Cricket"
    duration: { type: Number, required: true, min: 30, max: 180 }, // slot length in minutes
    date: { type: Date, required: true }, // bookings open from this date
    openTime: { type: String, default: '06:00' },
    closeTime: { type: String, default: '23:00' },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true }, // area / locality
    landmark: { type: String, trim: true, default: '' },
    mobile: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    adminNote: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

turfSchema.index({ city: 1, status: 1 });

export default mongoose.model('Turf', turfSchema, 'turfs');
