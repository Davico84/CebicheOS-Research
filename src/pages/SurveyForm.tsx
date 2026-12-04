import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Handshake,
  Save,
  Smartphone,
  Store,
  Trash2,
  TriangleAlert,
  Wallet,
} from 'lucide-react';
import { Button, Card, PageTitle } from '../components/ui';
import { ChoiceField, MultiChoiceField, NumberField, TextAreaField, TextField, YesNoField } from '../components/fields';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { GeoField } from '../components/GeoField';
import { SectionTabs } from '../components/SectionTabs';
import { useToast } from '../components/Toast';
import { useDraftAutosave } from '../hooks/useDraftAutosave';
import { navigate, paths } from '../hooks/useHashRoute';
import {
  NEW_DRAFT_KEY,
  createSurvey,
  deleteDraft,
  getDraft,
  getSurvey,
  updateSurvey,
} from '../db/surveyRepository';
import type { Survey, SurveyFormValues } from '../types/survey';
import {
  emptyFormValues,
  formToSurveyData,
  surveyToForm,
  validateForm,
  type FormErrors,
} from '../utils/surveyMapper';
import {
  ADDITIONAL_ORDER_OPTIONS,
  APP_ADOPTION_OPTIONS,
  CURRENT_SOLUTION_OPTIONS,
  FREQUENCY_OPTIONS,
  NOTHING_DONE,
  VERIFICATION_TIMING_OPTIONS,
  INTEREST_OPTIONS,
  INTERNET_RELIABILITY_OPTIONS,
  KITCHEN_COMM_OPTIONS,
  NOBODY_VERIFIES,
  NO_PROBLEM,
  ORDER_METHOD_OPTIONS,
  PROBLEM_OPTIONS,
  ROLE_OPTIONS,
  TABLE_ID_OPTIONS,
  VERIFIER_OPTIONS,
  WILLINGNESS_OPTIONS,
} from '../utils/options';
import { formatDateTime } from '../utils/format';

const STEPS = [
  { short: 'Local', title: 'Datos del establecimiento', icon: Store },
  { short: 'Operación', title: 'A. Operación diaria', icon: ChefHat },
  { short: 'Problemas', title: 'B. Problemas y pérdidas', icon: TriangleAlert },
  { short: 'Cobros', title: 'C. Cobros', icon: Wallet },
  { short: 'Tecnología', title: 'D. Tecnología', icon: Smartphone },
  { short: 'Comercial', title: 'E. Validación comercial', icon: Handshake },
] as const;

/** Campos de cada sección: para mostrar el avance y llevar al usuario a la sección con errores. */
const STEP_FIELDS: (keyof SurveyFormValues)[][] = [
  ['restaurantName', 'intervieweeName', 'intervieweeRole', 'location', 'tableCount', 'waiterCount'],
  [
    'orderManagementMethod',
    'usualTables',
    'lunchWaiters',
    'kitchenCommunicationMethods',
    'kitchenErrorFrequency',
    'additionalOrderHandling',
    'missedChargeFrequency',
  ],
  ['problems', 'problemDescription', 'lastIncident', 'currentSolutionMethods', 'paidForSolutionBefore'],
  [
    'usesYape',
    'usesPlin',
    'verifiedBy',
    'verificationTiming',
    'tableIdentificationMethods',
    'unidentifiedPaymentFrequency',
    'fraudExperience',
  ],
  ['androidUsage', 'wifi', 'mobileData', 'internetReliability', 'appAdoption'],
  ['wantsToTry', 'interestLevel', 'willingnessToPay', 'expectedMonthlyPrice', 'observations'],
];

const isAnswered = (v: SurveyFormValues[keyof SurveyFormValues]) =>
  Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v !== undefined;

const stepOfField = (field: string) => Math.max(0, STEP_FIELDS.findIndex((f) => f.includes(field as keyof SurveyFormValues)));

type LoadState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'ready'; original?: Survey; draftSavedAt?: string };

/** Formulario de entrevista. Sin `surveyId` crea una nueva; con `surveyId` edita. */
export function SurveyForm({ surveyId }: { surveyId?: string }) {
  const toast = useToast();
  const draftKey = surveyId ?? NEW_DRAFT_KEY;
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [values, setValues] = useState<SurveyFormValues>(emptyFormValues);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const autosave = useDraftAutosave(draftKey, values, dirty);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [original, draft] = await Promise.all([surveyId ? getSurvey(surveyId) : undefined, getDraft(draftKey)]);
      if (cancelled) return;
      if (surveyId && !original) return setLoad({ status: 'notFound' });
      const base = original ? surveyToForm(original) : emptyFormValues();
      // El borrador se combina con valores por defecto por si el formulario ganó campos nuevos.
      setValues(draft ? { ...base, ...draft.values } : base);
      setDirty(!!draft);
      setLoad({ status: 'ready', original, draftSavedAt: draft?.savedAt });
    })().catch(() => !cancelled && setLoad({ status: 'notFound' }));
    return () => {
      cancelled = true;
    };
  }, [surveyId, draftKey]);

  const set = <K extends keyof SurveyFormValues>(key: K) =>
    (v: SurveyFormValues[K]) => {
      setValues((prev) => ({ ...prev, [key]: v }));
      setDirty(true);
      if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
    };

  type MultiKey =
    | 'problems'
    | 'kitchenCommunicationMethods'
    | 'additionalOrderHandling'
    | 'verifiedBy'
    | 'tableIdentificationMethods'
    | 'currentSolutionMethods';

  /** Alterna una opción de selección múltiple. `exclusive` desmarca todo lo demás (p. ej. "Ninguno"). */
  const toggle = (key: MultiKey, exclusive?: string) => (option: string) => {
    setValues((prev) => {
      const current = prev[key];
      let next: string[];
      if (option === exclusive) next = current.includes(option) ? [] : [option];
      else {
        const rest = current.filter((x) => x !== exclusive);
        next = rest.includes(option) ? rest.filter((x) => x !== option) : [...rest, option];
      }
      return { ...prev, [key]: next };
    });
    setDirty(true);
  };

  const goTo = (i: number) => {
    setStep(i);
    window.scrollTo(0, 0);
  };

  const handleSave = async () => {
    const errs = validateForm(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      goTo(Math.min(...Object.keys(errs).map(stepOfField)));
      toast('Revisa los campos marcados en rojo', 'error');
      return;
    }
    setSaving(true);
    autosave.stop();
    try {
      const data = formToSurveyData(values);
      const saved = surveyId ? await updateSurvey(surveyId, data) : await createSurvey(data);
      toast(surveyId ? 'Cambios guardados' : 'Entrevista guardada');
      navigate(paths.detail(saved.id), { replace: true });
    } catch (e) {
      autosave.resume();
      setSaving(false);
      toast(`No se pudo guardar: ${e instanceof Error ? e.message : 'error desconocido'}`, 'error');
    }
  };

  const handleDiscard = async () => {
    autosave.stop();
    await deleteDraft(draftKey);
    setConfirmDiscard(false);
    toast('Borrador descartado');
    navigate(surveyId ? paths.detail(surveyId) : paths.dashboard, { replace: true });
  };

  if (load.status === 'loading') return <p className="text-lg">Cargando…</p>;
  if (load.status === 'notFound') {
    return (
      <Card>
        <p className="mb-4 text-lg font-semibold">No se encontró la entrevista.</p>
        <Button onClick={() => navigate(paths.list)}>Ir al historial</Button>
      </Card>
    );
  }

  const isLast = step === STEPS.length - 1;
  const progress = STEP_FIELDS.map((fields) => ({
    answered: fields.filter((f) => isAnswered(values[f])).length,
    total: fields.length,
    hasError: fields.some((f) => errors[f]),
  }));
  const answeredTotal = progress.reduce((n, p) => n + p.answered, 0);
  const fieldsTotal = progress.reduce((n, p) => n + p.total, 0);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSave();
      }}
      noValidate
    >
      <PageTitle
        action={
          dirty && (
            <Button variant="ghost" icon={Trash2} onClick={() => setConfirmDiscard(true)}>
              {surveyId ? 'Descartar cambios' : 'Descartar'}
            </Button>
          )
        }
      >
        {surveyId ? 'Editar entrevista' : 'Nueva entrevista'}
      </PageTitle>

      {load.draftSavedAt && (
        <p className="mb-4 flex items-start gap-2 rounded-xl border-2 border-warning bg-warning-soft p-3 font-medium">
          <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0 text-warning" />
          Se recuperó un borrador sin guardar del {formatDateTime(load.draftSavedAt)}.
        </p>
      )}

      <SectionTabs
        current={step}
        onSelect={goTo}
        tabs={STEPS.map((st, i) => ({ ...st, ...progress[i]! }))}
      />

      <Card className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-xl font-bold">{STEPS[step]!.title}</h2>
            <p className="text-sm text-muted">
              Sección {step + 1} de {STEPS.length} · {answeredTotal} de {fieldsTotal} preguntas respondidas
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="Preguntas respondidas"
            aria-valuemin={0}
            aria-valuemax={fieldsTotal}
            aria-valuenow={answeredTotal}
            className="h-2 overflow-hidden rounded-full bg-surface"
          >
            <div className="h-full rounded-full bg-brand-700" style={{ width: `${(answeredTotal / fieldsTotal) * 100}%` }} />
          </div>
        </div>

        {step === 0 && (
          <>
            <TextField
              label="Nombre del restaurante"
              required
              value={values.restaurantName}
              onChange={set('restaurantName')}
              error={errors.restaurantName}
              autoFocus={!surveyId}
              onBlur={() =>
                dirty &&
                !values.restaurantName.trim() &&
                setErrors((e) => ({ ...e, restaurantName: 'Ingresa el nombre del restaurante.' }))
              }
            />
            <TextField label="Nombre del entrevistado" value={values.intervieweeName} onChange={set('intervieweeName')} />
            <ChoiceField
              label="Cargo"
              options={ROLE_OPTIONS}
              columns={4}
              value={values.intervieweeRole}
              onChange={set('intervieweeRole')}
            />
            {values.intervieweeRole === 'otro' && (
              <TextField label="Especifique el cargo" value={values.intervieweeRoleOther} onChange={set('intervieweeRoleOther')} />
            )}
            <TextField
              label="Ubicación o dirección"
              hint="Referencia escrita, p. ej. «frente al muelle»."
              value={values.location}
              onChange={set('location')}
            />
            <GeoField value={values.geo} onChange={set('geo')} />
            <p className="rounded-xl bg-brand-50 p-3 text-muted">
              <span className="font-semibold text-ink">Fecha y hora: </span>
              {load.original
                ? formatDateTime(load.original.createdAt)
                : 'se registra automáticamente al guardar.'}
            </p>
            <div className="grid gap-6 sm:grid-cols-2">
              <NumberField label="N° aproximado de mesas" value={values.tableCount} onChange={set('tableCount')} error={errors.tableCount} />
              <NumberField label="N° de mozos" value={values.waiterCount} onChange={set('waiterCount')} error={errors.waiterCount} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <ChoiceField
              label="Método actual de registro de pedidos"
              options={ORDER_METHOD_OPTIONS}
              value={values.orderManagementMethod}
              onChange={set('orderManagementMethod')}
            />
            <div className="grid gap-6 sm:grid-cols-2">
              <NumberField label="¿Cuántas mesas atienden normalmente?" value={values.usualTables} onChange={set('usualTables')} error={errors.usualTables} />
              <NumberField label="¿Cuántos mozos trabajan durante el almuerzo?" value={values.lunchWaiters} onChange={set('lunchWaiters')} error={errors.lunchWaiters} />
            </div>
            <MultiChoiceField
              label="¿Cómo comunican los pedidos a cocina?"
              hint="Puede marcar varios."
              options={KITCHEN_COMM_OPTIONS}
              value={values.kitchenCommunicationMethods}
              onToggle={toggle('kitchenCommunicationMethods')}
            />
            <TextAreaField label="Nota sobre cocina (opcional)" rows={2} value={values.kitchenCommunication} onChange={set('kitchenCommunication')} />
            <ChoiceField
              label="¿Con qué frecuencia cocina prepara algo equivocado o se olvida un pedido?"
              options={FREQUENCY_OPTIONS}
              columns={5}
              value={values.kitchenErrorFrequency}
              onChange={set('kitchenErrorFrequency')}
            />
            <MultiChoiceField
              label="¿Qué sucede cuando un cliente agrega más platos o bebidas?"
              hint="Puede marcar varios."
              options={ADDITIONAL_ORDER_OPTIONS}
              value={values.additionalOrderHandling}
              onToggle={toggle('additionalOrderHandling')}
            />
            <TextAreaField label="Nota sobre adicionales (opcional)" rows={2} value={values.additionalOrders} onChange={set('additionalOrders')} />
            <ChoiceField
              label="¿Con qué frecuencia se olvida cobrar algo adicional?"
              hint="Piense en la última semana."
              options={FREQUENCY_OPTIONS}
              columns={5}
              value={values.missedChargeFrequency}
              onChange={set('missedChargeFrequency')}
            />
          </>
        )}

        {step === 2 && (
          <>
            <MultiChoiceField
              label="Problemas identificados"
              hint="Puede marcar varios."
              options={PROBLEM_OPTIONS}
              value={values.problems}
              onToggle={toggle('problems', NO_PROBLEM)}
            />
            <TextAreaField label="¿Cuál es el problema más frecuente?" value={values.problemDescription} onChange={set('problemDescription')} />
            <TextAreaField label="¿Qué ocurrió la última vez que tuvieron un error?" value={values.lastIncident} onChange={set('lastIncident')} />
            <MultiChoiceField
              label="¿Qué solución utilizan actualmente?"
              hint="Puede marcar varios."
              options={CURRENT_SOLUTION_OPTIONS}
              value={values.currentSolutionMethods}
              onToggle={toggle('currentSolutionMethods', NOTHING_DONE)}
            />
            <TextAreaField label="Nota sobre la solución actual (opcional)" rows={2} value={values.currentSolution} onChange={set('currentSolution')} />
            <YesNoField
              label="¿Han pagado alguna vez por un sistema o app para esto?"
              value={values.paidForSolutionBefore}
              onChange={set('paidForSolutionBefore')}
            />
          </>
        )}

        {step === 3 && (
          <>
            <YesNoField label="¿Aceptan Yape?" value={values.usesYape} onChange={set('usesYape')} />
            <YesNoField label="¿Aceptan Plin?" value={values.usesPlin} onChange={set('usesPlin')} />
            <MultiChoiceField
              label="¿Quién verifica los pagos?"
              options={VERIFIER_OPTIONS}
              value={values.verifiedBy}
              onToggle={toggle('verifiedBy', NOBODY_VERIFIES)}
            />
            <TextAreaField label="Nota sobre verificación (opcional)" rows={2} value={values.verificationMethod} onChange={set('verificationMethod')} />
            <ChoiceField
              label="¿Cuándo verifican el pago?"
              options={VERIFICATION_TIMING_OPTIONS}
              columns={3}
              value={values.verificationTiming}
              onChange={set('verificationTiming')}
            />
            <MultiChoiceField
              label="¿Cómo identifican a qué mesa corresponde cada pago?"
              hint="Puede marcar varios."
              options={TABLE_ID_OPTIONS}
              value={values.tableIdentificationMethods}
              onToggle={toggle('tableIdentificationMethods')}
            />
            <TextAreaField label="Nota sobre identificación de mesa (opcional)" rows={2} value={values.tableIdentification} onChange={set('tableIdentification')} />
            <ChoiceField
              label="¿Con qué frecuencia no saben de qué mesa es un pago?"
              options={FREQUENCY_OPTIONS}
              columns={5}
              value={values.unidentifiedPaymentFrequency}
              onChange={set('unidentifiedPaymentFrequency')}
            />
            <YesNoField label="¿Han tenido problemas con capturas falsas?" value={values.fraudExperience} onChange={set('fraudExperience')} />
            {values.fraudExperience === true && (
              <TextAreaField label="¿Qué pasó con las capturas falsas?" value={values.fraudDescription} onChange={set('fraudDescription')} />
            )}
          </>
        )}

        {step === 4 && (
          <>
            <YesNoField label="¿Utilizan celulares Android?" value={values.androidUsage} onChange={set('androidUsage')} />
            <YesNoField label="¿Tienen Wi-Fi?" value={values.wifi} onChange={set('wifi')} />
            <YesNoField label="¿Utilizan datos móviles?" value={values.mobileData} onChange={set('mobileData')} />
            <ChoiceField
              label="¿Qué tan frecuente es que falle internet?"
              options={INTERNET_RELIABILITY_OPTIONS}
              columns={4}
              value={values.internetReliability}
              onChange={set('internetReliability')}
            />
            <ChoiceField
              label="¿Estarían dispuestos a utilizar una aplicación sencilla?"
              options={APP_ADOPTION_OPTIONS}
              columns={3}
              value={values.appAdoption}
              onChange={set('appAdoption')}
            />
          </>
        )}

        {step === 5 && (
          <>
            <YesNoField
              label="¿Mostraría interés en probar una aplicación como CebicheOS?"
              value={values.wantsToTry}
              onChange={set('wantsToTry')}
            />
            <ChoiceField label="Nivel de interés" options={INTEREST_OPTIONS} columns={4} value={values.interestLevel} onChange={set('interestLevel')} />
            <ChoiceField
              label="¿Estaría dispuesto a pagar por ella?"
              options={WILLINGNESS_OPTIONS}
              columns={3}
              value={values.willingnessToPay}
              onChange={set('willingnessToPay')}
            />
            <NumberField
              label="Precio mensual que consideraría razonable"
              hint="En soles (S/). Opcional."
              prefix="S/"
              decimal
              value={values.expectedMonthlyPrice}
              onChange={set('expectedMonthlyPrice')}
              error={errors.expectedMonthlyPrice}
            />
            <TextAreaField label="Observaciones adicionales" value={values.observations} onChange={set('observations')} />
          </>
        )}
      </Card>

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 mt-4 border-t-2 border-line-soft bg-surface/95 px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="grid grid-cols-[1fr_1.4fr_1fr] gap-2">
          <Button variant="secondary" icon={ArrowLeft} disabled={step === 0} onClick={() => goTo(step - 1)}>
            <span className="max-sm:sr-only">Anterior</span>
          </Button>
          <Button type="submit" icon={Save} disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
          <Button variant="secondary" disabled={isLast} onClick={() => goTo(step + 1)}>
            <span className="max-sm:sr-only">Siguiente</span>
            <ArrowRight aria-hidden className="size-5" strokeWidth={2.25} />
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDiscard}
        title={surveyId ? '¿Descartar los cambios?' : '¿Descartar esta entrevista?'}
        confirmLabel="Descartar"
        danger
        onConfirm={() => void handleDiscard()}
        onCancel={() => setConfirmDiscard(false)}
      >
        {surveyId
          ? 'Se perderán los cambios sin guardar. La entrevista guardada no se modifica.'
          : 'Se borrarán las respuestas ingresadas que aún no se han guardado.'}
      </ConfirmDialog>
    </form>
  );
}
