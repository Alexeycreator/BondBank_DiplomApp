import { useRef } from "react";

const DEFAULT_DELAY_MS = 5000;

/** Запускает таймер «долгая загрузка»; верните `clear` в finally запроса. */
export function useSlowLoadWarning(delayMs = DEFAULT_DELAY_MS) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const start = (onSlow: () => void) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(onSlow, delayMs);
  };

  const clear = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return { start, clear };
}