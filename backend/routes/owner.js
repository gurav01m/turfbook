import { Router } from 'express';
import Turf from '../models/Turf.js';
import Sport from '../models/Sport.js';
import Booking from '../models/Booking.js';
import Feedback from '../models/Feedback.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
router.use(protect, allow('owner'));

const TURF_FIELDS = ['academyName', 'sportsName', 'duration', 'date', 'openTime', 'closeTime', 'address', 'city', 'location', 'landmark', 'mobile', 'description'];
const pick = (body, fields) => Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

router.get('/stats', async (req, res) => {
  const owner = req.user._id;
  const [turfs, pending, bookings, revenue, feedback] = await Promise.all([
    Turf.countDocuments({ owner }),
    Turf.countDocuments({ owner, status: 'pending' }),
    Booking.countDocuments({ owner, status: { $ne: 'cancelled' } }),
    Booking.aggregate([{ $match: { owner, status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Feedback.aggregate([{ $match: { owner } }, { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]),
  ]);
  res.json({
    turfs,
    pending,
    bookings,
    revenue: revenue[0]?.total || 0,
    rating: feedback[0] ? Math.round(feedback[0].avg * 10) / 10 : null,
    reviews: feedback[0]?.count || 0,
  });
});

// Daily revenue and bookings for the last N days, plus the N days before for comparison
router.get('/stats/daily', async (req, res) => {
  const days = Math.min(Math.max(Number(req.query.days) || 30, 7), 90);
  const iso = (d) => d.toISOString().slice(0, 10);
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (days * 2 - 1));
  const rows = await Booking.aggregate([
    { $match: { owner: req.user._id, status: { $ne: 'cancelled' }, date: { $gte: iso(start), $lte: iso(end) } } },
    { $group: { _id: '$date', revenue: { $sum: '$amount' }, bookings: { $sum: 1 } } },
  ]);
  const byDate = new Map(rows.map((r) => [r._id, r]));
  const series = [];
  for (let i = 0; i < days * 2; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const r = byDate.get(iso(d));
    series.push({ date: iso(d), revenue: r?.revenue || 0, bookings: r?.bookings || 0 });
  }
  const previous = series.slice(0, days);
  const current = series.slice(days);
  const sum = (list) => list.reduce((a, x) => a + x.revenue, 0);
  res.json({ days: current, total: sum(current), previousTotal: sum(previous) });
});

// ---- Turfs
router.get('/turfs', async (req, res) => {
  const turfs = await Turf.find({ owner: req.user._id }).sort({ createdAt: -1 }).lean();
  const counts = await Sport.aggregate([{ $match: { owner: req.user._id } }, { $group: { _id: '$turf', n: { $sum: 1 } } }]);
  res.json(turfs.map((t) => ({ ...t, sportsCount: counts.find((c) => String(c._id) === String(t._id))?.n || 0 })));
});

router.get('/turfs/:id', async (req, res) => {
  const turf = await Turf.findOne({ _id: req.params.id, owner: req.user._id });
  if (!turf) return res.status(404).json({ message: 'Turf not found' });
  res.json(turf);
});

router.post('/turfs', async (req, res) => {
  const turf = await Turf.create({ ...pick(req.body, TURF_FIELDS), owner: req.user._id });
  res.status(201).json(turf);
});

router.put('/turfs/:id', async (req, res) => {
  const turf = await Turf.findOne({ _id: req.params.id, owner: req.user._id });
  if (!turf) return res.status(404).json({ message: 'Turf not found' });
  Object.assign(turf, pick(req.body, TURF_FIELDS));
  // A rejected listing goes back to review once edited
  if (turf.status === 'rejected') turf.status = 'pending';
  await turf.save();
  res.json(turf);
});

router.delete('/turfs/:id', async (req, res) => {
  const turf = await Turf.findOne({ _id: req.params.id, owner: req.user._id });
  if (!turf) return res.status(404).json({ message: 'Turf not found' });
  const upcoming = await Booking.exists({ turf: turf._id, status: 'confirmed', date: { $gte: new Date().toISOString().slice(0, 10) } });
  if (upcoming) return res.status(400).json({ message: 'This turf has upcoming bookings. Cancel them before removing it' });
  await Sport.deleteMany({ turf: turf._id });
  await turf.deleteOne();
  res.json({ ok: true });
});

// ---- Sports
router.get('/sports', async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.turf) filter.turf = req.query.turf;
  res.json(await Sport.find(filter).populate('turf', 'academyName').sort({ createdAt: -1 }).lean());
});

router.post('/sports', async (req, res) => {
  const { turf: turfId, sportsName, price, floor } = req.body;
  const turf = await Turf.findOne({ _id: turfId, owner: req.user._id });
  if (!turf) return res.status(404).json({ message: 'Pick one of your turfs' });
  const sport = await Sport.create({ turf: turf._id, owner: req.user._id, sportsName, price, floor });
  res.status(201).json(sport);
});

router.put('/sports/:id', async (req, res) => {
  const sport = await Sport.findOne({ _id: req.params.id, owner: req.user._id });
  if (!sport) return res.status(404).json({ message: 'Sport not found' });
  Object.assign(sport, pick(req.body, ['sportsName', 'price', 'floor']));
  await sport.save();
  res.json(sport);
});

router.delete('/sports/:id', async (req, res) => {
  const sport = await Sport.findOne({ _id: req.params.id, owner: req.user._id });
  if (!sport) return res.status(404).json({ message: 'Sport not found' });
  if (await Booking.exists({ sport: sport._id, status: 'confirmed', date: { $gte: new Date().toISOString().slice(0, 10) } }))
    return res.status(400).json({ message: 'This sport has upcoming bookings' });
  await sport.deleteOne();
  res.json({ ok: true });
});

// ---- Bookings
router.get('/bookings', async (req, res) => {
  const bookings = await Booking.find({ owner: req.user._id })
    .populate('turf', 'academyName')
    .populate('sport', 'sportsName')
    .populate('user', 'name email')
    .sort({ date: -1, slot: 1 })
    .lean();
  res.json(bookings);
});

router.patch('/bookings/:id', async (req, res) => {
  const { status } = req.body;
  if (!['confirmed', 'cancelled', 'completed'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const booking = await Booking.findOne({ _id: req.params.id, owner: req.user._id });
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  booking.status = status;
  try {
    await booking.save();
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'That slot has been booked again by someone else' });
    throw err;
  }
  res.json(booking);
});

// ---- Feedback
router.get('/feedback', async (req, res) => {
  res.json(
    await Feedback.find({ owner: req.user._id }).populate('user', 'name').populate('turf', 'academyName').sort({ createdAt: -1 }).lean()
  );
});

router.patch('/feedback/:id/reply', async (req, res) => {
  const fb = await Feedback.findOne({ _id: req.params.id, owner: req.user._id });
  if (!fb) return res.status(404).json({ message: 'Feedback not found' });
  fb.reply = req.body.reply || '';
  await fb.save();
  res.json(fb);
});

export default router;
