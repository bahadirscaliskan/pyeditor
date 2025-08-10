// Stats helpers module

export function getTodayKey() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function readStats() {
  try {
    return JSON.parse(localStorage.getItem('dailyStats') || '{}');
  } catch (e) {
    return {};
  }
}

export function writeStats(stats) {
  localStorage.setItem('dailyStats', JSON.stringify(stats));
}