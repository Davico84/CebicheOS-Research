import { useMemo } from 'react';
import { AlertTriangle, ClipboardList, PlusCircle } from 'lucide-react';
import { Card, EmptyState, LinkButton } from '../components/ui';
import { paths } from '../hooks/useHashRoute';
import { useSurveys } from '../hooks/useSurveys';
import { computeStats } from '../utils/stats';
import { getLastBackup } from '../utils/backupReminder';
import { formatDateTime } from '../utils/format';

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="flex flex-col rounded-2xl border-2 border-line-soft bg-white p-4">
      <p className="min-h-[3em] leading-snug font-semibold text-muted">{label}</p>
      <p className="mt-1 text-4xl font-bold tabular-nums text-ink">{value}</p>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
    </div>
  );
}

export function Dashboard() {
  const surveys = useSurveys();
  const stats = useMemo(() => (surveys ? computeStats(surveys) : undefined), [surveys]);

  if (!surveys || !stats) return <p className="text-lg">Cargando…</p>;

  const lastBackup = getLastBackup();
  const lastSurveyAt = surveys[0]?.updatedAt;
  const needsBackup = (!lastBackup || (lastSurveyAt !== undefined && lastSurveyAt > lastBackup));
  const maxProblem = stats.topProblems[0]?.count ?? 1;

  if (surveys.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <LinkButton href={paths.new} icon={PlusCircle} large block>
          Nueva entrevista
        </LinkButton>
        <EmptyState icon={ClipboardList} title="Todavía no hay entrevistas">
          <p className="max-w-md text-muted">
            Las entrevistas se guardan en esta tablet y funcionan sin internet. Aquí verás los indicadores en cuanto
            registres la primera.
          </p>
          <a href={`#${paths.backup}`} className="inline-flex min-h-12 items-center font-semibold text-brand-700 underline">
            ¿Tienes un respaldo? Importarlo
          </a>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <LinkButton href={paths.new} icon={PlusCircle} large block>
        Nueva entrevista
      </LinkButton>

      {needsBackup && (
        <a
          href={`#${paths.backup}`}
          className="flex items-start gap-3 rounded-xl border-2 border-warning bg-warning-soft p-3 font-medium text-ink no-underline"
        >
          <AlertTriangle aria-hidden className="mt-0.5 size-6 shrink-0 text-warning" />
          <span>
            Hay entrevistas sin respaldar.{' '}
            {lastBackup ? `Último respaldo: ${formatDateTime(lastBackup)}. ` : ''}
            <span className="underline">Exportar respaldo JSON</span>
          </span>
        </a>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Entrevistas realizadas" value={stats.totalSurveys} />
        <Stat label="Restaurantes entrevistados" value={stats.restaurants} />
        <Stat label="Interesados en probar" value={stats.interested} note="Interés alto/medio o dijo sí" />
        <Stat
          label="Dispuestos a pagar"
          value={stats.willingToPay}
          note={stats.maybePay > 0 ? `+${stats.maybePay} depende del precio` : undefined}
        />
      </div>

      <Card>
        <h2 className="mb-3 text-xl font-bold">Problemas más frecuentes</h2>
        {stats.topProblems.length === 0 ? (
          <p className="text-muted">Aún no hay problemas registrados.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {stats.topProblems.map((p) => (
              <li key={p.value}>
                <div className="mb-1 flex justify-between gap-3">
                  <span className="font-medium">{p.label}</span>
                  <span className="font-bold tabular-nums">
                    {p.count} <span className="font-normal text-muted">de {stats.totalSurveys}</span>
                  </span>
                </div>
                <div className="h-3 rounded-full bg-brand-50" aria-hidden>
                  <div className="h-3 rounded-full bg-brand-700" style={{ width: `${(p.count / maxProblem) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="text-xl font-bold">Frecuencia de problemas</h2>
        <p className="mb-3 text-sm text-muted">Entre las entrevistas que respondieron cada pregunta (sin contar «No sabe»).</p>
        {stats.pain.every((p) => p.answered === 0) ? (
          <p className="text-muted">Aún no hay respuestas de frecuencia.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {stats.pain.map((p) => {
              const pct = p.answered > 0 ? Math.round((p.count / p.answered) * 100) : 0;
              return (
                <li key={p.key}>
                  <div className="mb-1 flex justify-between gap-3">
                    <span className="font-medium">{p.label}</span>
                    <span className="shrink-0 font-bold tabular-nums">
                      {p.answered > 0 ? (
                        <>
                          {p.count} <span className="font-normal text-muted">de {p.answered} · {pct}%</span>
                        </>
                      ) : (
                        <span className="font-normal text-muted">sin datos</span>
                      )}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-brand-50" aria-hidden>
                    <div className="h-3 rounded-full bg-brand-700" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <LinkButton href={paths.list} variant="secondary" icon={ClipboardList} block>
        Ver historial ({surveys.length})
      </LinkButton>
    </div>
  );
}
