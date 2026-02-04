import { useRef, useCallback } from 'react';

/**
 * Throttle hook to limit function execution frequency
 * Useful for scroll handlers, resize handlers, etc.
 * @param {Function} callback - The function to throttle
 * @param {number} delay - Minimum delay between executions (default: 200ms)
 * @returns {Function} - The throttled function
 */
export function useThrottle(callback, delay = 200) {
  const lastRun = useRef(Date.now());

  return useCallback(
    (...args) => {
      const now = Date.now();
      if (now - lastRun.current >= delay) {
        callback(...args);
        lastRun.current = now;
      }
    },
    [callback, delay]
  );
}

export default useThrottle;
