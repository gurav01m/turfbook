// Public turf search and details. Only approved turfs are visible here.
import { Router } from 'express';
import mongoose from 'mongoose';
import Turf from '../models/Turf.js';
import Sport from '../models/Sport.js';
import Booking from '../models/Booking.js';
import Feedback from '../models/Feedback.js';
import { buildSlots } from '../slots.js';

const router = Router();
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res) => {
  const { q, city, sport, maxPrice } = req.query;
  const filter = { status: 'approved' };
  if (q) {
    const rx = new RegExp(escape(q), 'i');
    filter.$or = [{ academyName: rx }, { location: rx }, { landmark: rx }, { sportsName: rx }];
  }
  if (city) filter.city = new RegExp(`^${escape(city)}$`, 'i');

  const turfs = await Turf.find(filter).sort({ createdAt: -1 }).lean();
  const ids = turfs.map((t) => t._id);
  const [sports, ratings] = await Promise.all([
    Sport.find({ turf: { $in: ids } }).lean(),
    Feedback.aggregate([
      { $match: { turf: { $in: ids } } },
      { $group: { _id: '$turf', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
  ]);

  let result = turfs.map((t) => {
    const own = sports.filter((s) => String(s.turf) === String(t._id));
    const r = ratings.find((x) => String(x._id) === String(t._id));
    return {
      ...t,
      sports: own,
      minPrice: own.length ? Math.min(...own.map((s) => s.price)) : null,
      rating: r ? Math.round(r.avg * 10) / 10 : null,
      reviews: r ? r.count : 0,
    };
  });

  if (sport) {
    const rx = new RegExp(escape(sport), 'i');
    result = result.filter((t) => rx.test(t.sportsName) || t.sports.some((s) => rx.test(s.sportsName)));
  }
  if (maxPrice) result = result.filter((t) => t.minPrice !== null && t.minPrice <= Number(maxPrice));
  res.json(result);
});

router.get('/cities', async (req, res) => {
  const cities = await Turf.distinct('city', { status: 'approved' });
  res.json(cities.sort());
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Turf not found' });
  const turf = await Turf.findOne({ _id: req.params.id, status: 'approved' }).populate('owner', 'name businessName verified').lean();
  if (!turf) return res.status(404).json({ message: 'Turf not found' });
  const [sports, feedback] = await Promise.all([
    Sport.find({ turf: turf._id }).sort({ price: 1 }).lean(),
    Feedback.find({ turf: turf._id }).populate('user', 'name').sort({ createdAt: -1 }).lean(),
  ]);
  res.json({ ...turf, sports, feedback, slots: buildSlots(turf.openTime, turf.closeTime, turf.duration) });
});

// Slot availability for one sport on one date
router.get('/:id/availability', async (req, res) => {
  const { sport, date } = req.query;
  if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(sport) || !date)
    return res.status(400).json({ message: 'Turf, sport and date are required' });
  const turf = await Turf.findOne({ _id: req.params.id, status: 'approved' }).lean();
  if (!turf) return res.status(404).json({ message: 'Turf not found' });
  const taken = await Booking.find({ turf: turf._id, sport, date, status: 'confirmed' }).distinct('slot');
  res.json({ slots: buildSlots(turf.openTime, turf.closeTime, turf.duration), taken });
});

export default router;
