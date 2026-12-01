import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    turf: { type: mongoose.Schema.Types.ObjectId, ref: 'Turf', required: true },
    sport: { type: mongoose.Schema.Types.ObjectId, ref: 'Sport', required: true },
    name: { type: String, maxlength: 80, required: true, trim: true },
    persons: { type: Number, required: true, min: 1, max: 50 },
    amount: { type: Number, required: true, min: 0 },
    mobile: { type: String, maxlength: 20, required: true, trim: true },
    address: { type: String, maxlength: 300, required: true, trim: true },
    date: { type: String, maxlength: 10, required: true }, // YYYY-MM-DD
    slot: { type: String, maxlength: 5, required: true }, // "18:00"
    // Only the last four digits are ever stored; the full card number never leaves the request
    cardLast4: { type: String, maxlength: 4, required: true },
    cardHolder: { type: String, maxlength: 80, required: true, trim: true },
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
