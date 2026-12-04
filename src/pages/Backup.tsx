import { useEffect, useRef, useState } from 'react';
import { FileJson, FileSpreadsheet, HardDrive, Upload } from 'lucide-react';
import { Button, Card, PageTitle } from '../components/ui';
import { ChoiceField } from '../components/fields';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { useSurveys } from '../hooks/useSurveys';
import { exportCsv, exportJson, type CsvSeparator } from '../services/exportService';
import { ImportError, analyzeImportFile, applyImport, type ImportAnalysis, type ImportMode } from '../services/importService';
import { getStorageStatus, requestPersistentStorage, type StorageStatus } from '../services/storageService';
import { getLastBackup, markBackupDone } from '../utils/backupReminder';
import { formatDateTime, plural } from '../utils/format';

const SEPARATORS = [
  { value: ';', label: 'Punto y coma ( ; )' },
  { value: ',', label: 'Coma ( , )' },
];
const SEP_KEY = 'cebicheos_research.csvSeparator';

const mb = (b?: number) => (b === undefined ? '?' : `${(b / 1024 / 1024).toFixed(1)} MB`);

export function Backup() {
  const toast = useToast();
  const surveys = useSurveys();
  const fileInput = useRef<HTMLInputElement>(null);
  const [sep, setSep] = useState<CsvSeparator>(() => (localStorage.getItem(SEP_KEY) === ',' ? ',' : ';'));
  const [storage, setStorage] = useState<StorageStatus>();
  const [lastBackup, setLastBackup] = useState(getLastBackup);
  const [analysis, setAnalysis] = useState<ImportAnalysis | null>(null);
  const [mode, setMode] = useState<ImportMode>('onlyNew');
  const [confirmImport, setConfirmImport] = useState(false);
  const [busy, setBusy] = useState(false);

  const analysisBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void getStorageStatus().then(setStorage);
  }, []);

  // Mostrar el resumen solo cuando se analiza un archivo nuevo.
  useEffect(() => {
    if (analysis) analysisBox.current?.scrollIntoView({ block: 'nearest' });
  }, [analysis]);

  const count = surveys?.length ?? 0;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Ocurrió un error inesperado', 'error');
    } finally {
      setBusy(false);
    }
  };

  const onCsv = () =>
    run(async () => {
      localStorage.setItem(SEP_KEY, sep);
      const n = await exportCsv(sep);
      toast(`CSV descargado (${plural(n, 'entrevista')})`);
    });

  const onJson = () =>
    run(async () => {
      const n = await exportJson();
      markBackupDone();
      setLastBackup(getLastBackup());
      toast(`Respaldo JSON descargado (${plural(n, 'entrevista')})`);
    });

  const onPersist = () =>
    run(async () => {
      const ok = await requestPersistentStorage();
      setStorage(await getStorageStatus());
      toast(ok ? 'Almacenamiento persistente activado' : 'El navegador no concedió el permiso', ok ? 'success' : 'error');
    });

  const onFile = (file: File | undefined) =>
    run(async () => {
      if (fileInput.current) fileInput.current.value = '';
      if (!file) return;
      try {
        const a = await analyzeImportFile(file);
        setMode('onlyNew');
        setAnalysis(a);
      } catch (e) {
        throw e instanceof ImportError ? e : new Error('No se pudo leer el archivo.');
      }
    });

  const onConfirmImport = () =>
    run(async () => {
      if (!analysis) return;
      const n = await applyImport(analysis, mode);
      setConfirmImport(false);
      setAnalysis(null);
      toast(n > 0 ? `Importación completa: ${plural(n, 'entrevista')}` : 'No había entrevistas nuevas que importar');
    });

  const newCount = analysis ? analysis.valid.length - analysis.existingIds.size : 0;
  const toWrite = analysis ? (mode === 'onlyNew' ? newCount : analysis.valid.length) : 0;

  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Respaldo y exportación</PageTitle>

      <Card className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Exportar</h2>
        <p>
          <strong>{count}</strong> {count === 1 ? 'entrevista guardada' : 'entrevistas guardadas'} en esta tablet.{' '}
          {lastBackup ? `Último respaldo JSON: ${formatDateTime(lastBackup)}` : 'Aún no se ha hecho un respaldo JSON.'}
        </p>
        <Button icon={FileJson} block large onClick={() => void onJson()} disabled={busy || count === 0}>
          Descargar respaldo JSON
        </Button>
        <p className="-mt-2 text-sm text-muted">
          El respaldo JSON contiene todo y sirve para recuperar los datos. Guárdalo fuera de la tablet (correo, Drive, USB).
        </p>
        <hr className="border-line/60" />
        <ChoiceField
          label="Separador del CSV"
          hint="Si Excel muestra todo en una sola columna, exporta con el otro separador."
          options={SEPARATORS}
          value={sep}
          onChange={(v) => v && setSep(v as CsvSeparator)}
        />
        <Button variant="secondary" icon={FileSpreadsheet} block onClick={() => void onCsv()} disabled={busy || count === 0}>
          Descargar CSV para Excel
        </Button>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Importar respaldo JSON</h2>
        <p>Recupera entrevistas desde un respaldo. Antes de importar se valida el archivo y se pide confirmación.</p>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          id="import-file"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
        <Button variant="secondary" icon={Upload} block onClick={() => fileInput.current?.click()} disabled={busy}>
          Elegir archivo de respaldo
        </Button>

        {analysis && (
          <div ref={analysisBox} className="flex flex-col gap-4 rounded-xl border-2 border-brand-700 p-4">
            <p className="font-semibold break-all">Archivo: {analysis.fileName}</p>
            <ul className="flex flex-col gap-1">
              <li>
                Entrevistas válidas: <strong>{analysis.valid.length}</strong>
              </li>
              <li>
                Nuevas: <strong>{newCount}</strong>
              </li>
              <li>
                Ya existen en esta tablet (mismo identificador): <strong>{analysis.existingIds.size}</strong>
              </li>
              {analysis.invalid.length > 0 && (
                <li className="font-semibold text-red-800">Registros inválidos (se omitirán): {analysis.invalid.length}</li>
              )}
            </ul>
            {analysis.invalid.length > 0 && (
              <details>
                <summary className="min-h-11 cursor-pointer font-semibold">Ver registros inválidos</summary>
                <ul className="mt-2 list-disc pl-5 text-sm">
                  {analysis.invalid.slice(0, 50).map((i) => (
                    <li key={i.index}>
                      {i.label}: {i.reason}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {analysis.existingIds.size > 0 && (
              <ChoiceField
                label="¿Qué hacer con las entrevistas que ya existen?"
                options={[
                  { value: 'onlyNew', label: 'Conservar las de esta tablet' },
                  { value: 'replaceExisting', label: 'Reemplazarlas con las del archivo' },
                ]}
                value={mode}
                onChange={(v) => v && setMode(v as ImportMode)}
              />
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="secondary" onClick={() => setAnalysis(null)} disabled={busy}>
                Cancelar
              </Button>
              <Button onClick={() => setConfirmImport(true)} disabled={busy || toWrite === 0}>
                {toWrite === 0 ? 'Nada que importar' : `Importar ${toWrite}`}
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <HardDrive aria-hidden className="size-6" /> Almacenamiento
        </h2>
        {!storage ? (
          <p>Consultando…</p>
        ) : !storage.supported ? (
          <p>Este navegador no informa el estado del almacenamiento.</p>
        ) : (
          <>
            <p>
              Persistente:{' '}
              <strong className={storage.persisted ? 'text-green-800' : 'text-red-800'}>
                {storage.persisted ? 'Sí, el navegador no borrará los datos automáticamente' : 'No concedido'}
              </strong>
            </p>
            <p className="text-muted">
              Uso: {mb(storage.usageBytes)} de {mb(storage.quotaBytes)} disponibles
            </p>
            {!storage.persisted && (
              <Button variant="secondary" onClick={() => void onPersist()} disabled={busy}>
                Solicitar almacenamiento persistente
              </Button>
            )}
          </>
        )}
        <p className="text-sm text-muted">
          Los datos viven solo en esta tablet y en este navegador. Borrar los datos del navegador o desinstalar la app los elimina.
        </p>
      </Card>

      <ConfirmDialog
        open={confirmImport}
        title="¿Confirmar importación?"
        confirmLabel="Importar"
        busy={busy}
        onConfirm={() => void onConfirmImport()}
        onCancel={() => setConfirmImport(false)}
      >
        Se {mode === 'replaceExisting' && analysis && analysis.existingIds.size > 0
          ? `agregarán ${newCount} entrevistas nuevas y se reemplazarán ${analysis.existingIds.size} existentes`
          : `agregarán ${newCount} entrevistas nuevas`}
        . Recomendación: descarga antes un respaldo JSON actual.
      </ConfirmDialog>
    </div>
  );
}
