import { getAllSurveys } from '../db/surveyRepository';
import { SCHEMA_VERSION, type BackupFile, type Survey } from '../types/survey';
import { downloadFile } from '../utils/download';
import { fileStamp, formatDateTime } from '../utils/format';
import { googleMapsUrl } from '../utils/geo';
import {
  CURRENT_SOLUTION_OPTIONS,
  FREQUENCY_OPTIONS,
  VERIFICATION_TIMING_OPTIONS,
  ADDITIONAL_ORDER_OPTIONS,
  KITCHEN_COMM_OPTIONS,
  TABLE_ID_OPTIONS,
  VERIFIER_OPTIONS,
  labelsOf,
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
  ['Latitud', (s) => s.geo?.latitude],
  ['Longitud', (s) => s.geo?.longitude],
  ['Precisión GPS (m)', (s) => s.geo?.accuracy],
  ['Google Maps', (s) => (s.geo ? googleMapsUrl(s.geo) : undefined)],
  ['N° de mesas', (s) => s.tableCount],
  ['N° de mozos', (s) => s.waiterCount],
  ['Método de registro de pedidos', (s) => labelOf(ORDER_METHOD_OPTIONS, s.orderManagementMethod)],
  ['Mesas atendidas normalmente', (s) => s.operation.usualTables],
  ['Mozos en el almuerzo', (s) => s.operation.lunchWaiters],
  ['Comunicación de pedidos a cocina', (s) => labelsOf(KITCHEN_COMM_OPTIONS, s.operation.kitchenCommunicationMethods)],
  ['Comunicación a cocina (nota)', (s) => s.operation.kitchenCommunication],
  ['Frecuencia de errores en cocina', (s) => labelOf(FREQUENCY_OPTIONS, s.operation.kitchenErrorFrequency)],
  ['Cuando el cliente agrega platos/bebidas', (s) => labelsOf(ADDITIONAL_ORDER_OPTIONS, s.operation.additionalOrderHandling)],
  ['Platos/bebidas adicionales (nota)', (s) => s.operation.additionalOrders],
  ['Frecuencia de adicionales sin cobrar', (s) => labelOf(FREQUENCY_OPTIONS, s.operation.missedChargeFrequency)],
  ['Problemas identificados', (s) => s.problems.map((p) => labelOf(PROBLEM_OPTIONS, p)).join(' | ')],
  ['Problema más frecuente', (s) => s.problemDescription],
  ['Último error', (s) => s.lastIncident],
  ['Solución actual', (s) => labelsOf(CURRENT_SOLUTION_OPTIONS, s.currentSolutionMethods)],
  ['Solución actual (nota)', (s) => s.currentSolution],
  ['Pagó antes por un sistema o app', (s) => yesNoLabel(s.paidForSolutionBefore)],
  ['Acepta Yape', (s) => yesNoLabel(s.payments.usesYape)],
  ['Acepta Plin', (s) => yesNoLabel(s.payments.usesPlin)],
  ['Quién verifica los pagos', (s) => labelsOf(VERIFIER_OPTIONS, s.payments.verifiedBy)],
  ['Verificación de pagos (nota)', (s) => s.payments.verificationMethod],
  ['Cuándo verifican el pago', (s) => labelOf(VERIFICATION_TIMING_OPTIONS, s.payments.verificationTiming)],
  ['Cómo identifican la mesa del pago', (s) => labelsOf(TABLE_ID_OPTIONS, s.payments.tableIdentificationMethods)],
  ['Identificación de mesa (nota)', (s) => s.payments.tableIdentification],
  ['Frecuencia de pagos sin mesa identificada', (s) => labelOf(FREQUENCY_OPTIONS, s.payments.unidentifiedPaymentFrequency)],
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
  let text: string;
  if (typeof value === 'number') {
    // Números (incluidas coordenadas negativas) se exportan como número, sin protección de fórmula.
    text = sep === ';' ? String(value).replace('.', ',') : String(value);
  } else {
    text = value;
    // Evita que Excel interprete el texto como fórmula (inyección CSV).
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  }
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
