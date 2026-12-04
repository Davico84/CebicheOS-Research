import { useCallback, useEffect, useRef } from 'react';
import { saveDraft } from '../db/surveyRepository';
import type { SurveyFormValues } from '../types/survey';

/**
 * Guarda el formulario en IndexedDB (tabla drafts) poco después de cada cambio y al
 * ocultar la app, para no perder respuestas si se cierra la pestaña o se apaga la tablet.
 */
export function useDraftAutosave(key: string, values: SurveyFormValues, dirty: boolean) {
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef({ values, dirty, enabled: true });
  latest.current.values = values;
  latest.current.dirty = dirty;

  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    const { values: v, dirty: d, enabled } = latest.current;
    if (enabled && d) void saveDraft(key, v).catch(() => {});
  }, [key]);

  useEffect(() => {
    if (!dirty) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 500);
    return () => window.clearTimeout(timer.current);
  }, [values, dirty, flush]);

  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && flush();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flush]);

  /** Detiene el autoguardado (tras guardar definitivamente o descartar). */
  const stop = useCallback(() => {
    window.clearTimeout(timer.current);
    latest.current.enabled = false;
  }, []);

  const resume = useCallback(() => {
    latest.current.enabled = true;
  }, []);

  return { stop, resume };
}
