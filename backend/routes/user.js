import { Router } from 'express';
import mongoose from 'mongoose';
import Turf from '../models/Turf.js';
import Sport from '../models/Sport.js';
import Booking from '../models/Booking.js';
import Feedback from '../models/Feedback.js';
import { protect, allow } from '../middleware/auth.js';
import { buildSlots } from '../slots.js';

const router = Router();
router.use(protect, allow('user'));

const today = () => new Date().toISOString().slice(0, 10);

// Luhn check so obviously mistyped card numbers are rejected. Payment itself is simulated.
function validCard(number) {
  const digits = String(number || '').replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

router.post('/bookings', async (req, res) => {
  const { turf: turfId, sport: sportId, name, persons, mobile, address, date, slot, card } = req.body;
  if (!mongoose.isValidObjectId(turfId) || !mongoose.isValidObjectId(sportId))
    return res.status(400).json({ message: 'Pick a turf and a sport' });
  if (!name || !persons || !mobile || !address || !date || !slot)
    return res.status(400).json({ message: 'Fill in all booking details' });
  if (!/^\d{10}$/.test(String(mobile).replace(/\D/g, '').slice(-10)))
    return res.status(400).json({ message: 'Enter a 10 digit mobile number' });

  const turf = await Turf.findOne({ _id: turfId, status: 'approved' });
  const sport = await Sport.findOne({ _id: sportId, turf: turfId });
  if (!turf || !sport) return res.status(404).json({ message: 'Turf or sport not found' });

  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date)) || Number.isNaN(Date.parse(`${date}T00:00:00Z`)) || new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date)
    return res.status(400).json({ message: 'Enter a valid date' });
  const maxDay = new Date();
  maxDay.setUTCDate(maxDay.getUTCDate() + 180);
  if (date > maxDay.toISOString().slice(0, 10)) return res.status(400).json({ message: 'Bookings open up to 6 months ahead' });
  if (date < today()) return res.status(400).json({ message: 'Pick today or a later date' });
  if (date < turf.date.toISOString().slice(0, 10))
    return res.status(400).json({ message: `Bookings open from ${turf.date.toISOString().slice(0, 10)}` });
  if (!buildSlots(turf.openTime, turf.closeTime, turf.duration).includes(slot))
    return res.status(400).json({ message: 'That slot is not offered' });

  if (!card || !card.holder || !validCard(card.number) || !/^\d{2}\/\d{2}$/.test(card.expiry || '') || !/^\d{3,4}$/.test(card.cvv || ''))
    return res.status(400).json({ message: 'Card details look incorrect' });

  try {
    const booking = await Booking.create({
      user: req.user._id,
      owner: turf.owner,
      turf: turf._id,
      sport: sport._id,
      name,
      persons: Number(persons),
      amount: sport.price, // price is per slot, set by the server
      mobile,
      address,
      date,
      slot,
      cardHolder: card.holder,
      cardLast4: String(card.number).replace(/\D/g, '').slice(-4),
    });
    res.status(201).json(booking);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Someone just booked this slot. Pick another one' });
    throw err;
  }
});

router.get('/bookings', async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('turf', 'academyName city location')
    .populate('sport', 'sportsName floor')
    .sort({ date: -1, slot: -1 })
    .lean();
  const reviewed = await Feedback.find({ user: req.user._id }).distinct('booking');
  const set = new Set(reviewed.map(String));
  res.json(bookings.map((b) => ({ ...b, reviewed: set.has(String(b._id)) })));
});

router.patch('/bookings/:id/cancel', async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.status !== 'confirmed' || booking.date < today())
    return res.status(400).json({ message: 'Only upcoming bookings can be cancelled' });
  booking.status = 'cancelled';
  await booking.save();
  res.json(booking);
});

router.post('/feedback', async (req, res) => {
  const { booking: bookingId, rating, comment } = req.body;
  const booking = await Booking.findOne({ _id: bookingId, user: req.user._id });
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.status === 'cancelled') return res.status(400).json({ message: 'Cancelled bookings cannot be reviewed' });
  if (await Feedback.exists({ booking: booking._id }))
    return res.status(409).json({ message: 'You already reviewed this booking' });
  if (!comment || !rating) return res.status(400).json({ message: 'Add a rating and a comment' });
  const fb = await Feedback.create({
    user: req.user._id,
    owner: booking.owner,
    turf: booking.turf,
    booking: booking._id,
    rating: Number(rating),
    comment,
  });
  res.status(201).json(fb);
});

export default router;
