/** Versión del esquema de datos. Se incluye en los respaldos JSON. */
export const SCHEMA_VERSION = 1;

/** Respuesta Sí/No; `undefined` significa "sin respuesta". */
export type YesNo = boolean | undefined;

export interface Survey {
  id: string;

  // Datos del establecimiento
  restaurantName: string;
  intervieweeName?: string;
  intervieweeRole?: string;
  intervieweeRoleOther?: string;
  location?: string;
  tableCount?: number;
  waiterCount?: number;

  // A. Operación diaria
  orderManagementMethod?: string;
  operation: {
    usualTables?: number;
    lunchWaiters?: number;
    kitchenCommunication?: string;
    additionalOrders?: string;
  };

  // B. Problemas y pérdidas
  problems: string[];
  problemDescription?: string;
  lastIncident?: string;
  currentSolution?: string;

  // C. Cobros
  payments: {
    usesYape?: boolean;
    usesPlin?: boolean;
    /** ¿Quién verifica los pagos? */
    verificationMethod?: string;
    /** ¿Cómo identifican a qué mesa corresponde cada pago? */
    tableIdentification?: string;
    fraudExperience?: boolean;
    fraudDescription?: string;
  };

  // D. Tecnología
  technology: {
    androidUsage?: boolean;
    wifi?: boolean;
    mobileData?: boolean;
    internetReliability?: string;
    appAdoption?: string;
  };

  // E. Validación comercial
  commercial: {
    wantsToTry?: boolean;
    interestLevel?: string;
    willingnessToPay?: string;
    /** Soles peruanos (S/). */
    expectedMonthlyPrice?: number;
  };

  observations?: string;

  /** ISO 8601. Fecha y hora de la entrevista (automática). */
  createdAt: string;
  /** ISO 8601. Última modificación. */
  updatedAt: string;
}

/** Datos editables (sin metadatos). */
export type SurveyData = Omit<Survey, 'id' | 'createdAt' | 'updatedAt'>;

/** Estado del formulario: los números se editan como texto. */
export interface SurveyFormValues {
  restaurantName: string;
  intervieweeName: string;
  intervieweeRole: string;
  intervieweeRoleOther: string;
  location: string;
  tableCount: string;
  waiterCount: string;

  orderManagementMethod: string;
  usualTables: string;
  lunchWaiters: string;
  kitchenCommunication: string;
  additionalOrders: string;

  problems: string[];
  problemDescription: string;
  lastIncident: string;
  currentSolution: string;

  usesYape: YesNo;
  usesPlin: YesNo;
  verificationMethod: string;
  tableIdentification: string;
  fraudExperience: YesNo;
  fraudDescription: string;

  androidUsage: YesNo;
  wifi: YesNo;
  mobileData: YesNo;
  internetReliability: string;
  appAdoption: string;

  wantsToTry: YesNo;
  interestLevel: string;
  willingnessToPay: string;
  expectedMonthlyPrice: string;

  observations: string;
}

/** Borrador autoguardado en IndexedDB mientras se llena el formulario. */
export interface SurveyDraft {
  /** 'new' para una entrevista nueva, o el id de la entrevista en edición. */
  key: string;
  values: SurveyFormValues;
  savedAt: string;
}

/** Formato del archivo de respaldo JSON. */
export interface BackupFile {
  app: 'cebicheos-research';
  schemaVersion: number;
  exportedAt: string;
  count: number;
  surveys: Survey[];
}
