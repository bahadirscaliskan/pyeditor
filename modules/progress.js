// Progress helpers module

export function calculateLevel(score) {
  if (score < 21) return 1;
  if (score < 51) return 2;
  if (score < 101) return 3;
  return 4;
}

export function calculateLevelProgress(score) {
  if (score < 21) return (score / 20) * 100;
  if (score < 51) return ((score - 20) / 30) * 100;
  if (score < 101) return ((score - 50) / 50) * 100;
  return 100;
}

export function getLevelBadge(level) {
  switch (level) {
    case 1: return 'Çaylak';
    case 2: return 'Gelişen';
    case 3: return 'Usta Adayı';
    default: return 'Usta Kodlayıcı';
  }
}

export function overallProgress(completedCount, totalCount) {
  if (!totalCount) return 0;
  return Math.round((completedCount / totalCount) * 100);
}