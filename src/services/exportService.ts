import { getAllSurveys } from '../db/surveyRepository';
import { SCHEMA_VERSION, type BackupFile, type Survey } from '../types/survey';
import { downloadFile } from '../utils/download';
import { fileStamp, formatDateTime } from '../utils/format';
import {
  APP_ADOPTION_OPTIONS,
  INTEREST_OPTIONS,
  INTERNET_RELIABILITY_OPTIONS,
  ORDER_METHOD_OPTIONS,
  PROBLEM_OPTIONS,
  ROLE_OPTIONS,
  WILLINGNESS_OPTIONS,
  labelOf,
  yesNoLabel,
} from '../utils/options';

export type CsvSeparator = ';' | ',';

type Cell = string | number | undefined;

const CSV_COLUMNS: [string, (s: Survey) => Cell][] = [
  ['ID', (s) => s.id],
  ['Fecha de registro', (s) => formatDateTime(s.createdAt)],
  ['Última edición', (s) => formatDateTime(s.updatedAt)],
  ['Restaurante', (s) => s.restaurantName],
  ['Entrevistado', (s) => s.intervieweeName],
  [
    'Cargo',
    (s) =>
      s.intervieweeRole === 'otro' && s.intervieweeRoleOther
        ? `Otro: ${s.intervieweeRoleOther}`
        : labelOf(ROLE_OPTIONS, s.intervieweeRole),
  ],
  ['Ubicación', (s) => s.location],
  ['N° de mesas', (s) => s.tableCount],
  ['N° de mozos', (s) => s.waiterCount],
  ['Método de registro de pedidos', (s) => labelOf(ORDER_METHOD_OPTIONS, s.orderManagementMethod)],
  ['Mesas atendidas normalmente', (s) => s.operation.usualTables],
  ['Mozos en el almuerzo', (s) => s.operation.lunchWaiters],
  ['Comunicación de pedidos a cocina', (s) => s.operation.kitchenCommunication],
  ['Cuando el cliente agrega platos/bebidas', (s) => s.operation.additionalOrders],
  ['Problemas identificados', (s) => s.problems.map((p) => labelOf(PROBLEM_OPTIONS, p)).join(' | ')],
  ['Problema más frecuente', (s) => s.problemDescription],
  ['Último error', (s) => s.lastIncident],
  ['Solución actual', (s) => s.currentSolution],
  ['Acepta Yape', (s) => yesNoLabel(s.payments.usesYape)],
  ['Acepta Plin', (s) => yesNoLabel(s.payments.usesPlin)],
  ['Quién verifica los pagos', (s) => s.payments.verificationMethod],
  ['Cómo identifican la mesa del pago', (s) => s.payments.tableIdentification],
  ['Problemas con capturas falsas', (s) => yesNoLabel(s.payments.fraudExperience)],
  ['Detalle capturas falsas', (s) => s.payments.fraudDescription],
  ['Usan celulares Android', (s) => yesNoLabel(s.technology.androidUsage)],
  ['Tienen Wi-Fi', (s) => yesNoLabel(s.technology.wifi)],
  ['Usan datos móviles', (s) => yesNoLabel(s.technology.mobileData)],
  ['Frecuencia de fallas de internet', (s) => labelOf(INTERNET_RELIABILITY_OPTIONS, s.technology.internetReliability)],
  ['Usaría una app sencilla', (s) => labelOf(APP_ADOPTION_OPTIONS, s.technology.appAdoption)],
  ['Interés en probar CebicheOS', (s) => yesNoLabel(s.commercial.wantsToTry)],
  ['Nivel de interés', (s) => labelOf(INTEREST_OPTIONS, s.commercial.interestLevel)],
  ['Dispuesto a pagar', (s) => labelOf(WILLINGNESS_OPTIONS, s.commercial.willingnessToPay)],
  ['Precio mensual razonable (S/)', (s) => s.commercial.expectedMonthlyPrice],
  ['Observaciones', (s) => s.observations],
];

function csvCell(value: Cell, sep: CsvSeparator): string {
  if (value === undefined) return '';
  let text = typeof value === 'number' ? (sep === ';' ? String(value).replace('.', ',') : String(value)) : value;
  // Evita que Excel interprete el texto como fórmula (inyección CSV).
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (text.includes(sep) || /["\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

/**
 * CSV compatible con Excel: UTF-8 con BOM (tildes y ñ correctas), saltos CRLF.
 * Con separador ';' los decimales usan coma (Excel en configuración regional latina).
 */
export function buildCsv(surveys: Survey[], sep: CsvSeparator): string {
  const lines = [CSV_COLUMNS.map(([h]) => csvCell(h, sep)).join(sep)];
  for (const s of surveys) lines.push(CSV_COLUMNS.map(([, get]) => csvCell(get(s), sep)).join(sep));
  return '﻿' + lines.join('\r\n') + '\r\n';
}

export function buildBackup(surveys: Survey[]): BackupFile {
  return {
    app: 'cebicheos-research',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    count: surveys.length,
    surveys,
  };
}

/** Exporta a CSV. Devuelve la cantidad de entrevistas exportadas. */
export async function exportCsv(sep: CsvSeparator): Promise<number> {
  const surveys = await getAllSurveys();
  downloadFile(buildCsv(surveys, sep), `cebicheos-research_${fileStamp()}.csv`, 'text/csv;charset=utf-8');
  return surveys.length;
}

/** Exporta el respaldo completo a JSON. Devuelve la cantidad exportada. */
export async function exportJson(): Promise<number> {
  const surveys = await getAllSurveys();
  downloadFile(
    JSON.stringify(buildBackup(surveys), null, 2),
    `cebicheos-research_respaldo_${fileStamp()}.json`,
    'application/json',
  );
  return surveys.length;
}
