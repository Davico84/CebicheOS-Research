import { useDeferredValue, useMemo, useState } from 'react';
import { ChevronRight, ClipboardList, PlusCircle, Search, X } from 'lucide-react';
import { Button, EmptyState, LinkButton, PageTitle } from '../components/ui';
import { InterestBadge, PayBadge } from '../components/Badges';
import { paths } from '../hooks/useHashRoute';
import { useSurveys } from '../hooks/useSurveys';
import { INTEREST_OPTIONS } from '../utils/options';
import { formatDateTime, localDateKey, normalizeText } from '../utils/format';

const control = 'min-h-12 w-full rounded-xl border-2 border-line bg-white px-3 text-lg text-ink focus:border-brand-700';

export function SurveyList() {
  const surveys = useSurveys();
  const [query, setQuery] = useState('');
  const [interest, setInterest] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  // La lista se filtra con el valor diferido: escribir en la búsqueda nunca se traba.
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    if (!surveys) return [];
    const q = normalizeText(deferredQuery);
    return surveys.filter((s) => {
      if (q && !normalizeText(s.restaurantName).includes(q)) return false;
      if (interest === 'sin' ? s.commercial.interestLevel : interest && s.commercial.interestLevel !== interest) return false;
      const day = localDateKey(new Date(s.createdAt));
      if (from && day < from) return false;
      if (to && day > to) return false;
      return true;
    });
  }, [surveys, deferredQuery, interest, from, to]);

  if (!surveys) return <p className="text-lg">Cargando…</p>;

  const hasFilters = query || interest || from || to;
  const clear = () => {
    setQuery('');
    setInterest('');
    setFrom('');
    setTo('');
  };

  return (
    <div>
      <PageTitle action={<LinkButton href={paths.new} icon={PlusCircle}>Nueva</LinkButton>}>Historial</PageTitle>

      {surveys.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No hay entrevistas registradas" />
      ) : (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <label className="relative sm:col-span-2">
              <span className="sr-only">Buscar por nombre del restaurante</span>
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar restaurante…"
                className={`${control} pl-11`}
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-semibold">Nivel de interés</span>
              <select value={interest} onChange={(e) => setInterest(e.target.value)} className={control}>
                <option value="">Todos</option>
                {INTEREST_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
                <option value="sin">Sin respuesta</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-semibold">Desde</span>
              <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={control} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-semibold">Hasta</span>
              <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={control} />
            </label>
          </div>

          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="font-semibold" aria-live="polite">
              {filtered.length} de {surveys.length} entrevistas
            </p>
            {hasFilters && (
              <Button variant="ghost" icon={X} onClick={clear}>
                Limpiar filtros
              </Button>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={Search} title="Ninguna entrevista coincide con los filtros" />
          ) : (
            <ul className="flex flex-col gap-3">
              {filtered.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${paths.detail(s.id)}`}
                    className="flex items-center gap-3 rounded-2xl border-2 border-line-soft bg-white p-4 text-ink no-underline transition-colors duration-150 hover:border-brand-700 active:bg-brand-50 motion-reduce:transition-none"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-bold">{s.restaurantName}</p>
                      <p className="text-muted">
                        {formatDateTime(s.createdAt)}
                        {s.intervieweeName ? ` · ${s.intervieweeName}` : ''}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <InterestBadge value={s.commercial.interestLevel} />
                        <PayBadge value={s.commercial.willingnessToPay} />
                      </div>
                    </div>
                    <ChevronRight aria-hidden className="size-6 shrink-0 text-muted" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
