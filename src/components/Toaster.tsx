import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { t } from '../i18n/de';
import { Button } from './ui';

export interface ToastInput {
  message: string;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
}

/** How long a message (and its undo button) stays visible. */
const VISIBLE_MS = 8000;

const ToastContext = createContext<(toast: ToastInput) => void>(() => undefined);

/** Shows short status messages, optionally with an action such as "Rückgängig". */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastInput & { id: number }) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counter = useRef(0);

  const clear = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    setToast(null);
  }, []);

  const show = useCallback((input: ToastInput) => {
    if (timer.current) {
      clearTimeout(timer.current);
    }
    counter.current += 1;
    setToast({ ...input, id: counter.current });
    timer.current = setTimeout(() => setToast(null), VISIBLE_MS);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-10 flex justify-center px-4 print:hidden"
      >
        {toast ? (
          <div className="pointer-events-auto flex max-w-md flex-wrap items-center gap-3 rounded-lg bg-stone-900 px-4 py-3 text-sm text-white shadow-lg dark:bg-stone-100 dark:text-stone-950">
            <span>{toast.message}</span>
            {toast.actionLabel && toast.onAction ? (
              <Button
                onClick={() => {
                  const action = toast.onAction;
                  clear();
                  void action?.();
                }}
              >
                {toast.actionLabel}
              </Button>
            ) : null}
            <button type="button" className="min-h-11 px-2 underline" onClick={clear}>
              {t.common.close}
            </button>
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): (toast: ToastInput) => void {
  return useContext(ToastContext);
}
