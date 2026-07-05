import type { BusinessHours } from './types.js';

export function isOpen(hours: BusinessHours | null | undefined, now: Date): boolean {
  if (!hours || !hours.weekly || hours.weekly.length === 0) return true;
  
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: hours.tz,
    weekday: 'long',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(now);

  const dayName = parts.find(p => p.type === 'weekday')?.value;
  const hour = parts.find(p => p.type === 'hour')?.value;
  const minute = parts.find(p => p.type === 'minute')?.value;
  
  if (!dayName || !hour || !minute) return true;
  
  const dayMap: Record<string, number> = {
    Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6
  };
  
  const currentDay = dayMap[dayName];
  if (currentDay === undefined) return true;
  
  let hNum = parseInt(hour, 10);
  if (hNum === 24) hNum = 0; // standard formatting fix
  const currentMinutes = hNum * 60 + parseInt(minute, 10);
  
  const todayRule = hours.weekly.find(r => r.day === currentDay);
  const prevDay = (currentDay + 6) % 7;
  const yesterdayRule = hours.weekly.find(r => r.day === prevDay);
  
  const parseTime = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  };
  
  if (todayRule) {
    const open = parseTime(todayRule.open);
    const close = parseTime(todayRule.close);
    if (close > open) {
      if (currentMinutes >= open && currentMinutes < close) return true;
    } else {
      // overnight
      if (currentMinutes >= open) return true;
    }
  }
  
  if (yesterdayRule) {
    const open = parseTime(yesterdayRule.open);
    const close = parseTime(yesterdayRule.close);
    if (close < open) {
      if (currentMinutes < close) return true;
    }
  }
  
  return false;
}
