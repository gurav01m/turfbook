// Builds the list of slot start times for a turf, e.g. ["06:00", "07:00", ...]
export function buildSlots(openTime = '06:00', closeTime = '23:00', duration = 60) {
  const toMin = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const pad = (n) => String(n).padStart(2, '0');
  const slots = [];
  for (let t = toMin(openTime); t + duration <= toMin(closeTime); t += duration) {
    slots.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
  }
  return slots;
}
