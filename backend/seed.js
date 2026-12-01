import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Turf from './models/Turf.js';
import Sport from './models/Sport.js';
import Booking from './models/Booking.js';
import Feedback from './models/Feedback.js';

export async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@turfbook.local').toLowerCase();
  if (await User.exists({ email })) return;
  await User.create({
    name: 'Platform Admin',
    email,
    password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10),
    role: 'admin',
    verified: true,
  });
  console.log(`Admin account created: ${email}`);
}

// Demo data so every screen has something to show. Runs only on an empty database.
export async function seedDemo() {
  if (await Turf.exists({})) return;
  const pw = await bcrypt.hash('demo123', 10);
  const [rohan, meera] = await User.create([
    { name: 'Rohan Kulkarni', email: 'owner@turfbook.local', password: pw, role: 'owner', mobile: '9822014530', city: 'Pune', businessName: 'Kickoff Arenas', address: 'Baner Road, Pune', verified: true },
    { name: 'Meera Iyer', email: 'meera@turfbook.local', password: pw, role: 'owner', mobile: '9845102277', city: 'Bengaluru', businessName: 'Boundary Line Sports', address: 'HSR Layout, Bengaluru' },
  ]);
  const [aarav, sana] = await User.create([
    { name: 'Aarav Shah', email: 'user@turfbook.local', password: pw, role: 'user', mobile: '9765432108', city: 'Pune', address: 'Aundh, Pune' },
    { name: 'Sana Qureshi', email: 'sana@turfbook.local', password: pw, role: 'user', mobile: '9890011223', city: 'Pune', address: 'Kothrud, Pune' },
  ]);
  const from = new Date();
  from.setDate(from.getDate() - 30);

  const turfs = await Turf.create([
    { owner: rohan._id, academyName: 'Kickoff Arena Baner', sportsName: 'Football, Cricket', duration: 60, date: from, openTime: '06:00', closeTime: '23:00', address: 'Survey 41, Baner Road', city: 'Pune', location: 'Baner', landmark: 'Opposite Balewadi Stadium gate 2', mobile: '9822014530', description: 'Floodlit 5-a-side and box cricket turf with changing rooms and parking for 30 cars', status: 'approved' },
    { owner: rohan._id, academyName: 'Kickoff Arena Kharadi', sportsName: 'Football', duration: 60, date: from, openTime: '06:00', closeTime: '22:00', address: 'Plot 7, EON IT Park Road', city: 'Pune', location: 'Kharadi', landmark: 'Behind World Trade Center', mobile: '9822014530', description: '7-a-side rooftop pitch, shock-absorbing grass, drinking water on site', status: 'approved' },
    { owner: meera._id, academyName: 'Boundary Line HSR', sportsName: 'Cricket, Badminton', duration: 60, date: from, openTime: '05:00', closeTime: '22:00', address: '27th Main, Sector 1', city: 'Bengaluru', location: 'HSR Layout', landmark: 'Near Agara Lake', mobile: '9845102277', description: 'Box cricket net and two indoor badminton courts', status: 'approved' },
    { owner: meera._id, academyName: 'Boundary Line Whitefield', sportsName: 'Pickleball', duration: 30, date: from, openTime: '06:00', closeTime: '21:00', address: 'ITPL Main Road', city: 'Bengaluru', location: 'Whitefield', landmark: 'Next to Phoenix Marketcity', mobile: '9845102277', description: 'Three outdoor pickleball courts', status: 'pending' },
  ]);
  const sports = await Sport.create([
    { turf: turfs[0]._id, owner: rohan._id, sportsName: 'Football 5-a-side', price: 1200, floor: 'Artificial grass' },
    { turf: turfs[0]._id, owner: rohan._id, sportsName: 'Box cricket', price: 1000, floor: 'Artificial grass' },
    { turf: turfs[1]._id, owner: rohan._id, sportsName: 'Football 7-a-side', price: 1800, floor: 'Artificial grass' },
    { turf: turfs[2]._id, owner: meera._id, sportsName: 'Box cricket', price: 900, floor: 'Synthetic' },
    { turf: turfs[2]._id, owner: meera._id, sportsName: 'Badminton', price: 400, floor: 'Wooden' },
    { turf: turfs[3]._id, owner: meera._id, sportsName: 'Pickleball', price: 500, floor: 'Acrylic hard court' },
  ]);
  const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };
  const base = { owner: rohan._id, turf: turfs[0]._id, cardHolder: 'AARAV SHAH', cardLast4: '4242' };
  const bookings = await Booking.create([
    { ...base, user: aarav._id, sport: sports[0]._id, name: 'Aarav Shah', persons: 10, amount: 1200, mobile: '9765432108', address: 'Aundh, Pune', date: day(-6), slot: '19:00', status: 'completed' },
    { ...base, user: sana._id, sport: sports[1]._id, name: 'Sana Qureshi', persons: 12, amount: 1000, mobile: '9890011223', address: 'Kothrud, Pune', date: day(-2), slot: '07:00', status: 'completed', cardHolder: 'SANA QURESHI', cardLast4: '1881' },
    { ...base, user: aarav._id, sport: sports[0]._id, name: 'Aarav Shah', persons: 10, amount: 1200, mobile: '9765432108', address: 'Aundh, Pune', date: day(2), slot: '20:00' },
    { ...base, turf: turfs[1]._id, user: sana._id, sport: sports[2]._id, name: 'Sana Qureshi', persons: 14, amount: 1800, mobile: '9890011223', address: 'Kothrud, Pune', date: day(3), slot: '18:00', cardHolder: 'SANA QURESHI', cardLast4: '1881' },
  ]);
  await Feedback.create([
    { user: aarav._id, owner: rohan._id, turf: turfs[0]._id, booking: bookings[0]._id, rating: 5, comment: 'Lights were bright enough for a night game and the grass was freshly brushed. Parking was easy', reply: 'Thanks Aarav, see you next week' },
    { user: sana._id, owner: rohan._id, turf: turfs[0]._id, booking: bookings[1]._id, rating: 4, comment: 'Good surface for box cricket. The nets on the left side need patching' },
  ]);
  console.log('Demo data loaded (password for demo accounts: demo123)');
}
