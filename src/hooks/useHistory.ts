import { useCallback, useRef, useState } from 'react';

type Updater<T> = T | ((prev: T) => T);

interface CommitOptions {
  /** Consecutive commits with the same key within one second merge into one undo step. */
  mergeKey?: string;
}

function resolve<T>(updater: Updater<T>, prev: T): T {
  return typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater;
}

/**
 * Undo/redo history with support for "preview" updates during a drag.
 * A drag calls preview() on every pointer move, then commitPreview(startState) once on release.
 */
export function useHistory<T>(initial: T | (() => T), limit = 50) {
  const [present, setPresentState] = useState<T>(() =>
    typeof initial === 'function' ? (initial as () => T)() : initial,
  );
  const presentRef = useRef(present);

  const [past, setPastState] = useState<T[]>([]);
  const pastRef = useRef<T[]>([]);
  const [future, setFutureState] = useState<T[]>([]);
  const futureRef = useRef<T[]>([]);
  const lastCommitRef = useRef<{ key: string; time: number } | null>(null);

  const setPresent = useCallback((next: T) => {
    presentRef.current = next;
    setPresentState(next);
  }, []);

  const pushPast = useCallback(
    (snapshot: T) => {
      const nextPast = [...pastRef.current.slice(-(limit - 1)), snapshot];
      pastRef.current = nextPast;
      setPastState(nextPast);
    },
    [limit],
  );

  const clearFuture = useCallback(() => {
    futureRef.current = [];
    setFutureState([]);
  }, []);

  const preview = useCallback(
    (updater: Updater<T>) => {
      const next = resolve(updater, presentRef.current);
      if (Object.is(next, presentRef.current)) return;
      setPresent(next);
    },
    [setPresent],
  );

  const commit = useCallback(
    (updater: Updater<T>, options?: CommitOptions) => {
      const prev = presentRef.current;
      const next = resolve(updater, prev);
      if (Object.is(next, prev)) return;

      setPresent(next);
      const now = Date.now();
      const mergeKey = options?.mergeKey;
      const merge =
        Boolean(mergeKey) &&
        lastCommitRef.current?.key === mergeKey &&
        now - (lastCommitRef.current?.time ?? 0) < 1000;

      if (!merge) pushPast(prev);
      clearFuture();
      lastCommitRef.current = mergeKey ? { key: mergeKey, time: now } : null;
    },
    [clearFuture, pushPast, setPresent],
  );

  /** Call once at the end of a drag, passing the state captured at pointer-down. */
  const commitPreview = useCallback(
    (baseState: T) => {
      const current = presentRef.current;
      if (Object.is(baseState, current)) return;
      pushPast(baseState);
      clearFuture();
      lastCommitRef.current = null;
    },
    [clearFuture, pushPast],
  );

  const undo = useCallback(() => {
    const previousEntries = pastRef.current;
    if (previousEntries.length === 0) return;
    const target = previousEntries[previousEntries.length - 1];
    const nextPast = previousEntries.slice(0, -1);
    pastRef.current = nextPast;
    setPastState(nextPast);
    const nextFuture = [presentRef.current, ...futureRef.current].slice(0, limit);
    futureRef.current = nextFuture;
    setFutureState(nextFuture);
    lastCommitRef.current = null;
    setPresent(target);
  }, [limit, setPresent]);

  const redo = useCallback(() => {
    const futureEntries = futureRef.current;
    if (futureEntries.length === 0) return;
    const target = futureEntries[0];
    const nextFuture = futureEntries.slice(1);
    futureRef.current = nextFuture;
    setFutureState(nextFuture);
    pushPast(presentRef.current);
    lastCommitRef.current = null;
    setPresent(target);
  }, [pushPast, setPresent]);

  return {
    present,
    past,
    future,
    preview,
    commit,
    commitPreview,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
