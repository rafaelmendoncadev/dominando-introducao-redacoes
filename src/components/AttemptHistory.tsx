import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Clock,
  History,
  Play,
  RotateCcw,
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
import { Separator } from '@/components/ui/separator';
import { TOPIC_MAP } from '@/data/topics';
import { cn, formatDuration } from '@/lib/utils';
import type { QuizAttempt, TopicId } from '@/types/quiz';

export interface AttemptHistoryProps {
  attempts: QuizAttempt[];
  onSelectAttempt: (attempt: QuizAttempt) => void;
  onStartQuiz: () => void;
  onResetProgress: () => void;
}

function formatGrade(grade: number): string {
  return grade.toFixed(1).replace('.', ',');
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getMissedTopicTitles(attempt: QuizAttempt): string[] {
  const entries = Object.entries(attempt.topicBreakdown) as Array<
    [TopicId, { wrong: number } | undefined]
  >;
  return entries
    .filter((entry) => Boolean(entry[1]) && entry[1]!.wrong > 0)
    .map(([topicId]) => TOPIC_MAP[topicId]?.shortTitle ?? topicId);
}

export function AttemptHistory({
  attempts,
  onSelectAttempt,
  onStartQuiz,
  onResetProgress,
}: AttemptHistoryProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const sortedAttempts = useMemo(
    () => [...attempts].sort((a, b) => b.attemptNumber - a.attemptNumber),
    [attempts]
  );

  function handleConfirmReset() {
    onResetProgress();
    setConfirmOpen(false);
  }

  if (attempts.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <section
          aria-labelledby="history-empty-heading"
          className="rounded-lg border border-border bg-surface p-6 sm:p-10"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface-2 text-primary">
            <History className="h-6 w-6" aria-hidden="true" />
          </div>

          <h1
            id="history-empty-heading"
            className="mt-5 font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-fg sm:text-[2.125rem]"
          >
            Histórico de tentativas
          </h1>

          <p className="mt-3 text-body text-fg-muted max-w-[65ch]">
            Nenhuma tentativa foi registrada ainda. Ao finalizar um quiz de 10 questões, você poderá consultar aqui sua pontuação, o tempo utilizado, os assuntos com erro e revisar cada explicação.
          </p>

          <div className="mt-6">
            <Button size="lg" onClick={onStartQuiz}>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Iniciar primeiro desafio</span>
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-fg sm:text-[2.125rem]">
            Histórico de tentativas
          </h1>
          <p className="text-body text-fg-muted tabular-nums">
            {attempts.length}{' '}
            {attempts.length === 1 ? 'tentativa registrada' : 'tentativas registradas'} neste navegador.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => setConfirmOpen(true)}
          className="self-start border-error/40 text-error hover:bg-error-soft hover:text-error sm:self-auto"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reiniciar progresso</span>
        </Button>
      </div>

      <ul className="space-y-4" aria-label="Lista cronológica de tentativas">
        {sortedAttempts.map((attempt) => {
          const missedTitles = getMissedTopicTitles(attempt);

          return (
            <li
              key={attempt.id}
              className={cn(
                'rounded-lg border p-5 sm:p-6 transition-colors',
                attempt.isMastered
                  ? 'border-gold/60 bg-gold-soft/45'
                  : 'border-border bg-surface'
              )}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="font-display text-heading font-bold text-fg tabular-nums">
                      Tentativa #{attempt.attemptNumber}
                    </h2>
                    {attempt.isMastered && (
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-gold">
                        <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>100% (Conteúdo dominado)</span>
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-fg-muted">
                    Concluída em {formatDateTime(attempt.finishedAt)} · {attempt.classification}
                  </p>
                </div>

                <Button
                  variant={attempt.isMastered ? 'default' : 'secondary'}
                  onClick={() => onSelectAttempt(attempt)}
                  className="self-start shrink-0"
                >
                  <span>Revisar correção</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <Separator className="my-4" />

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-sm text-fg-muted">Pontuação</p>
                  <p className="mt-0.5 text-body font-bold text-fg tabular-nums">
                    {attempt.correctCount}/10
                  </p>
                </div>

                <div>
                  <p className="text-sm text-fg-muted">Aproveitamento</p>
                  <p
                    className={cn(
                      'mt-0.5 text-body font-bold tabular-nums',
                      attempt.isMastered
                        ? 'text-gold'
                        : attempt.percentage >= 70
                          ? 'text-success'
                          : 'text-fg'
                    )}
                  >
                    {attempt.percentage}%
                  </p>
                </div>

                <div>
                  <p className="text-sm text-fg-muted">Nota</p>
                  <p className="mt-0.5 text-body font-bold text-fg tabular-nums">
                    {formatGrade(attempt.grade)} / 10
                  </p>
                </div>

                <div>
                  <p className="text-sm text-fg-muted">Tempo utilizado</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-body font-bold text-fg tabular-nums">
                    <Clock className="h-4 w-4 text-fg-muted" aria-hidden="true" />
                    <span>{formatDuration(attempt.elapsedSeconds)}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-border text-sm">
                {missedTitles.length === 0 ? (
                  <p className="font-medium text-success">
                    Assuntos com erro na rodada: nenhum erro registrado.
                  </p>
                ) : (
                  <p className="text-fg-muted">
                    <span className="font-semibold text-error">
                      Assuntos com erro na rodada:{' '}
                    </span>
                    <span className="text-fg">{missedTitles.join(', ')}</span>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-fg">
              <AlertTriangle className="h-5 w-5 text-error" aria-hidden="true" />
              <span>Reiniciar todo o progresso?</span>
            </DialogTitle>
            <DialogDescription className="pt-1 text-body text-fg-muted">
              Esta ação apaga permanentemente todas as tentativas salvas, métricas de evolução e histórico de revisão armazenados neste navegador. Não é possível desfazer depois de confirmar.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleConfirmReset}>
              Reiniciar progresso
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
