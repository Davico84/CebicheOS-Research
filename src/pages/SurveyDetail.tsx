import { useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { Button, Card, LinkButton } from '../components/ui';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { navigate, paths } from '../hooks/useHashRoute';
import { deleteSurvey, getSurvey } from '../db/surveyRepository';
import type { Survey } from '../types/survey';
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
import { formatDateTime, formatSoles } from '../utils/format';
import { formatCoords, googleMapsUrl } from '../utils/geo';

type Value = string | number | undefined;

function Row({ label, value }: { label: string; value: Value | ReactNode }) {
  const empty = value === undefined || value === '';
  return (
    <div className="grid gap-0.5 border-b border-line-soft py-2.5 last:border-0 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
      <dt className="font-semibold text-muted">{label}</dt>
      <dd className={`whitespace-pre-wrap ${empty ? 'text-muted/80 italic' : 'text-ink'}`}>{empty ? 'Sin respuesta' : value}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <h2 className="mb-1 text-xl font-bold">{title}</h2>
      <dl>{children}</dl>
    </Card>
  );
}

/** Opciones marcadas + nota. Compatible con entrevistas antiguas que solo tienen texto. */
function choicesWithNote(labels: string, note: string | undefined): ReactNode {
  if (!labels && !note) return undefined;
  return (
    <>
      {labels && <span className="block">{labels}</span>}
      {note && <span className="block text-muted">Nota: {note}</span>}
    </>
  );
}

function roleText(s: Survey) {
  if (s.intervieweeRole === 'otro' && s.intervieweeRoleOther) return `Otro: ${s.intervieweeRoleOther}`;
  return labelOf(ROLE_OPTIONS, s.intervieweeRole);
}

export function SurveyDetail({ id }: { id: string }) {
  const toast = useToast();
  // null = no existe; undefined = cargando.
  const survey = useLiveQuery(async () => (await getSurvey(id)) ?? null, [id]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  if (survey === undefined) return <p className="text-lg">Cargando…</p>;
  if (survey === null) {
    return (
      <Card>
        <p className="mb-4 text-lg font-semibold">La entrevista no existe o fue eliminada.</p>
        <LinkButton href={paths.list}>Ir al historial</LinkButton>
      </Card>
    );
  }

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteSurvey(id);
      toast('Entrevista eliminada');
      navigate(paths.list, { replace: true });
    } catch {
      setBusy(false);
      setConfirmDelete(false);
      toast('No se pudo eliminar la entrevista', 'error');
    }
  };

  const s = survey;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <a href={`#${paths.list}`} className="mb-2 inline-flex min-h-11 items-center gap-1 font-semibold text-brand-700">
          <ArrowLeft aria-hidden className="size-5" /> Historial
        </a>
        <h1 className="text-2xl font-bold break-words">{s.restaurantName}</h1>
        <p className="text-muted">
          Registrada el {formatDateTime(s.createdAt)}
          {s.updatedAt !== s.createdAt && ` · editada el ${formatDateTime(s.updatedAt)}`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <LinkButton href={paths.edit(s.id)} icon={Pencil}>
          Editar
        </LinkButton>
        <Button variant="danger" icon={Trash2} onClick={() => setConfirmDelete(true)}>
          Eliminar
        </Button>
      </div>

      <Section title="Datos del establecimiento">
        <Row label="Entrevistado" value={s.intervieweeName} />
        <Row label="Cargo" value={roleText(s)} />
        <Row label="Ubicación" value={s.location} />
        <Row
          label="GPS"
          value={
            s.geo ? (
              <>
                <span className="block tabular-nums">
                  {formatCoords(s.geo)} <span className="text-muted">(±{s.geo.accuracy} m)</span>
                </span>
                <a
                  href={googleMapsUrl(s.geo)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-semibold text-brand-700 underline"
                >
                  Abrir en Google Maps
                </a>
              </>
            ) : undefined
          }
        />
        <Row label="N° de mesas" value={s.tableCount} />
        <Row label="N° de mozos" value={s.waiterCount} />
      </Section>

      <Section title="A. Operación diaria">
        <Row label="Método de registro de pedidos" value={labelOf(ORDER_METHOD_OPTIONS, s.orderManagementMethod)} />
        <Row label="Mesas que atienden normalmente" value={s.operation.usualTables} />
        <Row label="Mozos en el almuerzo" value={s.operation.lunchWaiters} />
        <Row
          label="Comunicación de pedidos a cocina"
          value={choicesWithNote(labelsOf(KITCHEN_COMM_OPTIONS, s.operation.kitchenCommunicationMethods, ', '), s.operation.kitchenCommunication)}
        />
        <Row label="Frecuencia de errores en cocina" value={labelOf(FREQUENCY_OPTIONS, s.operation.kitchenErrorFrequency)} />
        <Row
          label="Cuando el cliente agrega platos o bebidas"
          value={choicesWithNote(labelsOf(ADDITIONAL_ORDER_OPTIONS, s.operation.additionalOrderHandling, ', '), s.operation.additionalOrders)}
        />
        <Row label="Frecuencia de adicionales sin cobrar" value={labelOf(FREQUENCY_OPTIONS, s.operation.missedChargeFrequency)} />
      </Section>

      <Section title="B. Problemas y pérdidas">
        <Row
          label="Problemas identificados"
          value={
            s.problems.length > 0 ? (
              <ul className="list-disc pl-5">
                {s.problems.map((p) => (
                  <li key={p}>{labelOf(PROBLEM_OPTIONS, p)}</li>
                ))}
              </ul>
            ) : undefined
          }
        />
        <Row label="Problema más frecuente" value={s.problemDescription} />
        <Row label="Último error" value={s.lastIncident} />
        <Row
          label="Solución actual"
          value={choicesWithNote(labelsOf(CURRENT_SOLUTION_OPTIONS, s.currentSolutionMethods, ', '), s.currentSolution)}
        />
        <Row label="Pagó antes por un sistema o app" value={yesNoLabel(s.paidForSolutionBefore)} />
      </Section>

      <Section title="C. Cobros">
        <Row label="Aceptan Yape" value={yesNoLabel(s.payments.usesYape)} />
        <Row label="Aceptan Plin" value={yesNoLabel(s.payments.usesPlin)} />
        <Row
          label="Quién verifica los pagos"
          value={choicesWithNote(labelsOf(VERIFIER_OPTIONS, s.payments.verifiedBy, ', '), s.payments.verificationMethod)}
        />
        <Row label="Cuándo verifican el pago" value={labelOf(VERIFICATION_TIMING_OPTIONS, s.payments.verificationTiming)} />
        <Row
          label="Cómo identifican la mesa del pago"
          value={choicesWithNote(labelsOf(TABLE_ID_OPTIONS, s.payments.tableIdentificationMethods, ', '), s.payments.tableIdentification)}
        />
        <Row label="Frecuencia de pagos sin mesa identificada" value={labelOf(FREQUENCY_OPTIONS, s.payments.unidentifiedPaymentFrequency)} />
        <Row label="Problemas con capturas falsas" value={yesNoLabel(s.payments.fraudExperience)} />
        {s.payments.fraudExperience && <Row label="Detalle" value={s.payments.fraudDescription} />}
      </Section>

      <Section title="D. Tecnología">
        <Row label="Usan celulares Android" value={yesNoLabel(s.technology.androidUsage)} />
        <Row label="Tienen Wi-Fi" value={yesNoLabel(s.technology.wifi)} />
        <Row label="Usan datos móviles" value={yesNoLabel(s.technology.mobileData)} />
        <Row label="Fallas de internet" value={labelOf(INTERNET_RELIABILITY_OPTIONS, s.technology.internetReliability)} />
        <Row label="Usaría una app sencilla" value={labelOf(APP_ADOPTION_OPTIONS, s.technology.appAdoption)} />
      </Section>

      <Section title="E. Validación comercial">
        <Row label="Interés en probar CebicheOS" value={yesNoLabel(s.commercial.wantsToTry)} />
        <Row label="Nivel de interés" value={labelOf(INTEREST_OPTIONS, s.commercial.interestLevel)} />
        <Row label="Dispuesto a pagar" value={labelOf(WILLINGNESS_OPTIONS, s.commercial.willingnessToPay)} />
        <Row label="Precio mensual razonable" value={formatSoles(s.commercial.expectedMonthlyPrice)} />
        <Row label="Observaciones" value={s.observations} />
      </Section>

      <ConfirmDialog
        open={confirmDelete}
        title="¿Eliminar esta entrevista?"
        confirmLabel="Eliminar"
        danger
        busy={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(false)}
      >
        Se eliminará la entrevista a <strong>{s.restaurantName}</strong> de esta tablet. Esta acción no se puede deshacer
        (salvo que tengas un respaldo JSON).
      </ConfirmDialog>
    </div>
  );
}
