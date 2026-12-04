import { bulkPutSurveys, getSurveyIds } from '../db/surveyRepository';
import type { GeoPoint, Survey } from '../types/survey';
import { UUID_RE } from '../utils/uuid';

const MAX_FILE_BYTES = 20 * 1024 * 1024;

export interface ImportInvalid {
  index: number;
  label: string;
  reason: string;
}

export interface ImportAnalysis {
  fileName: string;
  /** Entrevistas válidas (sin ids repetidos dentro del archivo). */
  valid: Survey[];
  /** Ids válidos que ya existen en este dispositivo. */
  existingIds: Set<string>;
  invalid: ImportInvalid[];
}

export type ImportMode = 'onlyNew' | 'replaceExisting';

export class ImportError extends Error {}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Lectores tipados: lanzan un mensaje legible si el tipo no corresponde. */
function optStr(o: Obj, key: string, path: string): string | undefined {
  const v = o[key];
  if (v === undefined || v === null || v === '') return undefined;
  if (typeof v !== 'string') throw new Error(`"${path}${key}" debe ser texto`);
  return v;
}
function optNum(o: Obj, key: string, path: string): number | undefined {
  const v = o[key];
  if (v === undefined || v === null || v === '') return undefined;
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`"${path}${key}" debe ser un número`);
  return v;
}
function optBool(o: Obj, key: string, path: string): boolean | undefined {
  const v = o[key];
  if (v === undefined || v === null) return undefined;
  if (typeof v !== 'boolean') throw new Error(`"${path}${key}" debe ser verdadero/falso`);
  return v;
}
function optStrArr(o: Obj, key: string, path: string): string[] | undefined {
  const v = o[key];
  if (v === undefined || v === null) return undefined;
  if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) throw new Error(`"${path}${key}" debe ser una lista de textos`);
  return [...new Set(v as string[])];
}
function optGeo(o: Obj): GeoPoint | undefined {
  const v = o.geo;
  if (v === undefined || v === null) return undefined;
  if (!isObj(v)) throw new Error('"geo" debe ser un objeto');
  const { latitude, longitude, accuracy } = v;
  if (typeof latitude !== 'number' || latitude < -90 || latitude > 90) throw new Error('"geo.latitude" inválida');
  if (typeof longitude !== 'number' || longitude < -180 || longitude > 180) throw new Error('"geo.longitude" inválida');
  if (typeof accuracy !== 'number' || !Number.isFinite(accuracy) || accuracy < 0) throw new Error('"geo.accuracy" inválida');
  return { latitude, longitude, accuracy, capturedAt: isoDate(v, 'capturedAt') };
}
function optObj(o: Obj, key: string): Obj {
  const v = o[key];
  if (v === undefined || v === null) return {};
  if (!isObj(v)) throw new Error(`"${key}" debe ser un objeto`);
  return v;
}
function isoDate(o: Obj, key: string): string {
  const v = o[key];
  if (typeof v !== 'string' || Number.isNaN(Date.parse(v))) throw new Error(`"${key}" no es una fecha válida`);
  return new Date(v).toISOString();
}

/** Valida y normaliza una entrevista. Descarta propiedades desconocidas. */
export function parseSurvey(raw: unknown): Survey {
  if (!isObj(raw)) throw new Error('no es un objeto');
  const id = raw.id;
  if (typeof id !== 'string' || !UUID_RE.test(id)) throw new Error('falta un identificador (id) válido');
  const restaurantName = optStr(raw, 'restaurantName', '')?.trim();
  if (!restaurantName) throw new Error('falta el nombre del restaurante');

  const problemsRaw = raw.problems ?? [];
  if (!Array.isArray(problemsRaw) || problemsRaw.some((p) => typeof p !== 'string')) {
    throw new Error('"problems" debe ser una lista de textos');
  }

  const op = optObj(raw, 'operation');
  const pay = optObj(raw, 'payments');
  const tech = optObj(raw, 'technology');
  const com = optObj(raw, 'commercial');
  const createdAt = isoDate(raw, 'createdAt');

  return {
    id: id.toLowerCase(),
    restaurantName,
    intervieweeName: optStr(raw, 'intervieweeName', ''),
    intervieweeRole: optStr(raw, 'intervieweeRole', ''),
    intervieweeRoleOther: optStr(raw, 'intervieweeRoleOther', ''),
    location: optStr(raw, 'location', ''),
    geo: optGeo(raw),
    tableCount: optNum(raw, 'tableCount', ''),
    waiterCount: optNum(raw, 'waiterCount', ''),
    orderManagementMethod: optStr(raw, 'orderManagementMethod', ''),
    operation: {
      usualTables: optNum(op, 'usualTables', 'operation.'),
      lunchWaiters: optNum(op, 'lunchWaiters', 'operation.'),
      kitchenCommunicationMethods: optStrArr(op, 'kitchenCommunicationMethods', 'operation.'),
      kitchenCommunication: optStr(op, 'kitchenCommunication', 'operation.'),
      kitchenErrorFrequency: optStr(op, 'kitchenErrorFrequency', 'operation.'),
      additionalOrderHandling: optStrArr(op, 'additionalOrderHandling', 'operation.'),
      additionalOrders: optStr(op, 'additionalOrders', 'operation.'),
      missedChargeFrequency: optStr(op, 'missedChargeFrequency', 'operation.'),
    },
    problems: [...new Set(problemsRaw as string[])],
    problemDescription: optStr(raw, 'problemDescription', ''),
    lastIncident: optStr(raw, 'lastIncident', ''),
    currentSolutionMethods: optStrArr(raw, 'currentSolutionMethods', ''),
    currentSolution: optStr(raw, 'currentSolution', ''),
    paidForSolutionBefore: optBool(raw, 'paidForSolutionBefore', ''),
    payments: {
      usesYape: optBool(pay, 'usesYape', 'payments.'),
      usesPlin: optBool(pay, 'usesPlin', 'payments.'),
      verifiedBy: optStrArr(pay, 'verifiedBy', 'payments.'),
      verificationMethod: optStr(pay, 'verificationMethod', 'payments.'),
      verificationTiming: optStr(pay, 'verificationTiming', 'payments.'),
      tableIdentificationMethods: optStrArr(pay, 'tableIdentificationMethods', 'payments.'),
      tableIdentification: optStr(pay, 'tableIdentification', 'payments.'),
      unidentifiedPaymentFrequency: optStr(pay, 'unidentifiedPaymentFrequency', 'payments.'),
      fraudExperience: optBool(pay, 'fraudExperience', 'payments.'),
      fraudDescription: optStr(pay, 'fraudDescription', 'payments.'),
    },
    technology: {
      androidUsage: optBool(tech, 'androidUsage', 'technology.'),
      wifi: optBool(tech, 'wifi', 'technology.'),
      mobileData: optBool(tech, 'mobileData', 'technology.'),
      internetReliability: optStr(tech, 'internetReliability', 'technology.'),
      appAdoption: optStr(tech, 'appAdoption', 'technology.'),
    },
    commercial: {
      wantsToTry: optBool(com, 'wantsToTry', 'commercial.'),
      interestLevel: optStr(com, 'interestLevel', 'commercial.'),
      willingnessToPay: optStr(com, 'willingnessToPay', 'commercial.'),
      expectedMonthlyPrice: optNum(com, 'expectedMonthlyPrice', 'commercial.'),
    },
    observations: optStr(raw, 'observations', ''),
    createdAt,
    updatedAt: raw.updatedAt === undefined ? createdAt : isoDate(raw, 'updatedAt'),
  };
}

/** Lee el archivo y valida su estructura completa. No modifica la base de datos. */
export async function analyzeImportFile(file: File): Promise<ImportAnalysis> {
  if (file.size > MAX_FILE_BYTES) throw new ImportError('El archivo es demasiado grande (máx. 20 MB).');

  let parsed: unknown;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new ImportError('El archivo no es un JSON válido.');
  }

  let list: unknown;
  if (Array.isArray(parsed)) list = parsed;
  else if (isObj(parsed) && parsed.app === 'cebicheos-research' && Array.isArray(parsed.surveys)) list = parsed.surveys;
  else throw new ImportError('El archivo no es un respaldo de CebicheOS Research.');

  const byId = new Map<string, Survey>();
  const invalid: ImportInvalid[] = [];
  (list as unknown[]).forEach((raw, index) => {
    try {
      const s = parseSurvey(raw);
      const prev = byId.get(s.id);
      // Si el mismo id aparece dos veces en el archivo, se conserva la versión más reciente.
      if (!prev || prev.updatedAt < s.updatedAt) byId.set(s.id, s);
    } catch (e) {
      const label = isObj(raw) && typeof raw.restaurantName === 'string' ? raw.restaurantName : `Registro ${index + 1}`;
      invalid.push({ index, label, reason: e instanceof Error ? e.message : 'formato inválido' });
    }
  });

  const valid = [...byId.values()];
  const current = await getSurveyIds();
  const existingIds = new Set(valid.filter((s) => current.has(s.id)).map((s) => s.id));
  return { fileName: file.name, valid, existingIds, invalid };
}

/** Aplica la importación. Devuelve la cantidad de registros escritos. */
export async function applyImport(analysis: ImportAnalysis, mode: ImportMode): Promise<number> {
  const toWrite =
    mode === 'onlyNew' ? analysis.valid.filter((s) => !analysis.existingIds.has(s.id)) : analysis.valid;
  if (toWrite.length > 0) await bulkPutSurveys(toWrite);
  return toWrite.length;
}
