import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { TOPIC_MAP } from '@/data/topics';
import { cn, formatDuration } from '@/lib/utils';
import type { ActiveQuizSession, Difficulty, OptionLetter } from '@/types/quiz';

export interface QuizRunnerProps {
  session: ActiveQuizSession;
  onSelectAnswer: (questionId: string, letter: OptionLetter) => void;
  onChangeIndex: (index: number) => void;
  onTickElapsed: (seconds?: number) => void;
  onFinalizeQuiz: () => void;
  onGenerateNewQuiz: () => void;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facil: 'Fácil',
  intermediario: 'Intermediário',
  dificil: 'Difícil',
};

const OPTION_LETTERS: readonly OptionLetter[] = ['A', 'B', 'C', 'D', 'E'];

export function QuizRunner({
  session,
  onSelectAnswer,
  onChangeIndex,
  onTickElapsed,
  onFinalizeQuiz,
  onGenerateNewQuiz,
}: QuizRunnerProps) {
  const [confirmNewQuizOpen, setConfirmNewQuizOpen] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      onTickElapsed(1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [onTickElapsed]);

  const totalQuestions = session.questions.length;
  const safeIndex = Math.min(Math.max(0, session.currentIndex), totalQuestions - 1);
  const currentInstance = session.questions[safeIndex];
  const currentQuestion = currentInstance.question;
  const topicMeta = TOPIC_MAP[currentQuestion.topicId];

  const answeredCount = useMemo(
    () =>
      session.questions.reduce(
        (count, inst) => (session.answers[inst.question.id] ? count + 1 : count),
        0
      ),
    [session.questions, session.answers]
  );
  const pendingCount = totalQuestions - answeredCount;
  const allAnswered = pendingCount === 0 && totalQuestions === 10;
  const progressValue = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  const selectedLetter = session.answers[currentQuestion.id];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (confirmNewQuizOpen) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      const key = event.key.toUpperCase();
      if (key === '1' || key === '2' || key === '3' || key === '4' || key === '5') {
        const letter = OPTION_LETTERS[Number(key) - 1];
        if (letter) {
          onSelectAnswer(currentQuestion.id, letter);
        }
        return;
      }

      if (key === 'A' || key === 'B' || key === 'C' || key === 'D' || key === 'E') {
        onSelectAnswer(currentQuestion.id, key as OptionLetter);
        return;
      }

      if (event.key === 'ArrowLeft' && safeIndex > 0) {
        onChangeIndex(safeIndex - 1);
      } else if (event.key === 'ArrowRight' && safeIndex < totalQuestions - 1) {
        onChangeIndex(safeIndex + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    confirmNewQuizOpen,
    currentQuestion.id,
    onChangeIndex,
    onSelectAnswer,
    safeIndex,
    totalQuestions,
  ]);

  const handleRequestNewQuiz = () => {
    if (answeredCount > 0) {
      setConfirmNewQuizOpen(true);
      return;
    }
    onGenerateNewQuiz();
  };

  const handleConfirmNewQuiz = () => {
    setConfirmNewQuizOpen(false);
    onGenerateNewQuiz();
  };

  return (
    <section className="mx-auto max-w-4xl px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
      <div className="rounded-lg border border-border bg-surface p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-fg-muted">
              {topicMeta.category} · {DIFFICULTY_LABELS[currentQuestion.difficulty]}
            </p>
            <p className="mt-0.5 truncate font-display text-body font-bold text-primary">
              {topicMeta.title}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 text-sm font-medium text-fg-muted tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-fg">
              <Clock className="h-4 w-4 text-primary" />
              <span>{formatDuration(session.elapsedSeconds)}</span>
            </span>
            <span>
              Questão {safeIndex + 1} de {totalQuestions}
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <Progress
            value={progressValue}
            aria-label={`Progresso do quiz: ${answeredCount} de ${totalQuestions} respondidas`}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm tabular-nums">
            <span className="font-medium text-fg">
              {answeredCount} {answeredCount === 1 ? 'respondida' : 'respondidas'}
            </span>
            <span className="text-fg-muted">
              {pendingCount} {pendingCount === 1 ? 'pendente' : 'pendentes'}
            </span>
          </div>
        </div>

        <nav
          className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-10"
          aria-label="Navegação entre as 10 questões"
        >
          {session.questions.map((inst, index) => {
            const isCurrent = index === safeIndex;
            const isAnswered = Boolean(session.answers[inst.question.id]);

            return (
              <button
                key={inst.question.id}
                type="button"
                onClick={() => onChangeIndex(index)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Questão ${index + 1}, ${isAnswered ? 'respondida' : 'pendente'}`}
                className={cn(
                  'flex h-10 items-center justify-center rounded-md border text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  isCurrent
                    ? 'border-primary bg-primary text-white'
                    : isAnswered
                      ? 'border-primary/40 bg-surface-2 text-primary hover:border-primary'
                      : 'border-border bg-bg text-fg-muted hover:bg-surface-2 hover:text-fg'
                )}
              >
                {index + 1}
              </button>
            );
          })}
        </nav>
      </div>

      <article className="mt-6 rounded-lg border border-border bg-surface p-5 shadow-sm sm:p-8">
        {currentQuestion.theme && (
          <p className="mb-4 text-sm font-semibold text-primary">
            Tema: <span className="font-medium text-fg">{currentQuestion.theme}</span>
          </p>
        )}

        {currentQuestion.excerpt && (
          <blockquote className="mb-6 rounded-r-md border-l-4 border-primary bg-surface-2/70 px-5 py-4 text-body text-fg">
            {currentQuestion.excerpt}
          </blockquote>
        )}

        <h2 className="font-display text-heading font-bold leading-snug text-fg">
          {currentQuestion.prompt}
        </h2>

        <div
          className="mt-6 space-y-3"
          role="radiogroup"
          aria-label="Alternativas da questão"
        >
          {currentInstance.shuffledOptions.map((opt) => {
            const isSelected = selectedLetter === opt.letter;

            return (
              <button
                key={opt.optionId}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectAnswer(currentQuestion.id, opt.letter)}
                className={cn(
                  'group flex w-full items-start gap-3.5 rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  isSelected
                    ? 'border-primary bg-surface-2'
                    : 'border-border bg-surface hover:border-primary/50 hover:bg-surface-2/50'
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-md border text-sm font-bold tabular-nums transition-colors',
                    isSelected
                      ? 'border-primary bg-primary text-white'
                      : 'border-border bg-bg text-fg group-hover:border-primary/50'
                  )}
                >
                  {opt.letter}
                </span>

                <span className="flex-1 pt-0.5 text-body text-fg">{opt.text}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 border-t border-border pt-6">
          {!allAnswered && (
            <p className="mb-4 text-sm text-fg-muted">
              Responda todas as 10 questões para liberar a finalização (
              {pendingCount === 1
                ? 'falta 1 questão'
                : `faltam ${pendingCount} questões`}
              ).
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => onChangeIndex(safeIndex - 1)}
                disabled={safeIndex === 0}
              >
                <ArrowLeft className="h-4 w-4" />
                Anterior
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => onChangeIndex(safeIndex + 1)}
                disabled={safeIndex === totalQuestions - 1}
              >
                Próxima questão
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
              <Button
                type="button"
                variant="ghost"
                onClick={handleRequestNewQuiz}
                className="text-fg-muted hover:text-fg"
              >
                <RefreshCw className="h-4 w-4" />
                Gerar novo quiz
              </Button>

              <Button
                type="button"
                variant={allAnswered ? 'success' : 'default'}
                disabled={!allAnswered}
                onClick={onFinalizeQuiz}
              >
                <CheckCircle2 className="h-4 w-4" />
                Finalizar quiz
              </Button>
            </div>
          </div>
        </div>
      </article>

      <Dialog open={confirmNewQuizOpen} onOpenChange={setConfirmNewQuizOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gerar um novo quiz?</DialogTitle>
            <DialogDescription>
              Você já respondeu {answeredCount} de {totalQuestions} questões nesta rodada. Ao
              gerar um novo quiz, as respostas atuais serão substituídas por 10 novas questões.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmNewQuizOpen(false)}
            >
              Continuar este quiz
            </Button>
            <Button type="button" onClick={handleConfirmNewQuiz}>
              Confirmar novo quiz
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
