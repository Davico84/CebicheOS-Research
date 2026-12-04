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
    <div className="flex flex-col rounded-2xl border-2 border-line/60 p-4">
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
  const needsBackup = surveys.length > 0 && (!lastBackup || (lastSurveyAt !== undefined && lastSurveyAt > lastBackup));
  const maxProblem = stats.topProblems[0]?.count ?? 1;

  return (
    <div className="flex flex-col gap-5">
      <LinkButton href={paths.new} icon={PlusCircle} large block>
        Nueva entrevista
      </LinkButton>

      {needsBackup && (
        <a
          href={`#${paths.backup}`}
          className="flex items-start gap-3 rounded-xl border-2 border-amber-600 bg-amber-50 p-3 font-medium text-ink no-underline"
        >
          <AlertTriangle aria-hidden className="mt-0.5 size-6 shrink-0 text-amber-700" />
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

      {surveys.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Todavía no hay entrevistas">
          <p className="text-muted">Las entrevistas se guardan en esta tablet y funcionan sin internet.</p>
        </EmptyState>
      ) : (
        <LinkButton href={paths.list} variant="secondary" icon={ClipboardList} block>
          Ver historial ({surveys.length})
        </LinkButton>
      )}
    </div>
  );
}
