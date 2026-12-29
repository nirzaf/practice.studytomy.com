import { useEffect, useState } from 'react';
import { progressEvent } from '@/lib/progress/changes';
import { collectRecords } from '@/lib/progress/records';

const key = 'studytomy.records.enabled';
const update = 'studytomy-record-status';
type Summary = {
  attempts: number;
  correct: number;
  assessments: number;
  completed: number;
  mastered: number;
  records: number;
};
type Status = {
  enabled: boolean;
  summary?: Summary;
  error?: boolean;
  busy?: boolean;
};
let status: Status = { enabled: false };
function show(next: Status) {
  status = next;
  window.dispatchEvent(new Event(update));
}
async function request(method: string, body?: unknown) {
  const response = await fetch('/api/records', {
    method,
    headers: { 'X-Practice': '1', 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 404) return { enabled: false, revision: 0 };
  if (!response.ok) throw new Error('Records unavailable');
  return (await response.json()) as Status & { revision: number };
}

let pending = Promise.resolve();
function run(action: 'enable' | 'save' | 'delete' | 'read') {
  async function execute() {
    try {
      const active = localStorage.getItem(key) === 'yes';
      if (action === 'save' && !active) return;
      show({ ...status, busy: true });
      if (action === 'delete') {
        localStorage.removeItem(key);
        await request('DELETE');
        show({ enabled: false });
        return;
      }
      const current = await request(action === 'enable' ? 'POST' : 'GET');
      if (!current.enabled) {
        localStorage.removeItem(key);
        show({ enabled: false, error: action === 'save' });
        return;
      }
      if (action === 'read') {
        show({ ...current, error: !active });
        return;
      }
      if (action === 'enable') {
        show({ ...current, busy: true });
        localStorage.setItem(key, 'yes');
      }
      const saved = await request('PUT', {
        revision: current.revision,
        rows: collectRecords(localStorage),
      });
      if (!saved.enabled) throw new Error('Cookie unavailable');
      show(saved);
    } catch {
      show({ ...status, busy: false, error: true });
    }
  }
  pending = pending
    .then(async () => {
      if (navigator.locks) await navigator.locks.request(key, execute);
      else await execute();
    })
    .catch(() => show({ ...status, busy: false, error: true }));
  return pending;
}

export function RecordSync() {
  useEffect(() => {
    if (!import.meta.env.VITE_PRACTICE_RECORDS) return;
    let timer: number | undefined;
    function save() {
      timer = undefined;
      void run('save');
    }
    function changed() {
      if (timer === undefined) timer = window.setTimeout(save, 2500);
    }
    function flush() {
      if (document.hidden && timer !== undefined) {
        window.clearTimeout(timer);
        save();
      }
    }
    function storage(event: StorageEvent) {
      if (event.key === key) void run('read');
    }
    changed();
    window.addEventListener(progressEvent, changed);
    window.addEventListener('online', changed);
    window.addEventListener('storage', storage);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(progressEvent, changed);
      window.removeEventListener('online', changed);
      window.removeEventListener('storage', storage);
      document.removeEventListener('visibilitychange', flush);
    };
  }, []);
  return null;
}

export function RecordSettings() {
  const [current, setCurrent] = useState<Status>({ enabled: false });
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!import.meta.env.VITE_PRACTICE_RECORDS) return;
    const listener = () => setCurrent(status);
    window.addEventListener(update, listener);
    void run('read');
    return () => window.removeEventListener(update, listener);
  }, []);
  if (!import.meta.env.VITE_PRACTICE_RECORDS) return null;
  const s = current.summary;
  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="font-display text-lg font-bold">Save progress online</h2>
      <p className="text-sm text-slate-600">
        With permission, this browser sends existing and new lesson activity,
        scores, attempts, mastery and preferences to Studytomy. Typed answers
        and drafts stay here. The online summary uses a browser cookie and
        cannot restore your work on another device.
      </p>
      <div role="status" className="text-sm font-medium text-slate-800">
        {current.error ? (
          'Online saving is unavailable. Check your connection and cookies, then retry.'
        ) : current.busy ? (
          'Checking saved progress…'
        ) : current.enabled && s ? (
          <p>
            Saved online · {s.correct} correct out of {s.attempts} maths
            attempts · {s.mastered} objectives mastered · {s.assessments}{' '}
            assessments submitted · {s.completed} library lessons completed
          </p>
        ) : (
          'Progress stays in this browser.'
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        {(!current.enabled || current.error) && (
          <button
            type="button"
            disabled={current.busy}
            className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            onClick={() => void run('enable')}
          >
            {current.error ? 'Retry online saving' : 'Enable online saving'}
          </button>
        )}
        {current.enabled && (
          <button
            type="button"
            disabled={current.busy}
            className="rounded-xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-800"
            onClick={() => {
              if (!confirm) setConfirm(true);
              else {
                setConfirm(false);
                void run('delete');
              }
            }}
          >
            {confirm
              ? 'Confirm deletion of online records'
              : 'Turn off and delete online records'}
          </button>
        )}
        {confirm && (
          <button type="button" onClick={() => setConfirm(false)}>
            Cancel
          </button>
        )}
      </div>
    </section>
  );
}
