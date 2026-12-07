import { readJson, STORAGE_KEYS, writeJson } from './storage';

/**
 * Reading-course progress, stored only in this browser (no account, no server).
 * External store consumed through `useSyncExternalStore` (hooks/useCourseProgress), synced across tabs.
 */
export interface CourseProgress {
  /** Lesson ids marked complete. */
  done: string[];
  /** Last lesson opened — powers "Continue". */
  last: string | null;
  /** Best quiz score per lesson, 0–100. */
  quiz: Record<string, number>;
}

export type ProgressState = Readonly<Record<string, CourseProgress>>;

type Listener = () => void;

export const EMPTY_PROGRESS: CourseProgress = Object.freeze({ done: [], last: null, quiz: {} }) as CourseProgress;
const EMPTY_STATE: ProgressState = Object.freeze({});
const listeners = new Set<Listener>();
let cache: ProgressState | null = null;

function isCourseProgress(v: unknown): v is CourseProgress {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const p = v as Record<string, unknown>;
  return (
    Array.isArray(p.done) &&
    p.done.every((x) => typeof x === 'string') &&
    (p.last === null || typeof p.last === 'string') &&
    typeof p.quiz === 'object' &&
    p.quiz !== null &&
    !Array.isArray(p.quiz) &&
    Object.values(p.quiz).every((n) => typeof n === 'number' && n >= 0 && n <= 100)
  );
}

/** Keeps every valid course entry; a corrupt entry only loses that course's progress. */
function load(): ProgressState {
  const raw = readJson<unknown>(STORAGE_KEYS.courseProgress, {});
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return EMPTY_STATE;
  const state: Record<string, CourseProgress> = {};
  for (const [id, value] of Object.entries(raw)) if (isCourseProgress(value)) state[id] = value;
  return state;
}

function emit() {
  for (const listener of listeners) listener();
}

function update(courseId: string, change: (current: CourseProgress) => CourseProgress) {
  const state = getProgressState();
  const current = state[courseId] ?? EMPTY_PROGRESS;
  const next = change(current);
  if (next === current) return;
  cache = { ...state, [courseId]: next };
  writeJson(STORAGE_KEYS.courseProgress, cache);
  emit();
}

/** Stable snapshot — the same object until something changes. */
export function getProgressState(): ProgressState {
  cache ??= load();
  return cache;
}

export function getServerProgressState(): ProgressState {
  return EMPTY_STATE;
}

export function subscribeProgress(listener: Listener): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEYS.courseProgress || e.key === null) {
      cache = load();
      emit();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function markLessonVisited(courseId: string, lessonId: string) {
  update(courseId, (p) => (p.last === lessonId ? p : { ...p, last: lessonId }));
}

export function setLessonDone(courseId: string, lessonId: string, done: boolean) {
  update(courseId, (p) => {
    const has = p.done.includes(lessonId);
    if (has === done) return p;
    return { ...p, done: done ? [...p.done, lessonId] : p.done.filter((id) => id !== lessonId) };
  });
}

/** Saves the score only if it beats the previous best. */
export function saveQuizScore(courseId: string, lessonId: string, percent: number) {
  const score = Math.max(0, Math.min(100, Math.round(percent)));
  update(courseId, (p) => ((p.quiz[lessonId] ?? -1) >= score ? p : { ...p, quiz: { ...p.quiz, [lessonId]: score } }));
}

export function resetCourseProgress(courseId: string) {
  const state = getProgressState();
  if (!(courseId in state)) return;
  const rest: Record<string, CourseProgress> = { ...state };
  delete rest[courseId];
  cache = rest;
  writeJson(STORAGE_KEYS.courseProgress, cache);
  emit();
}

/** Test helper: forget the in-memory copy so the next read comes from storage. */
export function resetProgressCache() {
  cache = null;
}
