import type { SurveyData, SurveyFormValues } from '../types/survey';

export const emptyFormValues = (): SurveyFormValues => ({
  restaurantName: '',
  intervieweeName: '',
  intervieweeRole: '',
  intervieweeRoleOther: '',
  location: '',
  geo: undefined,
  tableCount: '',
  waiterCount: '',
  orderManagementMethod: '',
  usualTables: '',
  lunchWaiters: '',
  kitchenCommunicationMethods: [],
  kitchenCommunication: '',
  kitchenErrorFrequency: '',
  additionalOrderHandling: [],
  additionalOrders: '',
  missedChargeFrequency: '',
  problems: [],
  problemDescription: '',
  lastIncident: '',
  currentSolutionMethods: [],
  currentSolution: '',
  paidForSolutionBefore: undefined,
  usesYape: undefined,
  usesPlin: undefined,
  verifiedBy: [],
  verificationMethod: '',
  verificationTiming: '',
  tableIdentificationMethods: [],
  tableIdentification: '',
  unidentifiedPaymentFrequency: '',
  fraudExperience: undefined,
  fraudDescription: '',
  androidUsage: undefined,
  wifi: undefined,
  mobileData: undefined,
  internetReliability: '',
  appAdoption: '',
  wantsToTry: undefined,
  interestLevel: '',
  willingnessToPay: '',
  expectedMonthlyPrice: '',
  observations: '',
});

const txt = (s: string): string | undefined => {
  const t = s.trim();
  return t === '' ? undefined : t;
};

/** Convierte texto a número; '' => undefined. Acepta coma decimal. */
export function parseNumber(s: string): number | undefined {
  const t = s.trim().replace(',', '.');
  if (t === '') return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : undefined;
}

const str = (n: number | undefined) => (n === undefined ? '' : String(n));

export interface FormErrors {
  [field: string]: string;
}

/** Valida el formulario. Solo el nombre del restaurante es obligatorio. */
export function validateForm(v: SurveyFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!v.restaurantName.trim()) errors.restaurantName = 'Ingresa el nombre del restaurante.';

  const intFields: [keyof SurveyFormValues, string][] = [
    ['tableCount', 'mesas'],
    ['waiterCount', 'mozos'],
    ['usualTables', 'mesas'],
    ['lunchWaiters', 'mozos'],
  ];
  for (const [key, what] of intFields) {
    const raw = v[key] as string;
    if (raw.trim() === '') continue;
    const n = parseNumber(raw);
    if (n === undefined || !Number.isInteger(n) || n < 0 || n > 999) {
      errors[key] = `Ingresa un número entero válido de ${what}.`;
    }
  }
  if (v.expectedMonthlyPrice.trim() !== '') {
    const n = parseNumber(v.expectedMonthlyPrice);
    if (n === undefined || n < 0 || n > 100000) errors.expectedMonthlyPrice = 'Ingresa un monto válido en soles.';
  }
  return errors;
}

export function formToSurveyData(v: SurveyFormValues): SurveyData {
  const role = txt(v.intervieweeRole);
  return {
    restaurantName: v.restaurantName.trim(),
    intervieweeName: txt(v.intervieweeName),
    intervieweeRole: role,
    intervieweeRoleOther: role === 'otro' ? txt(v.intervieweeRoleOther) : undefined,
    location: txt(v.location),
    geo: v.geo,
    tableCount: parseNumber(v.tableCount),
    waiterCount: parseNumber(v.waiterCount),
    orderManagementMethod: txt(v.orderManagementMethod),
    operation: {
      usualTables: parseNumber(v.usualTables),
      lunchWaiters: parseNumber(v.lunchWaiters),
      kitchenCommunicationMethods: [...v.kitchenCommunicationMethods],
      kitchenCommunication: txt(v.kitchenCommunication),
      kitchenErrorFrequency: txt(v.kitchenErrorFrequency),
      additionalOrderHandling: [...v.additionalOrderHandling],
      additionalOrders: txt(v.additionalOrders),
      missedChargeFrequency: txt(v.missedChargeFrequency),
    },
    problems: [...v.problems],
    problemDescription: txt(v.problemDescription),
    lastIncident: txt(v.lastIncident),
    currentSolutionMethods: [...v.currentSolutionMethods],
    currentSolution: txt(v.currentSolution),
    paidForSolutionBefore: v.paidForSolutionBefore,
    payments: {
      usesYape: v.usesYape,
      usesPlin: v.usesPlin,
      verifiedBy: [...v.verifiedBy],
      verificationMethod: txt(v.verificationMethod),
      verificationTiming: txt(v.verificationTiming),
      tableIdentificationMethods: [...v.tableIdentificationMethods],
      tableIdentification: txt(v.tableIdentification),
      unidentifiedPaymentFrequency: txt(v.unidentifiedPaymentFrequency),
      fraudExperience: v.fraudExperience,
      fraudDescription: v.fraudExperience === true ? txt(v.fraudDescription) : undefined,
    },
    technology: {
      androidUsage: v.androidUsage,
      wifi: v.wifi,
      mobileData: v.mobileData,
      internetReliability: txt(v.internetReliability),
      appAdoption: txt(v.appAdoption),
    },
    commercial: {
      wantsToTry: v.wantsToTry,
      interestLevel: txt(v.interestLevel),
      willingnessToPay: txt(v.willingnessToPay),
      expectedMonthlyPrice: parseNumber(v.expectedMonthlyPrice),
    },
    observations: txt(v.observations),
  };
}

export function surveyToForm(s: SurveyData): SurveyFormValues {
  return {
    restaurantName: s.restaurantName,
    intervieweeName: s.intervieweeName ?? '',
    intervieweeRole: s.intervieweeRole ?? '',
    intervieweeRoleOther: s.intervieweeRoleOther ?? '',
    location: s.location ?? '',
    geo: s.geo,
    tableCount: str(s.tableCount),
    waiterCount: str(s.waiterCount),
    orderManagementMethod: s.orderManagementMethod ?? '',
    usualTables: str(s.operation.usualTables),
    lunchWaiters: str(s.operation.lunchWaiters),
    kitchenCommunicationMethods: [...(s.operation.kitchenCommunicationMethods ?? [])],
    kitchenCommunication: s.operation.kitchenCommunication ?? '',
    kitchenErrorFrequency: s.operation.kitchenErrorFrequency ?? '',
    additionalOrderHandling: [...(s.operation.additionalOrderHandling ?? [])],
    additionalOrders: s.operation.additionalOrders ?? '',
    missedChargeFrequency: s.operation.missedChargeFrequency ?? '',
    problems: [...s.problems],
    problemDescription: s.problemDescription ?? '',
    lastIncident: s.lastIncident ?? '',
    currentSolutionMethods: [...(s.currentSolutionMethods ?? [])],
    currentSolution: s.currentSolution ?? '',
    paidForSolutionBefore: s.paidForSolutionBefore,
    usesYape: s.payments.usesYape,
    usesPlin: s.payments.usesPlin,
    verifiedBy: [...(s.payments.verifiedBy ?? [])],
    verificationMethod: s.payments.verificationMethod ?? '',
    verificationTiming: s.payments.verificationTiming ?? '',
    tableIdentificationMethods: [...(s.payments.tableIdentificationMethods ?? [])],
    tableIdentification: s.payments.tableIdentification ?? '',
    unidentifiedPaymentFrequency: s.payments.unidentifiedPaymentFrequency ?? '',
    fraudExperience: s.payments.fraudExperience,
    fraudDescription: s.payments.fraudDescription ?? '',
    androidUsage: s.technology.androidUsage,
    wifi: s.technology.wifi,
    mobileData: s.technology.mobileData,
    internetReliability: s.technology.internetReliability ?? '',
    appAdoption: s.technology.appAdoption ?? '',
    wantsToTry: s.commercial.wantsToTry,
    interestLevel: s.commercial.interestLevel ?? '',
    willingnessToPay: s.commercial.willingnessToPay ?? '',
    expectedMonthlyPrice: str(s.commercial.expectedMonthlyPrice),
    observations: s.observations ?? '',
  };
}
