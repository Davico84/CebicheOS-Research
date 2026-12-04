import type { Survey } from '../types/survey';
import { FREQUENT_VALUES, NO_PROBLEM, PROBLEM_OPTIONS, labelOf } from './options';
import { normalizeText } from './format';

export interface DashboardStats {
  totalSurveys: number;
  restaurants: number;
  interested: number;
  willingToPay: number;
  maybePay: number;
  topProblems: { value: string; label: string; count: number }[];
  /** Indicadores de dolor: cuántas entrevistas cumplen la condición entre las que respondieron. */
  pain: { key: string; label: string; count: number; answered: number }[];
}

/** Cuenta entre las entrevistas que respondieron (`get` distinto de undefined/''). */
function ratio(surveys: Survey[], get: (s: Survey) => string | boolean | undefined, hit: (v: string | boolean) => boolean) {
  let answered = 0;
  let count = 0;
  for (const s of surveys) {
    const v = get(s);
    if (v === undefined || v === '' || v === 'no_sabe') continue;
    answered++;
    if (hit(v)) count++;
  }
  return { count, answered };
}

const frequent = (v: string | boolean) => typeof v === 'string' && FREQUENT_VALUES.includes(v);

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
    pain: [
      { key: 'missed', label: 'Olvidan cobrar adicionales cada semana o más', ...ratio(surveys, (s) => s.operation.missedChargeFrequency, frequent) },
      { key: 'kitchen', label: 'Errores u olvidos en cocina cada semana o más', ...ratio(surveys, (s) => s.operation.kitchenErrorFrequency, frequent) },
      { key: 'unidentified', label: 'Pagos sin mesa identificada cada semana o más', ...ratio(surveys, (s) => s.payments.unidentifiedPaymentFrequency, frequent) },
      { key: 'timing', label: 'Verifican el pago al cierre o no lo verifican', ...ratio(surveys, (s) => s.payments.verificationTiming, (v) => v === 'al_cierre' || v === 'no_verifican') },
      { key: 'paid', label: 'Ya pagaron antes por un sistema o app', ...ratio(surveys, (s) => s.paidForSolutionBefore, (v) => v === true) },
    ],
  };
}
