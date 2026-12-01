import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';

const router = Router();

const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  mobile: u.mobile,
  address: u.address,
  city: u.city,
  businessName: u.businessName,
  role: u.role,
  verified: u.verified,
  createdAt: u.createdAt,
});

router.post('/register', async (req, res) => {
  const { name, email, password, mobile, address, city, businessName, role } = req.body;
  const strings = [name, email, password, mobile, address, city, businessName, role];
  if (strings.some((v) => v !== undefined && typeof v !== 'string')) return res.status(400).json({ message: 'Invalid request' });
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email' });
  if (password.length > 128) return res.status(400).json({ message: 'Password is too long' });
  if (password.length < 6) return res.status(400).json({ message: 'Password needs at least 6 characters' });
  if (!['user', 'owner'].includes(role || 'user')) return res.status(400).json({ message: 'Invalid role' });
  if (await User.exists({ email: email.toLowerCase() }))
    return res.status(409).json({ message: 'An account with this email already exists' });

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    mobile,
    address,
    city,
    businessName: role === 'owner' ? businessName : '',
    role: role || 'user',
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || password.length > 128)
    return res.status(400).json({ message: 'Email or password is incorrect' });
  const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password || '', user.password)))
    return res.status(401).json({ message: 'Email or password is incorrect' });
  if (!user.active) return res.status(403).json({ message: 'This account has been blocked by the admin' });
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get('/me', protect, (req, res) => res.json(publicUser(req.user)));

router.put('/me', protect, async (req, res) => {
  const fields = ['name', 'mobile', 'address', 'city'];
  if (req.user.role === 'owner') fields.push('businessName');
  for (const f of fields) {
    if (req.body[f] === undefined) continue;
    if (typeof req.body[f] !== 'string') return res.status(400).json({ message: 'Invalid request' });
    req.user[f] = req.body[f];
  }
  if (req.body.password) {
    if (typeof req.body.password !== 'string' || req.body.password.length > 128)
      return res.status(400).json({ message: 'Invalid password' });
    if (req.body.password.length < 6) return res.status(400).json({ message: 'Password needs at least 6 characters' });
    req.user.password = await bcrypt.hash(req.body.password, 10);
  }
  await req.user.save();
  res.json(publicUser(req.user));
});

export default router;
