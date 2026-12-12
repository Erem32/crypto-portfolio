const HOUR = 3_600_000;

/**
 * Evenly spaced, round axis ticks for a price chart: every 4 hours for one
 * day, midnights for a week, every 5th midnight for a month and the 1st of
 * each month for a year. All in the viewer's local time.
 */
export function chartTicks(range, min, max) {
  const ticks = [];
  if (range === "1d") {
    const start = new Date(min);
    start.setMinutes(0, 0, 0);
    start.setHours(Math.ceil(start.getHours() / 4) * 4);
    for (let t = start.getTime(); t <= max; t += 4 * HOUR) ticks.push(t);
    return ticks.filter((t) => t >= min);
  }
  const day = new Date(min);
  day.setHours(0, 0, 0, 0);
  if (range === "1y") {
    day.setDate(1);
    day.setMonth(day.getMonth() + 1);
    for (; day.getTime() <= max; day.setMonth(day.getMonth() + 1)) ticks.push(day.getTime());
    return ticks;
  }
  const step = range === "30d" ? 5 : 1;
  day.setDate(day.getDate() + 1);
  for (; day.getTime() <= max; day.setDate(day.getDate() + step)) ticks.push(day.getTime());
  return ticks;
}
