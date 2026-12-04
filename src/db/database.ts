import Dexie, { type EntityTable } from 'dexie';
import type { Survey, SurveyDraft } from '../types/survey';

export const DB_NAME = 'cebicheos_research';

export const db = new Dexie(DB_NAME) as Dexie & {
  surveys: EntityTable<Survey, 'id'>;
  drafts: EntityTable<SurveyDraft, 'key'>;
};

// Solo se indexan los campos usados para ordenar/consultar; el resto se guarda igual.
db.version(1).stores({
  surveys: 'id, restaurantName, createdAt, updatedAt',
  drafts: 'key',
});
