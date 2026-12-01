import mongoose from 'mongoose';

const sportSchema = new mongoose.Schema(
  {
    turf: { type: mongoose.Schema.Types.ObjectId, ref: 'Turf', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sportsName: { type: String, maxlength: 80, required: true, trim: true },
    price: { type: Number, required: true, min: 0 }, // per slot
    floor: { type: String, maxlength: 60, required: true, trim: true }, // Artificial grass, Natural grass, Synthetic, Wooden...
  },
  { timestamps: true }
);

export default mongoose.model('Sport', sportSchema);
