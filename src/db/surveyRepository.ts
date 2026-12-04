import { db } from './database';
import { uuid } from '../utils/uuid';
import type { Survey, SurveyData, SurveyDraft, SurveyFormValues } from '../types/survey';

export const NEW_DRAFT_KEY = 'new';

/** Crea una entrevista y elimina el borrador de "nueva" en la misma transacción. */
export async function createSurvey(data: SurveyData): Promise<Survey> {
  const now = new Date().toISOString();
  const survey: Survey = { ...data, id: uuid(), createdAt: now, updatedAt: now };
  await db.transaction('rw', db.surveys, db.drafts, async () => {
    await db.surveys.add(survey);
    await db.drafts.delete(NEW_DRAFT_KEY);
  });
  return survey;
}

/** Actualiza una entrevista conservando su id y fecha de creación. */
export async function updateSurvey(id: string, data: SurveyData): Promise<Survey> {
  return db.transaction('rw', db.surveys, db.drafts, async () => {
    const existing = await db.surveys.get(id);
    if (!existing) throw new Error('La entrevista ya no existe.');
    const survey: Survey = { ...data, id, createdAt: existing.createdAt, updatedAt: new Date().toISOString() };
    await db.surveys.put(survey);
    await db.drafts.delete(id);
    return survey;
  });
}

export async function deleteSurvey(id: string): Promise<void> {
  await db.transaction('rw', db.surveys, db.drafts, async () => {
    await db.surveys.delete(id);
    await db.drafts.delete(id);
  });
}

export const getSurvey = (id: string) => db.surveys.get(id);

/** Todas las entrevistas, de la más reciente a la más antigua. */
export const getAllSurveys = () => db.surveys.orderBy('createdAt').reverse().toArray();

export const getSurveyIds = async () => new Set((await db.surveys.toCollection().primaryKeys()) as string[]);

/** Inserta o reemplaza en bloque (importación). Atómico: todo o nada. */
export async function bulkPutSurveys(surveys: Survey[]): Promise<void> {
  await db.transaction('rw', db.surveys, async () => {
    await db.surveys.bulkPut(surveys);
  });
}

// --- Borradores ---------------------------------------------------------

export const getDraft = (key: string) => db.drafts.get(key);

export async function saveDraft(key: string, values: SurveyFormValues): Promise<void> {
  const draft: SurveyDraft = { key, values, savedAt: new Date().toISOString() };
  await db.drafts.put(draft);
}

export const deleteDraft = (key: string) => db.drafts.delete(key);
