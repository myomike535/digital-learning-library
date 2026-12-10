import { useId, useState } from 'react';
import { CheckCircle2, ListChecks, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../../types/course';
import { cn } from '../../lib/cn';
import { langOf } from '../../lib/lang';
import { buttonClasses } from '../ui/buttonStyles';

/** Quiz text is bilingual: "English line\nMyanmar line". Each line gets its own lang. */
function Lines({ text, secondaryClassName }: { text: string; secondaryClassName?: string }) {
  const lines = text.split('\n').filter((l) => l.trim());
  return (
    <span className="flex flex-col">
      {lines.map((line, i) => (
        <span key={i} lang={langOf(line)} className={i > 0 ? secondaryClassName : undefined}>
          {line}
        </span>
      ))}
    </span>
  );
}

interface QuizProps {
  questions: QuizQuestion[];
  /** Best saved score (0–100), if any. */
  bestScore?: number;
  onScore: (percent: number) => void;
}

/** Multiple-choice check at the end of a lesson. Checked in the browser; never blocks progress. */
export function Quiz({ questions, bestScore, onScore }: QuizProps) {
  const baseId = useId();
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);

  const answeredCount = answers.filter((a) => a !== null).length;
  const correctCount = questions.filter((q, i) => answers[i] === q.answer).length;
  const percent = Math.round((correctCount / questions.length) * 100);

  function check() {
    setChecked(true);
    onScore(percent);
  }

  function retry() {
    setAnswers(questions.map(() => null));
    setChecked(false);
  }

  return (
    <section aria-labelledby={`${baseId}-title`} className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id={`${baseId}-title`} className="flex items-center gap-2 text-xl font-bold text-ink">
          <ListChecks aria-hidden="true" className="size-6 text-accent-purple" />
          Quick quiz
        </h2>
        <p className="text-sm text-muted">
          {questions.length} questions
          {bestScore !== undefined && <> · best score {bestScore}%</>}
        </p>
      </div>

      <div className="flex flex-col gap-6">
        {questions.map((question, qi) => {
          const chosen = answers[qi];
          const isRight = chosen === question.answer;
          return (
            <fieldset key={qi} className="flex flex-col gap-2" disabled={checked}>
              <legend className="mb-2 flex gap-1.5 font-semibold text-ink">
                <span className="text-accent-purple">{qi + 1}.</span>
                <Lines text={question.q} secondaryClassName="font-normal text-muted" />
              </legend>
              {question.options.map((option, oi) => {
                const id = `${baseId}-${qi}-${oi}`;
                const selected = chosen === oi;
                const correct = oi === question.answer;
                return (
                  <label
                    key={oi}
                    htmlFor={id}
                    lang={langOf(option)}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-xl border border-line px-4 py-3 text-sm text-ink motion-safe:transition-colors',
                      !checked && 'hover:border-accent-blue/40 hover:bg-surface-2 has-[:checked]:border-accent-blue has-[:checked]:bg-accent-blue/5',
                      checked && correct && 'border-emerald-600/50 bg-emerald-500/10',
                      checked && selected && !correct && 'border-rose-600/50 bg-rose-500/10',
                      checked && 'cursor-default',
                    )}
                  >
                    <input
                      id={id}
                      type="radio"
                      name={`${baseId}-${qi}`}
                      checked={selected}
                      onChange={() => setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)))}
                      className="mt-1 accent-accent-blue"
                    />
                    <span className="flex-1">{option}</span>
                    {checked && correct && (
                      <CheckCircle2 aria-label="Correct answer" className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {checked && selected && !correct && (
                      <XCircle aria-label="Your answer — incorrect" className="size-5 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                  </label>
                );
              })}
              {checked && (
                <div className={cn('flex gap-1.5 text-sm', isRight ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>
                  <strong className="shrink-0">{isRight ? 'Correct.' : 'Not quite.'}</strong>
                  {question.why && <Lines text={question.why} />}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {checked ? (
          <>
            <p role="status" className="font-semibold text-ink">
              You got {correctCount} of {questions.length} ({percent}%)
              {percent === 100 && ' 🎉'}
            </p>
            <button type="button" onClick={retry} className={buttonClasses('secondary', 'md')}>
              <RotateCcw aria-hidden="true" className="size-4" />
              Try again
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={check} disabled={answeredCount < questions.length} className={buttonClasses('primary', 'md')}>
              Check answers
            </button>
            <p className="text-sm text-muted">
              {answeredCount} of {questions.length} answered
            </p>
          </>
        )}
      </div>
    </section>
  );
}
