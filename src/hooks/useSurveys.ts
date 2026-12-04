import { useLiveQuery } from 'dexie-react-hooks';
import { getAllSurveys } from '../db/surveyRepository';

/** Entrevistas en vivo desde IndexedDB (más recientes primero). `undefined` mientras carga. */
export const useSurveys = () => useLiveQuery(getAllSurveys, []);
