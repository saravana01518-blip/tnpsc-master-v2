const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function getIstDayIndex(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return Math.floor((d.getTime() + IST_OFFSET_MS) / DAY_MS);
}

export function calculateUpdatedStreak(streak = {}, now = new Date()) {
  const todayIdx = getIstDayIndex(now);
  const current = streak.currentCount || 0;
  const longest = streak.longestCount || 0;

  if (!streak.lastPracticeDate) {
    const nextCurrent = 1;
    return {
      currentCount: nextCurrent,
      longestCount: Math.max(longest, nextCurrent),
      lastPracticeDate: now,
    };
  }

  const lastIdx = getIstDayIndex(streak.lastPracticeDate);
  const diffDays = todayIdx - lastIdx;

  if (diffDays <= 0) {
    const nextCurrent = current > 0 ? current : 1;
    return {
      currentCount: nextCurrent,
      longestCount: Math.max(longest, nextCurrent),
      lastPracticeDate: now,
    };
  }

  if (diffDays === 1) {
    const nextCurrent = current + 1;
    return {
      currentCount: nextCurrent,
      longestCount: Math.max(longest, nextCurrent),
      lastPracticeDate: now,
    };
  }

  return {
    currentCount: 1,
    longestCount: Math.max(longest, 1),
    lastPracticeDate: now,
  };
}

export function getEffectiveStreak(streak = {}, now = new Date()) {
  if (!streak.lastPracticeDate) {
    return {
      currentCount: 0,
      longestCount: streak.longestCount || 0,
      lastPracticeDate: null,
    };
  }

  const diffDays = getIstDayIndex(now) - getIstDayIndex(streak.lastPracticeDate);
  return {
    currentCount: diffDays > 1 ? 0 : streak.currentCount || 0,
    longestCount: streak.longestCount || 0,
    lastPracticeDate: streak.lastPracticeDate,
  };
}
