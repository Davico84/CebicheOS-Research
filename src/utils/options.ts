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
