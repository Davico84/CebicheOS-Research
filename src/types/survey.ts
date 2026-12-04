/** Versión del esquema de datos. Se incluye en los respaldos JSON. */
export const SCHEMA_VERSION = 3;

/** Respuesta Sí/No; `undefined` significa "sin respuesta". */
export type YesNo = boolean | undefined;

/** Coordenadas tomadas del GPS del equipo (funciona sin datos móviles). */
export interface GeoPoint {
  latitude: number;
  longitude: number;
  /** Precisión estimada en metros. */
  accuracy: number;
  /** ISO 8601. */
  capturedAt: string;
}

export interface Survey {
  id: string;

  // Datos del establecimiento
  restaurantName: string;
  intervieweeName?: string;
  intervieweeRole?: string;
  intervieweeRoleOther?: string;
  location?: string;
  geo?: GeoPoint;
  tableCount?: number;
  waiterCount?: number;

  // A. Operación diaria
  orderManagementMethod?: string;
  operation: {
    usualTables?: number;
    lunchWaiters?: number;
    /** Opciones: cómo comunican los pedidos a cocina. */
    kitchenCommunicationMethods?: string[];
    /** Nota opcional (en v1 era la respuesta abierta). */
    kitchenCommunication?: string;
    /** Frecuencia: cocina prepara algo equivocado u olvida un pedido. */
    kitchenErrorFrequency?: string;
    /** Opciones: qué pasa cuando el cliente agrega platos o bebidas. */
    additionalOrderHandling?: string[];
    /** Nota opcional (en v1 era la respuesta abierta). */
    additionalOrders?: string;
    /** Frecuencia: se olvida cobrar algo adicional. */
    missedChargeFrequency?: string;
  };

  // B. Problemas y pérdidas
  problems: string[];
  problemDescription?: string;
  lastIncident?: string;
  /** Opciones: qué solución utilizan actualmente. */
  currentSolutionMethods?: string[];
  /** Nota opcional (en v1-v2 era la respuesta abierta). */
  currentSolution?: string;
  /** ¿Han pagado alguna vez por un sistema o app para esto? */
  paidForSolutionBefore?: boolean;

  // C. Cobros
  payments: {
    usesYape?: boolean;
    usesPlin?: boolean;
    /** Opciones: ¿quién verifica los pagos? */
    verifiedBy?: string[];
    /** Nota opcional sobre quién verifica (en v1 era la respuesta abierta). */
    verificationMethod?: string;
    /** Cuándo verifican el pago. */
    verificationTiming?: string;
    /** Opciones: ¿cómo identifican a qué mesa corresponde cada pago? */
    tableIdentificationMethods?: string[];
    /** Nota opcional (en v1 era la respuesta abierta). */
    tableIdentification?: string;
    /** Frecuencia: no saben a qué mesa corresponde un pago. */
    unidentifiedPaymentFrequency?: string;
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
  geo: GeoPoint | undefined;
  tableCount: string;
  waiterCount: string;

  orderManagementMethod: string;
  usualTables: string;
  lunchWaiters: string;
  kitchenCommunicationMethods: string[];
  kitchenCommunication: string;
  kitchenErrorFrequency: string;
  additionalOrderHandling: string[];
  additionalOrders: string;
  missedChargeFrequency: string;

  problems: string[];
  problemDescription: string;
  lastIncident: string;
  currentSolutionMethods: string[];
  currentSolution: string;
  paidForSolutionBefore: YesNo;

  usesYape: YesNo;
  usesPlin: YesNo;
  verifiedBy: string[];
  verificationMethod: string;
  verificationTiming: string;
  tableIdentificationMethods: string[];
  tableIdentification: string;
  unidentifiedPaymentFrequency: string;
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
