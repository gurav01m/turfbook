import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    turf: { type: mongoose.Schema.Types.ObjectId, ref: 'Turf', required: true },
    sport: { type: mongoose.Schema.Types.ObjectId, ref: 'Sport', required: true },
    name: { type: String, required: true, trim: true },
    persons: { type: Number, required: true, min: 1, max: 50 },
    amount: { type: Number, required: true, min: 0 },
    mobile: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    slot: { type: String, required: true }, // "18:00"
    // Only the last four digits are ever stored; the full card number never leaves the request
    cardLast4: { type: String, required: true },
    cardHolder: { type: String, required: true, trim: true },
    status: { type: String, enum: ['confirmed', 'cancelled', 'completed'], default: 'confirmed' },
  },
  { timestamps: true }
);

// One confirmed booking per sport, date and slot
bookingSchema.index(
  { sport: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } }
);

export default mongoose.model('Booking', bookingSchema);
