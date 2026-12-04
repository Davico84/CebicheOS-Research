import type { Survey } from '../types/survey';
import { NO_PROBLEM, PROBLEM_OPTIONS, labelOf } from './options';
import { normalizeText } from './format';

export interface DashboardStats {
  totalSurveys: number;
  restaurants: number;
  interested: number;
  willingToPay: number;
  maybePay: number;
  topProblems: { value: string; label: string; count: number }[];
}

const isInterested = (s: Survey) =>
  s.commercial.wantsToTry === true || s.commercial.interestLevel === 'alto' || s.commercial.interestLevel === 'medio';

/**
 * Indicadores por restaurante (no por entrevista): si un restaurante fue entrevistado
 * más de una vez, cuenta una sola vez y basta que alguna entrevista cumpla la condición.
 */
export function computeStats(surveys: Survey[]): DashboardStats {
  const byRestaurant = new Map<string, Survey[]>();
  for (const s of surveys) {
    const key = normalizeText(s.restaurantName);
    byRestaurant.set(key, [...(byRestaurant.get(key) ?? []), s]);
  }
  const groups = [...byRestaurant.values()];

  const counts = new Map<string, number>();
  for (const s of surveys) {
    for (const p of new Set(s.problems)) {
      if (p !== NO_PROBLEM) counts.set(p, (counts.get(p) ?? 0) + 1);
    }
  }

  return {
    totalSurveys: surveys.length,
    restaurants: groups.length,
    interested: groups.filter((g) => g.some(isInterested)).length,
    willingToPay: groups.filter((g) => g.some((s) => s.commercial.willingnessToPay === 'si')).length,
    maybePay: groups.filter(
      (g) =>
        !g.some((s) => s.commercial.willingnessToPay === 'si') &&
        g.some((s) => s.commercial.willingnessToPay === 'depende'),
    ).length,
    topProblems: [...counts.entries()]
      .map(([value, count]) => ({ value, label: labelOf(PROBLEM_OPTIONS, value), count }))
      .sort((a, b) => b.count - a.count),
  };
}
