import { Router } from 'express';
import Turf from '../models/Turf.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
router.use(protect, allow('admin'));

router.get('/stats', async (req, res) => {
  const [pending, approved, users, owners, bookings] = await Promise.all([
    Turf.countDocuments({ status: 'pending' }),
    Turf.countDocuments({ status: 'approved' }),
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'owner' }),
    Booking.countDocuments({ status: { $ne: 'cancelled' } }),
  ]);
  res.json({ pending, approved, users, owners, bookings });
});

router.get('/turfs', async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  res.json(await Turf.find(filter).populate('owner', 'name email mobile businessName verified').sort({ createdAt: -1 }).lean());
});

router.patch('/turfs/:id', async (req, res) => {
  const { status, adminNote } = req.body;
  if (!['approved', 'rejected', 'pending'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const turf = await Turf.findByIdAndUpdate(req.params.id, { status, adminNote: adminNote || '' }, { new: true });
  if (!turf) return res.status(404).json({ message: 'Turf not found' });
  res.json(turf);
});

router.get('/users', async (req, res) => {
  const users = await User.find({ role: 'user' }).sort({ createdAt: -1 }).lean();
  const counts = await Booking.aggregate([{ $group: { _id: '$user', n: { $sum: 1 } } }]);
  res.json(users.map((u) => ({ ...u, bookings: counts.find((c) => String(c._id) === String(u._id))?.n || 0 })));
});

router.get('/owners', async (req, res) => {
  const owners = await User.find({ role: 'owner' }).sort({ createdAt: -1 }).lean();
  const turfs = await Turf.aggregate([{ $group: { _id: { owner: '$owner', status: '$status' }, n: { $sum: 1 } } }]);
  res.json(
    owners.map((o) => {
      const mine = turfs.filter((t) => String(t._id.owner) === String(o._id));
      const n = (s) => mine.find((t) => t._id.status === s)?.n || 0;
      return { ...o, turfs: { approved: n('approved'), pending: n('pending'), rejected: n('rejected') } };
    })
  );
});

router.patch('/users/:id', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: { $ne: 'admin' } });
  if (!user) return res.status(404).json({ message: 'Account not found' });
  if (req.body.active !== undefined) user.active = !!req.body.active;
  if (req.body.verified !== undefined && user.role === 'owner') user.verified = !!req.body.verified;
  await user.save();
  res.json(user);
});

export default router;
