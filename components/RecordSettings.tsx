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
  account?: string;
  revision?: number;
  summary?: Summary;
  signedOut?: boolean;
  error?: boolean;
  busy?: boolean;
};
let status: Status = { enabled: false };
function show(next: Status) {
  status = next;
  window.dispatchEvent(new Event(update));
}

async function request(
  method: string,
  account?: string,
  body?: unknown,
): Promise<Status> {
  const deviceKey = 'studytomy.records.device';
  let device = localStorage.getItem(deviceKey);
  if (!device) {
    device = crypto.randomUUID();
    localStorage.setItem(deviceKey, device);
  }
  const response = await fetch(
    'https://lms.studytomy.com/api/practice/records',
    {
      method,
      credentials: 'include',
      redirect: 'error',
      headers: {
        'X-Practice': device,
        ...(account ? { 'X-Practice-Account': account } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    },
  );
  if (response.status === 401) return { enabled: false, signedOut: true };
  if (!response.ok) throw new Error('Records unavailable');
  return (await response.json()) as Status;
}

let pending = Promise.resolve();
function run(action: 'enable' | 'save' | 'delete' | 'read') {
  const confirmedAccount = status.account;
  async function execute() {
    try {
      const active = localStorage.getItem(key);
      if (action === 'save' && !active) return;
      if (action !== 'save') show({ ...status, busy: true });
      const current = await request('GET');
      if (!current.account) {
        show(current);
        return;
      }
      if (active && (active !== current.account || !current.enabled))
        localStorage.removeItem(key);
      if (
        action === 'read' ||
        (action === 'save' && (!current.enabled || active !== current.account))
      ) {
        show({
          ...current,
          enabled: current.enabled && active === current.account,
        });
        return;
      }
      if (action !== 'save' && confirmedAccount !== current.account) {
        show({ ...current, enabled: false });
        return;
      }
      if (action === 'delete') {
        localStorage.removeItem(key);
        show(await request('DELETE', current.account));
        return;
      }
      const saved = await request('PUT', current.account, {
        revision: current.revision,
        rows: collectRecords(localStorage),
        enable: action === 'enable',
      });
      if (saved.enabled) localStorage.setItem(key, current.account);
      show(saved);
    } catch {
      show({ enabled: false, error: true });
    }
  }
  pending = pending
    .then(async () => {
      if (navigator.locks) await navigator.locks.request(key, execute);
      else await execute();
    })
    .catch(() => show({ enabled: false, error: true }));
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
    function refresh() {
      void run('read');
    }
    window.addEventListener('focus', refresh);
    void run('read');
    return () => {
      window.removeEventListener(update, listener);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  if (!import.meta.env.VITE_PRACTICE_RECORDS) return null;
  const s = current.summary;
  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="font-display text-lg font-bold">Save progress online</h2>
      <p className="text-sm text-slate-600">
        Practice works without an account. When you enable saving, existing and
        new lesson activity, scores, attempts, mastery and preferences from this
        browser are added to your signed-in LMS account. Only enable this on
        your own browser. Typed answers and drafts stay here.
      </p>
      <div role="status" className="text-sm font-medium text-slate-800">
        {current.error
          ? 'Could not reach the LMS. Your local progress is still available.'
          : current.busy
            ? 'Checking your LMS session�'
            : current.signedOut
              ? 'Sign in to your LMS account to save online.'
              : current.enabled
                ? 'Online saving is on for this browser.'
                : 'Online saving is off for this browser.'}
        {s && (
          <p className="mt-2">
            LMS summary � {s.correct} correct out of {s.attempts} maths attempts
            � {s.mastered} objectives mastered � {s.assessments} assessments
            submitted � {s.completed} library lessons completed
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        {current.signedOut && (
          <a
            className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            href="https://lms.studytomy.com/login?next=%2Fpractice-return"
          >
            Sign in with Studytomy LMS
          </a>
        )}
        {current.error && (
          <button
            type="button"
            className="px-4 py-3 font-semibold"
            onClick={() => void run('read')}
          >
            Retry LMS connection
          </button>
        )}
        {current.account && !current.enabled && (
          <button
            type="button"
            disabled={current.busy}
            className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            onClick={() => void run('enable')}
          >
            Enable online saving
          </button>
        )}
        {current.enabled && (
          <button
            type="button"
            disabled={current.busy}
            className="rounded-xl border px-4 py-3 text-sm font-semibold"
            onClick={() => {
              localStorage.removeItem(key);
              void run('read');
            }}
          >
            Pause on this browser
          </button>
        )}
        {current.account && s && (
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
              ? 'Confirm deletion across all devices'
              : 'Delete all online Practice records'}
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
