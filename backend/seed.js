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
  await seedHistory();
  await seedMore();
  await seedCatalog();
  console.log('Demo data loaded (password for demo accounts: demo123)');
}

// About two months of played games for the demo owner, so the revenue chart has a story.
// Deterministic, and skipped once the owner already has a history.
export async function seedHistory() {
  const owner = await User.findOne({ email: 'owner@turfbook.local' });
  if (!owner || (await Booking.countDocuments({ owner: owner._id })) > 12) return;
  const players = await User.find({ role: 'user' });
  const sports = await Sport.find({ owner: owner._id }).populate('turf');
  if (!players.length || !sports.length) return;
  const evening = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
  const docs = [];
  for (let back = 60; back >= 1; back--) {
    const d = new Date();
    d.setDate(d.getDate() - back);
    const date = d.toISOString().slice(0, 10);
    const weekend = [0, 6].includes(d.getDay());
    // busier on weekends and a little busier in recent weeks
    const games = ((back * 7) % 3) + (weekend ? 3 : 1) - (back > 30 ? 1 : 0);
    for (let g = 0; g < games; g++) {
      const sport = sports[(back + g) % sports.length];
      const player = players[(back + g) % players.length];
      docs.push({
        user: player._id, owner: owner._id, turf: sport.turf._id, sport: sport._id,
        name: player.name, persons: 8 + ((back + g) % 7), amount: sport.price,
        mobile: player.mobile || '9000000000', address: player.address || player.city || 'Pune',
        date, slot: evening[(back * 3 + g) % evening.length],
        cardHolder: player.name.toUpperCase(), cardLast4: String(4242 + ((back + g) % 50)).slice(-4),
        status: 'completed',
      });
    }
  }
  // skip any slot that is already taken
  for (const doc of docs) {
    if (!(await Booking.exists({ sport: doc.sport, date: doc.date, slot: doc.slot }))) await Booking.create(doc);
  }
}

// A wider catalogue: more owners, players, cities, turfs and reviews.
// Safe to run again; anything that already exists is skipped.
const MORE_OWNERS = [
  { name: 'Vikram Malhotra', email: 'vikram@turfbook.local', city: 'Mumbai', businessName: 'Goalpost Grounds', mobile: '9820345671', verified: true },
  { name: 'Ananya Reddy', email: 'ananya@turfbook.local', city: 'Hyderabad', businessName: 'Hitech Sports Hub', mobile: '9849023311', verified: true },
  { name: 'Harpreet Gill', email: 'harpreet@turfbook.local', city: 'Delhi', businessName: 'Capital Turf Co', mobile: '9811456723', verified: true },
  { name: 'Nikhil Joshi', email: 'nikhil@turfbook.local', city: 'Pune', businessName: 'Sahyadri Sports Park', mobile: '9890765432', verified: false },
];
const MORE_PLAYERS = [
  ['Ishaan Mehta', 'Mumbai'], ['Priya Nair', 'Bengaluru'], ['Kabir Singh', 'Delhi'], ['Riya Deshpande', 'Pune'],
  ['Arjun Rao', 'Hyderabad'], ['Zoya Khan', 'Mumbai'], ['Dev Patel', 'Pune'], ['Neha Kapoor', 'Delhi'],
  ['Rahul Verma', 'Bengaluru'], ['Tanvi Kulkarni', 'Pune'],
];
const MORE_TURFS = [
  ['vikram', 'Goalpost Andheri', 'Football, Cricket', 'Mumbai', 'Andheri West', 'Lokhandwala Back Road', 'Near Infiniti Mall', 'Rooftop 6-a-side under LED floodlights, changing rooms and a small cafe', [['Football 6-a-side', 2200, 'Artificial grass'], ['Box cricket', 1800, 'Artificial grass']]],
  ['vikram', 'Goalpost Powai', 'Football', 'Mumbai', 'Powai', 'Hiranandani Gardens, Central Avenue', 'Behind Galleria Mall', 'Full 7-a-side pitch by the lake, shower block and parking for 40 cars', [['Football 7-a-side', 2600, 'Artificial grass']]],
  ['vikram', 'Goalpost Bandra Courts', 'Badminton, Pickleball', 'Mumbai', 'Bandra West', '14th Road, Khar-Bandra', 'Off Linking Road', 'Four air-conditioned courts with BWF-grade mats and racket rental', [['Badminton', 600, 'Wooden'], ['Pickleball', 700, 'Acrylic hard court']]],
  ['ananya', 'Hitech Arena Gachibowli', 'Football, Cricket', 'Hyderabad', 'Gachibowli', 'Financial District Road', 'Opposite ISB gate', 'Two 5-a-side pitches side by side, ideal for office leagues', [['Football 5-a-side', 1400, 'Artificial grass'], ['Box cricket', 1200, 'Artificial grass']]],
  ['ananya', 'Hitech Courts Madhapur', 'Basketball, Badminton', 'Hyderabad', 'Madhapur', 'Ayyappa Society Main Road', 'Near Shilparamam', 'Full-size outdoor basketball court and three indoor badminton courts', [['Basketball', 900, 'Concrete'], ['Badminton', 450, 'Wooden']]],
  ['ananya', 'Hitech Cricket Nets Kondapur', 'Cricket', 'Hyderabad', 'Kondapur', 'Botanical Garden Road', 'Next to Sarath City Mall', 'Six bowling-machine nets with turf and matting wickets', [['Cricket nets', 800, 'Synthetic'], ['Box cricket', 1100, 'Artificial grass']]],
  ['harpreet', 'Capital Turf Saket', 'Football', 'Delhi', 'Saket', 'Press Enclave Marg', 'Near Select Citywalk', '5-a-side and 7-a-side pitches, open till midnight on weekends', [['Football 5-a-side', 1600, 'Artificial grass'], ['Football 7-a-side', 2400, 'Artificial grass']]],
  ['harpreet', 'Capital Courts Dwarka', 'Tennis, Pickleball', 'Delhi', 'Dwarka', 'Sector 11 Market Road', 'Near Dwarka Sector 11 metro', 'Two hard tennis courts and four pickleball courts with coaching', [['Tennis', 900, 'Acrylic hard court'], ['Pickleball', 650, 'Acrylic hard court']]],
  ['harpreet', 'Capital Box Cricket Rohini', 'Cricket', 'Delhi', 'Rohini', 'Sector 9, Outer Ring Road', 'Opposite Rohini East metro', 'Netted box cricket with stadium lights and a scoreboard', [['Box cricket', 1300, 'Artificial grass']]],
  ['rohan', 'Kickoff Arena Wakad', 'Football, Cricket', 'Pune', 'Wakad', 'Datta Mandir Road', 'Near Phoenix Mall Wakad', 'Newest Kickoff turf with shock pads and a seating stand', [['Football 5-a-side', 1300, 'Artificial grass'], ['Box cricket', 1100, 'Artificial grass']]],
  ['meera', 'Boundary Line Indiranagar', 'Badminton, Basketball', 'Bengaluru', 'Indiranagar', '100 Feet Road', 'Near Indiranagar metro', 'Indoor courts with sprung wooden floors and a half basketball court', [['Badminton', 500, 'Wooden'], ['Basketball', 800, 'Wooden']]],
  ['meera', 'Boundary Line Koramangala', 'Football', 'Bengaluru', 'Koramangala', '5th Block, 80 Feet Road', 'Near Forum Mall', 'Rooftop 5-a-side with city views, best booked after 7pm', [['Football 5-a-side', 1500, 'Artificial grass']]],
  ['nikhil', 'Sahyadri Sports Park Hinjewadi', 'Football, Cricket, Tennis', 'Pune', 'Hinjewadi', 'Phase 1, Rajiv Gandhi Infotech Park', 'Near Shivaji Chowk', 'Large multi-sport campus waiting on its first approval', [['Football 7-a-side', 2000, 'Natural grass'], ['Tennis', 700, 'Clay']], 'pending'],
];
const REVIEW_LINES = [
  [5, 'Surface was in great shape and the lights covered every corner. Will book again'],
  [5, 'Staff had the goals and bibs ready before we arrived. Smooth from start to finish'],
  [4, 'Good pitch and fair price. Parking fills up fast after 8pm'],
  [4, 'Booked at the last minute and the slot was exactly as shown. Washrooms could be cleaner'],
  [3, 'Decent turf but the grass near one corner is worn out'],
  [5, 'Best floodlights we have played under in the city'],
  [4, 'Easy to find with the landmark. Water cooler was empty though'],
  [2, 'We had to wait 15 minutes because the earlier group overran'],
  [5, 'Courts are well maintained and the rackets on rent are decent'],
  [4, 'Nice place for an office game, plenty of space to warm up'],
];

export async function seedMore() {
  const pw = await bcrypt.hash('demo123', 10);
  const owners = {
    rohan: await User.findOne({ email: 'owner@turfbook.local' }),
    meera: await User.findOne({ email: 'meera@turfbook.local' }),
  };
  for (const o of MORE_OWNERS) {
    const key = o.email.split('@')[0];
    owners[key] = (await User.findOne({ email: o.email })) || (await User.create({ ...o, password: pw, role: 'owner', address: `${o.city}` }));
  }
  const players = [];
  for (const [i, [name, city]] of MORE_PLAYERS.entries()) {
    const email = `${name.split(' ')[0].toLowerCase()}@turfbook.local`;
    players.push(
      (await User.findOne({ email })) ||
        (await User.create({ name, email, password: pw, role: 'user', city, address: city, mobile: `98${String(10000000 + i * 7919123).slice(0, 8)}` }))
    );
  }
  const from = new Date();
  from.setDate(from.getDate() - 30);
  let added = 0;
  for (const [ownerKey, academyName, sportsName, city, location, address, landmark, description, sports, status] of MORE_TURFS) {
    const owner = owners[ownerKey];
    if (!owner || (await Turf.exists({ academyName }))) continue;
    const turf = await Turf.create({
      owner: owner._id, academyName, sportsName, city, location, address, landmark, description,
      duration: 60,
      date: from, openTime: '06:00', closeTime: '23:00', mobile: owner.mobile, status: status || 'approved',
    });
    const created = await Sport.create(sports.map(([n, price, floor]) => ({ turf: turf._id, owner: owner._id, sportsName: n, price, floor })));
    added++;
    if (status === 'pending') continue;
    // a few played games and reviews per turf
    const count = 2 + (academyName.length % 4);
    for (let k = 0; k < count; k++) {
      const player = players[(academyName.length + k * 3) % players.length];
      const sport = created[k % created.length];
      const d = new Date();
      d.setDate(d.getDate() - (3 + k * 4));
      const booking = await Booking.create({
        user: player._id, owner: owner._id, turf: turf._id, sport: sport._id, name: player.name, persons: 10,
        amount: sport.price, mobile: player.mobile, address: player.address, date: d.toISOString().slice(0, 10),
        slot: ['18:00', '19:00', '20:00', '21:00'][k % 4], cardHolder: player.name.toUpperCase(), cardLast4: '4242', status: 'completed',
      });
      const [rating, comment] = REVIEW_LINES[(academyName.length + k) % REVIEW_LINES.length];
      await Feedback.create({ user: player._id, owner: owner._id, turf: turf._id, booking: booking._id, rating, comment, createdAt: d });
    }
  }
  if (added) console.log(`Added ${added} more demo turfs`);
}

// ---------------------------------------------------------------------------
// A large generated catalogue (about 100 turfs) so search, filters and cities
// feel real. Names are made up. Deterministic and safe to run again.
const CITY_AREAS = {
  Pune: ['Baner', 'Kothrud', 'Viman Nagar', 'Hadapsar', 'Aundh', 'Magarpatta', 'Pimple Saudagar'],
  Mumbai: ['Andheri East', 'Goregaon', 'Chembur', 'Thane West', 'Malad', 'Vashi', 'Borivali'],
  Bengaluru: ['Whitefield', 'HSR Layout', 'Jayanagar', 'Marathahalli', 'Hebbal', 'Electronic City', 'Yelahanka'],
  Hyderabad: ['Kukatpally', 'Banjara Hills', 'Miyapur', 'Secunderabad', 'Manikonda', 'LB Nagar'],
  Delhi: ['Vasant Kunj', 'Janakpuri', 'Mayur Vihar', 'Pitampura', 'Lajpat Nagar', 'Karol Bagh'],
  Chennai: ['Velachery', 'Anna Nagar', 'OMR Thoraipakkam', 'Adyar', 'Porur', 'Tambaram'],
  Kolkata: ['Salt Lake', 'New Town', 'Ballygunge', 'Behala', 'Dum Dum'],
  Ahmedabad: ['Prahlad Nagar', 'SG Highway', 'Bopal', 'Satellite', 'Chandkheda'],
  Jaipur: ['Malviya Nagar', 'Vaishali Nagar', 'Mansarovar', 'C Scheme'],
  Gurugram: ['Sector 56', 'Golf Course Road', 'Sohna Road', 'DLF Phase 3'],
  Noida: ['Sector 62', 'Sector 18', 'Greater Noida West'],
  Chandigarh: ['Sector 17', 'Sector 35', 'Mohali Phase 7'],
  Kochi: ['Kakkanad', 'Edappally', 'Vyttila'],
  Indore: ['Vijay Nagar', 'Palasia', 'Rau'],
  Lucknow: ['Gomti Nagar', 'Hazratganj', 'Aliganj'],
};
const BRANDS = [
  { name: 'Striker Zone', kinds: ['football5', 'boxcricket'] },
  { name: 'Corner Flag Arena', kinds: ['football7', 'football5'] },
  { name: 'Six Hitters', kinds: ['boxcricket', 'nets'] },
  { name: 'Smash Court', kinds: ['badminton', 'pickleball'] },
  { name: 'Rally Point', kinds: ['tennis', 'pickleball'] },
  { name: 'Hoop Yard', kinds: ['basketball'] },
  { name: 'Goal Rush', kinds: ['football5'] },
  { name: 'Pitch Point', kinds: ['football5', 'boxcricket', 'badminton'] },
  { name: 'Floodlight Fields', kinds: ['football7', 'boxcricket'] },
  { name: 'Net Run Sports', kinds: ['nets', 'boxcricket'] },
  { name: 'Shuttle House', kinds: ['badminton'] },
  { name: 'Volley Club', kinds: ['volleyball', 'badminton'] },
];
const KINDS = {
  football5: ['Football 5-a-side', 1100, 'Artificial grass'],
  football7: ['Football 7-a-side', 1900, 'Artificial grass'],
  boxcricket: ['Box cricket', 1000, 'Artificial grass'],
  nets: ['Cricket nets', 700, 'Synthetic'],
  badminton: ['Badminton', 450, 'Wooden'],
  pickleball: ['Pickleball', 550, 'Acrylic hard court'],
  tennis: ['Tennis', 800, 'Acrylic hard court'],
  basketball: ['Basketball', 850, 'Concrete'],
  volleyball: ['Volleyball', 600, 'Synthetic'],
};
const SPORT_WORD = {
  football5: 'Football', football7: 'Football', boxcricket: 'Cricket', nets: 'Cricket',
  badminton: 'Badminton', pickleball: 'Pickleball', tennis: 'Tennis', basketball: 'Basketball', volleyball: 'Volleyball',
};
// city price levels, so Mumbai and Gurugram cost more than Indore
const CITY_PRICE = { Mumbai: 1.3, Gurugram: 1.25, Delhi: 1.15, Bengaluru: 1.15, Pune: 1, Hyderabad: 1, Chennai: 1, Noida: 1.05, Kolkata: 0.9, Ahmedabad: 0.9, Chandigarh: 0.95, Kochi: 0.85, Jaipur: 0.85, Indore: 0.8, Lucknow: 0.8 };
const FEATURES = [
  'LED floodlights for night games', 'changing rooms with lockers', 'parking for 25 cars', 'drinking water and a first-aid kit',
  'a small canteen with snacks', 'shock-absorbing underlay', 'seating for spectators', 'equipment on rent', 'covered roof for the monsoon',
  'a coach available on weekends', 'clean washrooms', 'CCTV and a security guard',
];
const LANDMARK_KINDS = ['metro station', 'bus depot', 'police chowky', 'municipal school', 'petrol pump', 'D-Mart'];
const CATALOGUE_OWNERS = [
  ['Sameer Kulkarni', 'Pune'], ['Fatima Sheikh', 'Mumbai'], ['Karthik Iyer', 'Chennai'], ['Pooja Banerjee', 'Kolkata'],
  ['Jignesh Patel', 'Ahmedabad'], ['Rajat Sharma', 'Jaipur'], ['Simran Kaur', 'Chandigarh'], ['Anil Menon', 'Kochi'],
  ['Mohit Agarwal', 'Indore'], ['Shalini Srivastava', 'Lucknow'], ['Varun Bhatia', 'Gurugram'], ['Deepika Rao', 'Bengaluru'],
];

const roundTo50 = (n) => Math.round(n / 50) * 50;

export async function seedCatalog(target = 115) {
  const have = await Turf.countDocuments({});
  if (have >= target) return;
  const pw = await bcrypt.hash('demo123', 10);
  const owners = [];
  for (const [i, [name, city]] of CATALOGUE_OWNERS.entries()) {
    const email = `${name.split(' ')[0].toLowerCase()}.owner@turfbook.local`;
    owners.push(
      (await User.findOne({ email })) ||
        (await User.create({
          name, email, password: pw, role: 'owner', city, address: city, verified: i % 5 !== 4,
          businessName: `${name.split(' ')[1]} Sports`, mobile: `97${String(30000000 + i * 1234567).slice(0, 8)}`,
        }))
    );
  }
  const players = await User.find({ role: 'user' });
  const from = new Date();
  from.setDate(from.getDate() - 45);

  const plan = [];
  let n = 0;
  // walk cities and areas round-robin so every city gets a fair share
  const cities = Object.keys(CITY_AREAS);
  for (let round = 0; plan.length < target - have && round < 20; round++) {
    for (const city of cities) {
      const area = CITY_AREAS[city][round % CITY_AREAS[city].length];
      if (round >= CITY_AREAS[city].length * 2) continue;
      // two different brands per area: one in the first pass, another in the second
      const hash = [...area].reduce((a, ch) => a + ch.charCodeAt(0), 0);
      const pass = Math.floor(round / CITY_AREAS[city].length);
      const brand = BRANDS[(hash + pass * 5) % BRANDS.length];
      plan.push({ city, area, brand, i: n++ });
      if (plan.length >= target - have) break;
    }
  }

  let added = 0;
  for (const { city, area, brand, i } of plan) {
    const academyName = `${brand.name} ${area}`;
    if (await Turf.exists({ academyName })) continue;
    const owner = owners.find((o) => o.city === city) || owners[i % owners.length];
    const kinds = brand.kinds.slice(0, 1 + (i % brand.kinds.length));
    const features = [0, 1, 2].map((k) => FEATURES[(i * 3 + k * 5) % FEATURES.length]);
    const open = ['05:00', '06:00', '06:00', '07:00'][i % 4];
    const close = ['22:00', '23:00', '23:00', '22:00'][i % 4];
    const status = i % 23 === 7 ? 'pending' : i % 41 === 13 ? 'rejected' : 'approved';
    const turf = await Turf.create({
      owner: owner._id,
      academyName,
      sportsName: [...new Set(kinds.map((k) => SPORT_WORD[k]))].join(', '),
      duration: 60,
      date: from,
      openTime: open,
      closeTime: close,
      address: `${10 + ((i * 7) % 180)}, ${area} Main Road`,
      city,
      location: area,
      landmark: `Near ${area} ${LANDMARK_KINDS[i % LANDMARK_KINDS.length]}`,
      mobile: owner.mobile,
      description: `${kinds.map((k) => KINDS[k][0]).join(' and ')} with ${features[0]}, ${features[1]} and ${features[2]}`,
      status,
      adminNote: status === 'rejected' ? 'The phone number did not answer. Update it and resubmit' : '',
    });
    const sports = await Sport.create(
      kinds.map((k, j) => {
        const [sportsName, base, floor] = KINDS[k];
        const price = roundTo50(base * (CITY_PRICE[city] || 1) * (0.9 + ((i + j) % 5) * 0.05));
        return { turf: turf._id, owner: owner._id, sportsName, price, floor };
      })
    );
    added++;
    if (status !== 'approved' || !players.length) continue;
    // 0 to 4 played games with reviews
    const reviews = i % 5;
    for (let k = 0; k < reviews; k++) {
      const player = players[(i * 7 + k * 3) % players.length];
      const sport = sports[k % sports.length];
      const d = new Date();
      d.setDate(d.getDate() - (2 + ((i + k * 6) % 40)));
      const booking = await Booking.create({
        user: player._id, owner: owner._id, turf: turf._id, sport: sport._id, name: player.name, persons: 6 + ((i + k) % 9),
        amount: sport.price, mobile: player.mobile || '9000000000', address: player.address || city,
        date: d.toISOString().slice(0, 10), slot: ['07:00', '18:00', '19:00', '20:00', '21:00'][(i + k) % 5],
        cardHolder: player.name.toUpperCase(), cardLast4: String(1000 + ((i * 37 + k) % 9000)), status: 'completed',
      });
      const [rating, comment] = REVIEW_LINES[(i * 3 + k) % REVIEW_LINES.length];
      await Feedback.create({ user: player._id, owner: owner._id, turf: turf._id, booking: booking._id, rating, comment, createdAt: d });
    }
  }
  if (added) console.log(`Added ${added} catalogue turfs`);
}
