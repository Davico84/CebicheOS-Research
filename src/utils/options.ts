export interface Option {
  value: string;
  label: string;
}

export const ROLE_OPTIONS: Option[] = [
  { value: 'propietario', label: 'Propietario' },
  { value: 'administrador', label: 'Administrador' },
  { value: 'encargado', label: 'Encargado' },
  { value: 'otro', label: 'Otro' },
];

export const ORDER_METHOD_OPTIONS: Option[] = [
  { value: 'papel', label: 'Papel y comandas' },
  { value: 'cuaderno', label: 'Cuaderno' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'pos', label: 'Sistema POS' },
  { value: 'verbal', label: 'Comunicación verbal' },
  { value: 'combinacion', label: 'Combinación de métodos' },
];

export const KITCHEN_COMM_OPTIONS: Option[] = [
  { value: 'comanda_papel', label: 'El mozo lleva la comanda en papel' },
  { value: 'voz', label: 'Lo dicen de voz' },
  { value: 'whatsapp', label: 'WhatsApp o mensaje' },
  { value: 'pos', label: 'Impresora o pantalla en cocina (POS)' },
  { value: 'cocina_a_la_vista', label: 'Cocina está a la vista: escucha directo' },
  { value: 'otro', label: 'Otro' },
];

export const ADDITIONAL_ORDER_OPTIONS: Option[] = [
  { value: 'misma_comanda', label: 'Se anota en la misma comanda' },
  { value: 'nueva_comanda', label: 'Se hace una comanda nueva' },
  { value: 'voz_sin_anotar', label: 'Se avisa de voz, sin anotar' },
  { value: 'memoria', label: 'El mozo lo recuerda de memoria' },
  { value: 'no_registrado', label: 'A veces no queda registrado' },
];

/** Escala única de frecuencia para comparar problemas entre sí. */
export const FREQUENCY_OPTIONS: Option[] = [
  { value: 'nunca', label: 'Nunca' },
  { value: 'rara_vez', label: 'Rara vez' },
  { value: 'semanal', label: 'Cada semana' },
  { value: 'diario', label: 'Todos los días' },
  { value: 'no_sabe', label: 'No sabe' },
];

/** Frecuencias que cuentan como problema recurrente en el dashboard. */
export const FREQUENT_VALUES = ['semanal', 'diario'];

export const VERIFICATION_TIMING_OPTIONS: Option[] = [
  { value: 'al_pagar', label: 'Al momento de pagar' },
  { value: 'al_cierre', label: 'Al cierre del día' },
  { value: 'no_verifican', label: 'No verifican' },
];

export const CURRENT_SOLUTION_OPTIONS: Option[] = [
  { value: 'revisan_comanda', label: 'Revisan la comanda al cobrar' },
  { value: 'control_en_persona', label: 'El dueño o cajero controla en persona' },
  { value: 'cuadre_cierre', label: 'Cuadre de caja al cierre' },
  { value: 'historial_yape_plin', label: 'Revisan el historial de Yape/Plin al cierre' },
  { value: 'sistema_app', label: 'Usan un sistema o app' },
  { value: 'nada', label: 'No hacen nada específico' },
];

export const NOTHING_DONE = 'nada';

export const NOBODY_VERIFIES = 'nadie';

export const VERIFIER_OPTIONS: Option[] = [
  { value: 'dueno', label: 'Dueño' },
  { value: 'cajero', label: 'Cajero' },
  { value: 'mozo', label: 'Mozo' },
  { value: NOBODY_VERIFIES, label: 'Nadie' },
];

export const TABLE_ID_OPTIONS: Option[] = [
  { value: 'captura', label: 'El cliente muestra la captura' },
  { value: 'nombre', label: 'Por el nombre en Yape/Plin' },
  { value: 'monto', label: 'Por el monto' },
  { value: 'mozo_avisa', label: 'El mozo avisa de qué mesa es' },
  { value: 'notificacion', label: 'Revisan la notificación en el celular del dueño o de caja' },
  { value: 'no_identifican', label: 'No lo identifican bien / se confunden' },
];

/** Etiquetas de una lista de valores, unidas con el separador indicado. */
export function labelsOf(options: Option[], values: string[] | undefined, sep = ' | '): string {
  return (values ?? []).map((v) => labelOf(options, v)).join(sep);
}

export const NO_PROBLEM = 'ninguno';

export const PROBLEM_OPTIONS: Option[] = [
  { value: 'pedidos_errados', label: 'Pedidos olvidados o equivocados' },
  { value: 'consumos_no_cobrados', label: 'Consumos adicionales no cobrados' },
  { value: 'diferencias_caja', label: 'Diferencias de caja' },
  { value: 'verificacion_yape_plin', label: 'Problemas verificando Yape/Plin' },
  { value: 'demoras_cocina', label: 'Demoras en cocina' },
  { value: 'comunicacion_mozos_cocina', label: 'Problemas de comunicación entre mozos y cocina' },
  { value: NO_PROBLEM, label: 'Ningún problema importante identificado' },
];

export const INTERNET_RELIABILITY_OPTIONS: Option[] = [
  { value: 'nunca', label: 'Nunca falla' },
  { value: 'rara_vez', label: 'Rara vez' },
  { value: 'a_veces', label: 'A veces' },
  { value: 'frecuente', label: 'Frecuentemente' },
];

export const APP_ADOPTION_OPTIONS: Option[] = [
  { value: 'si', label: 'Sí' },
  { value: 'tal_vez', label: 'Tal vez' },
  { value: 'no', label: 'No' },
];

export const INTEREST_OPTIONS: Option[] = [
  { value: 'alto', label: 'Alto' },
  { value: 'medio', label: 'Medio' },
  { value: 'bajo', label: 'Bajo' },
  { value: 'ninguno', label: 'Ninguno' },
];

export const WILLINGNESS_OPTIONS: Option[] = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'depende', label: 'Depende del precio' },
];

/** Devuelve la etiqueta legible de un valor, o el propio valor si no se reconoce. */
export function labelOf(options: Option[], value: string | undefined): string {
  if (!value) return '';
  return options.find((o) => o.value === value)?.label ?? value;
}

export function yesNoLabel(value: boolean | undefined): string {
  if (value === true) return 'Sí';
  if (value === false) return 'No';
  return '';
}
