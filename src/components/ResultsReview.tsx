import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TOPIC_MAP } from '@/data/topics';
import { cn, formatDuration } from '@/lib/utils';
import type { AttemptQuestionRecord, Difficulty, QuizAttempt, TopicId } from '@/types/quiz';

export interface ResultsReviewProps {
  attempt: QuizAttempt;
  onGenerateNewChallenge: (missedTopicIds: TopicId[]) => void;
  onGenerateNewQuiz: () => void;
  onOpenDashboard: () => void;
  onBackHome: () => void;
}

const DIFFICULTY_META: ReadonlyArray<{ key: Difficulty; label: string }> = [
  { key: 'facil', label: 'Fácil' },
  { key: 'intermediario', label: 'Intermediário' },
  { key: 'dificil', label: 'Difícil' },
];

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facil: 'Fácil',
  intermediario: 'Intermediário',
  dificil: 'Difícil',
};

type ReviewFilterTab = 'wrong' | 'all' | 'correct';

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

interface QuestionReviewItemProps {
  record: AttemptQuestionRecord;
  questionNumber: number;
  totalQuestions: number;
}

function QuestionReviewItem({
  record,
  questionNumber,
  totalQuestions,
}: QuestionReviewItemProps) {
  const topicTitle = TOPIC_MAP[record.topicId]?.title ?? record.topicId;
  const selectedOpt = record.shuffledOptions.find(
    (opt) => opt.letter === record.selectedLetter
  );
  const correctOpt = record.shuffledOptions.find(
    (opt) => opt.letter === record.correctLetter
  );

  return (
    <article
      className={cn(
        'rounded-lg border bg-surface p-5 sm:p-6 transition-colors',
        record.isCorrect ? 'border-border' : 'border-error/40'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
          <span className="font-semibold text-fg tabular-nums">
            Questão {questionNumber} de {totalQuestions}
          </span>
          <span aria-hidden="true">·</span>
          <span>{topicTitle}</span>
          <span aria-hidden="true">·</span>
          <span>Nível {DIFFICULTY_LABELS[record.difficulty]}</span>
        </div>

        <div
          className={cn(
            'inline-flex items-center gap-1.5 text-sm font-semibold',
            record.isCorrect ? 'text-success' : 'text-error'
          )}
        >
          {record.isCorrect ? (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Resposta correta</span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Resposta incorreta</span>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {record.theme && (
          <p className="text-sm font-medium text-fg-muted">
            Tema de referência: <span className="text-fg">{record.theme}</span>
          </p>
        )}

        {record.excerpt && (
          <blockquote className="rounded-r-md border-l-2 border-primary bg-surface-2/70 px-4 py-3 text-body text-fg">
            {record.excerpt}
          </blockquote>
        )}

        <h3 className="font-display text-body font-bold leading-relaxed text-fg max-w-[65ch]">
          {record.prompt}
        </h3>

        <ul className="space-y-2.5" aria-label="Alternativas da questão">
          {record.shuffledOptions.map((opt) => {
            const isCorrectOption = opt.letter === record.correctLetter;
            const isSelectedWrong =
              !record.isCorrect && opt.letter === record.selectedLetter;

            return (
              <li
                key={opt.optionId}
                className={cn(
                  'flex items-start gap-3 rounded-md border px-4 py-3 text-body transition-colors',
                  isCorrectOption && 'border-success bg-success-soft text-fg',
                  isSelectedWrong && 'border-error bg-error-soft text-fg',
                  !isCorrectOption &&
                    !isSelectedWrong &&
                    'border-border bg-bg/50 text-fg-muted'
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-sm font-bold tabular-nums',
                    isCorrectOption && 'border-success bg-success text-white',
                    isSelectedWrong && 'border-error bg-error text-white',
                    !isCorrectOption &&
                      !isSelectedWrong &&
                      'border-border bg-surface text-fg'
                  )}
                >
                  {opt.letter}
                </span>

                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-body leading-relaxed text-fg">{opt.text}</p>
                  {isCorrectOption && (
                    <p className="text-sm font-semibold text-success">
                      Alternativa correta
                    </p>
                  )}
                  {isSelectedWrong && (
                    <p className="text-sm font-semibold text-error">
                      Sua resposta nesta tentativa
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <Separator />

        {!record.isCorrect && (
          <div className="space-y-2 text-body">
            <p className="text-fg">
              <span className="font-semibold text-error">Sua resposta: </span>
              <span>
                {record.selectedLetter}: {selectedOpt?.text ?? ''}
              </span>
            </p>
            <p className="text-fg">
              <span className="font-semibold text-success">Alternativa correta: </span>
              <span>
                {record.correctLetter}: {correctOpt?.text ?? ''}
              </span>
            </p>
          </div>
        )}

        <div className="space-y-3">
          {!record.isCorrect && (
            <div className="rounded-md bg-error-soft/75 px-4 py-3.5">
              <div className="flex items-center gap-2 text-sm font-bold text-error">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Por que a alternativa selecionada está incorreta</span>
              </div>
              <p className="mt-1.5 text-body leading-relaxed text-fg max-w-[65ch]">
                {selectedOpt?.wrongExplanation ??
                  'Esta alternativa não atende aos critérios estruturais e argumentativos exigidos para uma introdução adequada.'}
              </p>
            </div>
          )}

          <div className="rounded-md bg-success-soft/75 px-4 py-3.5">
            <div className="flex items-center gap-2 text-sm font-bold text-success">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Explicação da resposta correta</span>
            </div>
            <p className="mt-1.5 text-body leading-relaxed text-fg max-w-[65ch]">
              {record.correctExplanation}
            </p>
          </div>

          <div className="rounded-md bg-surface-2 px-4 py-3.5">
            <div className="flex items-center gap-2 text-sm font-bold text-primary">
              <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Orientação didática para evitar o mesmo erro</span>
            </div>
            <p className="mt-1.5 text-body leading-relaxed text-fg max-w-[65ch]">
              {record.didacticTip}
            </p>
          </div>

          {record.practicalExample && (
            <div className="rounded-md bg-gold-soft/75 px-4 py-3.5">
              <div className="flex items-center gap-2 text-sm font-bold text-gold">
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Exemplo prático</span>
              </div>
              <p className="mt-1.5 text-body leading-relaxed text-fg max-w-[65ch]">
                {record.practicalExample}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function ResultsReview({
  attempt,
  onGenerateNewChallenge,
  onGenerateNewQuiz,
  onOpenDashboard,
  onBackHome,
}: ResultsReviewProps) {
  const [activeTab, setActiveTab] = useState<ReviewFilterTab>(
    attempt.wrongCount > 0 ? 'wrong' : 'all'
  );

  const missedTopics = useMemo(() => {
    const entries = Object.entries(attempt.topicBreakdown) as Array<
      [TopicId, { total: number; correct: number; wrong: number; accuracy: number } | undefined]
    >;
    return entries
      .filter((entry): entry is [TopicId, NonNullable<(typeof entry)[1]>] => Boolean(entry[1]) && entry[1]!.wrong > 0)
      .sort((a, b) => b[1].wrong - a[1].wrong || a[1].accuracy - b[1].accuracy);
  }, [attempt.topicBreakdown]);

  const missedTopicIds = useMemo(
    () => missedTopics.map(([topicId]) => topicId),
    [missedTopics]
  );

  const testedTopics = useMemo(() => {
    const entries = Object.entries(attempt.topicBreakdown) as Array<
      [TopicId, { total: number; correct: number; wrong: number; accuracy: number } | undefined]
    >;
    return entries
      .filter((entry): entry is [TopicId, NonNullable<(typeof entry)[1]>] => Boolean(entry[1]))
      .sort((a, b) => a[1].accuracy - b[1].accuracy || b[1].total - a[1].total);
  }, [attempt.topicBreakdown]);

  const indexedQuestions = useMemo(
    () => attempt.questions.map((record, index) => ({ record, questionNumber: index + 1 })),
    [attempt.questions]
  );

  const wrongQuestions = useMemo(
    () => indexedQuestions.filter((item) => !item.record.isCorrect),
    [indexedQuestions]
  );

  const correctQuestions = useMemo(
    () => indexedQuestions.filter((item) => item.record.isCorrect),
    [indexedQuestions]
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={onBackHome} className="px-2 text-fg-muted hover:text-fg">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Voltar ao início</span>
        </Button>

        <Button variant="outline" size="sm" onClick={onOpenDashboard}>
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span>Meu desempenho</span>
        </Button>
      </div>

      <section
        aria-labelledby="results-heading"
        className={cn(
          'rounded-lg border p-6 sm:p-8 transition-colors',
          attempt.isMastered
            ? 'border-gold/60 bg-gold-soft/45'
            : 'border-border bg-surface'
        )}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <h1
              id="results-heading"
              className="font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-fg sm:text-[2.125rem]"
            >
              {attempt.classification}
            </h1>
            <p className="text-body text-fg-muted">
              Tentativa #{attempt.attemptNumber} concluída em {formatDateTime(attempt.finishedAt)}
            </p>
          </div>

          {attempt.isMastered && (
            <div className="inline-flex items-center gap-2 self-start rounded-md bg-gold-soft px-3.5 py-2 text-sm font-bold text-gold">
              <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Conquista desbloqueada: 100%</span>
            </div>
          )}
        </div>

        <Separator className="my-6" />

        <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <p className="text-sm text-fg-muted">Acertos</p>
            <p className="mt-1 font-display text-heading font-extrabold text-success tabular-nums">
              {attempt.correctCount}
              <span className="text-body font-semibold text-fg-muted">/{attempt.totalQuestions}</span>
            </p>
          </div>

          <div>
            <p className="text-sm text-fg-muted">Erros</p>
            <p className="mt-1 font-display text-heading font-extrabold text-error tabular-nums">
              {attempt.wrongCount}
            </p>
          </div>

          <div>
            <p className="text-sm text-fg-muted">Aproveitamento</p>
            <p className="mt-1 font-display text-heading font-extrabold text-fg tabular-nums">
              {attempt.percentage}%
            </p>
          </div>

          <div>
            <p className="text-sm text-fg-muted">Nota</p>
            <p className="mt-1 font-display text-heading font-extrabold text-fg tabular-nums">
              {formatGrade(attempt.grade)}{' '}
              <span className="text-body font-medium text-fg-muted">de 10</span>
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <p className="text-sm text-fg-muted">Tempo utilizado</p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-heading font-extrabold text-fg tabular-nums">
              <Clock className="h-5 w-5 text-fg-muted" aria-hidden="true" />
              <span>{formatDuration(attempt.elapsedSeconds)}</span>
            </p>
          </div>
        </div>
      </section>

      {attempt.correctCount < 10 ? (
        <section
          aria-labelledby="missed-topics-heading"
          className="rounded-lg border border-primary/30 bg-surface p-6 sm:p-8"
        >
          <div className="space-y-2">
            <h2
              id="missed-topics-heading"
              className="font-display text-heading font-bold text-fg"
            >
              Assuntos com dificuldade nesta rodada
            </h2>
            <p className="text-body text-fg-muted max-w-[65ch]">
              Alcance 100% (10/10) em uma rodada para desbloquear a conquista de domínio do conteúdo. Gere um novo desafio direcionado para reforçar os tópicos abaixo.
            </p>
          </div>

          {missedTopics.length > 0 && (
            <ul className="mt-5 divide-y divide-border border-y border-border">
              {missedTopics.map(([topicId, stat]) => {
                const topic = TOPIC_MAP[topicId];
                return (
                  <li
                    key={topicId}
                    className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-body font-semibold text-fg">
                        {topic?.title ?? topicId}
                      </p>
                      {topic?.description && (
                        <p className="text-sm text-fg-muted max-w-[65ch]">
                          {topic.description}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-sm font-semibold text-error tabular-nums">
                      {stat.wrong} {stat.wrong === 1 ? 'erro' : 'erros'} em {stat.total}{' '}
                      {stat.total === 1 ? 'questão' : 'questões'}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              onClick={() => onGenerateNewChallenge(missedTopicIds)}
            >
              <Target className="h-4 w-4" aria-hidden="true" />
              <span>Gerar novo desafio</span>
            </Button>

            <Button variant="secondary" size="lg" onClick={onGenerateNewQuiz}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Gerar novo quiz</span>
            </Button>

            <Button variant="outline" size="lg" onClick={onOpenDashboard}>
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Meu desempenho</span>
            </Button>
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="mastery-next-heading"
          className="rounded-lg border border-gold/60 bg-surface p-6 sm:p-8"
        >
          <h2
            id="mastery-next-heading"
            className="font-display text-heading font-bold text-fg"
          >
            Domínio completo alcançado nesta rodada
          </h2>
          <p className="mt-2 text-body text-fg-muted max-w-[65ch]">
            Você acertou todas as 10 questões e consolidou os conceitos avaliados. Continue praticando com questões inéditas do banco ou acompanhe seu histórico geral.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={onGenerateNewQuiz}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Gerar novo quiz</span>
            </Button>
            <Button variant="outline" size="lg" onClick={onOpenDashboard}>
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Meu desempenho</span>
            </Button>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-heading font-bold">
              Desempenho por nível de dificuldade
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {DIFFICULTY_META.map(({ key, label }) => {
              const stat = attempt.difficultyBreakdown[key];
              const accuracy = stat?.accuracy ?? 0;
              const indicatorColor =
                accuracy >= 80
                  ? 'bg-success'
                  : accuracy >= 50
                    ? 'bg-primary'
                    : 'bg-error';

              return (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-body">
                    <span className="font-semibold text-fg">{label}</span>
                    <span className="text-sm font-semibold text-fg-muted tabular-nums">
                      {stat.correct}/{stat.total} acertos ({accuracy}%)
                    </span>
                  </div>
                  <Progress
                    value={accuracy}
                    indicatorClassName={indicatorColor}
                    aria-label={`${label}: ${accuracy}% de aproveitamento`}
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-heading font-bold">
              Desempenho por assunto
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {testedTopics.map(([topicId, stat]) => {
                const topic = TOPIC_MAP[topicId];
                const accuracyClass =
                  stat.accuracy === 100
                    ? 'text-success'
                    : stat.accuracy >= 50
                      ? 'text-gold'
                      : 'text-error';

                return (
                  <li
                    key={topicId}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-body font-medium text-fg">
                        {topic?.shortTitle ?? topicId}
                      </p>
                      <p className="text-sm text-fg-muted tabular-nums">
                        {stat.correct}/{stat.total}{' '}
                        {stat.total === 1 ? 'questão' : 'questões'}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 text-body font-bold tabular-nums',
                        accuracyClass
                      )}
                    >
                      {stat.accuracy}%
                    </span>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="detailed-review-heading" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="detailed-review-heading"
            className="font-display text-heading font-bold text-fg"
          >
            Revisão comentada das questões
          </h2>
          <p className="text-body text-fg-muted">
            Analise cada alternativa, entenda os distratores e revise as orientações didáticas para a próxima rodada.
          </p>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as ReviewFilterTab)}
        >
          <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
            <TabsTrigger value="wrong" className="tabular-nums">
              Erradas ({attempt.wrongCount})
            </TabsTrigger>
            <TabsTrigger value="all" className="tabular-nums">
              Todas ({attempt.totalQuestions})
            </TabsTrigger>
            <TabsTrigger value="correct" className="tabular-nums">
              Corretas ({attempt.correctCount})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="wrong" className="space-y-5">
            {wrongQuestions.length === 0 ? (
              <div className="rounded-lg border border-border bg-surface p-6 text-body text-fg-muted">
                Nenhum erro registrado nesta tentativa. Todas as questões foram respondidas corretamente.
              </div>
            ) : (
              wrongQuestions.map(({ record, questionNumber }) => (
                <QuestionReviewItem
                  key={record.questionId}
                  record={record}
                  questionNumber={questionNumber}
                  totalQuestions={attempt.totalQuestions}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-5">
            {indexedQuestions.map(({ record, questionNumber }) => (
              <QuestionReviewItem
                key={record.questionId}
                record={record}
                questionNumber={questionNumber}
                totalQuestions={attempt.totalQuestions}
              />
            ))}
          </TabsContent>

          <TabsContent value="correct" className="space-y-5">
            {correctQuestions.length === 0 ? (
              <div className="rounded-lg border border-border bg-surface p-6 text-body text-fg-muted">
                Nenhuma questão acertada nesta tentativa. Revise as explicações na aba de questões erradas para fortalecer sua base.
              </div>
            ) : (
              correctQuestions.map(({ record, questionNumber }) => (
                <QuestionReviewItem
                  key={record.questionId}
                  record={record}
                  questionNumber={questionNumber}
                  totalQuestions={attempt.totalQuestions}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
