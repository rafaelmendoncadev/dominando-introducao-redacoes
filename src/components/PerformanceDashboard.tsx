import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  History,
  Play,
  Target,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type {
  DashboardStats,
  Difficulty,
  DifficultyStat,
  EvolutionPoint,
  QuizAttempt,
  TopicId,
} from '@/types/quiz';

export interface PerformanceDashboardProps {
  stats: DashboardStats;
  attempts: QuizAttempt[];
  onStartQuiz: (prioritizeTopics?: TopicId[]) => void;
  onOpenHistory: () => void;
  onSelectAttempt: (attempt: QuizAttempt) => void;
}

const DIFFICULTY_FILLS: Record<Difficulty, string> = {
  facil: 'var(--success)',
  intermediario: 'var(--primary)',
  dificil: 'var(--accent)',
};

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

interface EvolutionTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: EvolutionPoint }>;
}

function EvolutionTooltip({ active, payload }: EvolutionTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const point = payload[0].payload;

  return (
    <div className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-fg shadow-md">
      <p className="font-display font-bold text-fg">
        Tentativa #{point.attemptNumber}
      </p>
      <div className="mt-1.5 space-y-1 tabular-nums">
        <p className="text-fg-muted">
          Pontuação: <span className="font-semibold text-fg">{point.correctCount}/10</span>
        </p>
        <p className="text-fg-muted">
          Aproveitamento: <span className="font-semibold text-primary">{point.percentage}%</span>
        </p>
        <p className="text-fg-muted">
          Nota: <span className="font-semibold text-fg">{formatGrade(point.grade)} / 10</span>
        </p>
        <p className="text-fg-muted">
          Classificação: <span className="font-semibold text-fg">{point.classification}</span>
        </p>
      </div>
    </div>
  );
}

interface DifficultyTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: DifficultyStat }>;
}

function DifficultyTooltip({ active, payload }: DifficultyTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const stat = payload[0].payload;

  return (
    <div className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-fg shadow-md">
      <p className="font-display font-bold text-fg">{stat.label}</p>
      <div className="mt-1.5 space-y-1 tabular-nums">
        <p className="text-fg-muted">
          Aproveitamento: <span className="font-semibold text-fg">{stat.accuracy}%</span>
        </p>
        <p className="text-fg-muted">
          Acertos:{' '}
          <span className="font-semibold text-success">
            {stat.correct}/{stat.total}
          </span>
        </p>
        <p className="text-fg-muted">
          Erros: <span className="font-semibold text-error">{stat.wrong}</span>
        </p>
      </div>
    </div>
  );
}

export function PerformanceDashboard({
  stats,
  attempts,
  onStartQuiz,
  onOpenHistory,
  onSelectAttempt,
}: PerformanceDashboardProps) {
  const recentAttempts = useMemo(
    () => [...attempts].sort((a, b) => b.attemptNumber - a.attemptNumber).slice(0, 5),
    [attempts]
  );

  if (attempts.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <section
          aria-labelledby="dashboard-empty-heading"
          className="rounded-lg border border-border bg-surface p-6 sm:p-10"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface-2 text-primary">
            <BarChart3 className="h-6 w-6" aria-hidden="true" />
          </div>

          <h1
            id="dashboard-empty-heading"
            className="mt-5 font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-fg sm:text-[2.125rem]"
          >
            Meu desempenho
          </h1>

          <p className="mt-3 text-body text-fg-muted max-w-[65ch]">
            Você ainda não concluiu nenhum desafio. Complete sua primeira rodada de 10 questões para acompanhar sua evolução de notas, taxa de acerto por dificuldade e diagnóstico por assunto da introdução.
          </p>

          <div className="mt-6">
            <Button size="lg" onClick={() => onStartQuiz()}>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Iniciar desafio</span>
            </Button>
          </div>
        </section>
      </div>
    );
  }

  const reviewTopicIds = stats.reviewTopics.map((t) => t.topicId);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-fg sm:text-[2.125rem]">
            Meu desempenho
          </h1>
          <p className="text-body text-fg-muted">
            Evolução acumulada nas avaliações sobre introdução de redações dissertativo-argumentativas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={onOpenHistory}>
            <History className="h-4 w-4" aria-hidden="true" />
            <span>Histórico de tentativas</span>
          </Button>
        </div>
      </div>

      <section aria-label="Indicadores gerais de desempenho">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <p className="text-sm text-fg-muted">Quizzes realizados</p>
            <p className="mt-1.5 font-display text-heading font-extrabold text-fg tabular-nums">
              {stats.totalQuizzes}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <p className="text-sm text-fg-muted">Questões respondidas</p>
            <p className="mt-1.5 font-display text-heading font-extrabold text-fg tabular-nums">
              {stats.totalAnswered}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <p className="text-sm text-fg-muted">Total de acertos</p>
            <p className="mt-1.5 font-display text-heading font-extrabold text-success tabular-nums">
              {stats.totalCorrect}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <p className="text-sm text-fg-muted">Total de erros</p>
            <p className="mt-1.5 font-display text-heading font-extrabold text-error tabular-nums">
              {stats.totalWrong}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <p className="text-sm text-fg-muted">Média geral</p>
            <p className="mt-1.5 font-display text-heading font-extrabold text-fg tabular-nums">
              {stats.averagePercentage}%
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <p className="text-sm text-fg-muted">Melhor pontuação</p>
            <p className="mt-1.5 font-display text-heading font-extrabold text-fg tabular-nums">
              {stats.bestScore}
              <span className="text-body font-semibold text-fg-muted">/10</span>
            </p>
          </div>

          <div className="col-span-2 rounded-lg border border-gold/50 bg-gold-soft/45 p-4 sm:col-span-1 lg:col-span-2 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-fg-muted">Quizzes com 100%</p>
              <Award className="h-4 w-4 text-gold" aria-hidden="true" />
            </div>
            <p className="mt-1.5 font-display text-heading font-extrabold text-gold tabular-nums">
              {stats.masteryCount}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="charts-heading" className="space-y-4">
        <h2
          id="charts-heading"
          className="font-display text-heading font-bold text-fg"
        >
          Gráficos de evolução
        </h2>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display text-body font-bold text-fg">
                <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Evolução do aproveitamento por tentativa</span>
              </CardTitle>
              <CardDescription>
                Percentual de acertos em cada rodada comparado à meta de domínio (100%).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart
                    data={stats.evolutionSeries}
                    margin={{ top: 14, right: 16, left: -12, bottom: 4 }}
                  >
                    <defs>
                      <linearGradient id="evolutionFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke="var(--border)"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: 'var(--fg-muted)', fontSize: 13 }}
                      axisLine={{ stroke: 'var(--border)' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                      tickFormatter={(val: number) => `${val}%`}
                      tick={{ fill: 'var(--fg-muted)', fontSize: 13 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <RechartsTooltip content={<EvolutionTooltip />} />
                    <ReferenceLine
                      y={100}
                      stroke="var(--gold)"
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                      label={{
                        value: 'Meta 100%',
                        position: 'insideTopRight',
                        fill: 'var(--gold)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="percentage"
                      stroke="var(--primary)"
                      strokeWidth={2.5}
                      fill="url(#evolutionFill)"
                      dot={{
                        r: 4,
                        fill: 'var(--primary)',
                        stroke: 'var(--surface)',
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 6,
                        fill: 'var(--primary)',
                        stroke: 'var(--surface)',
                        strokeWidth: 2,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display text-body font-bold text-fg">
                <BarChart3 className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Aproveitamento por nível de dificuldade</span>
              </CardTitle>
              <CardDescription>
                Taxa de acertos acumulada em questões fáceis, intermediárias e difíceis.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={stats.difficultyStats}
                    margin={{ top: 14, right: 16, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="var(--border)"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: 'var(--fg-muted)', fontSize: 13 }}
                      axisLine={{ stroke: 'var(--border)' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                      tickFormatter={(val: number) => `${val}%`}
                      tick={{ fill: 'var(--fg-muted)', fontSize: 13 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <RechartsTooltip
                      cursor={{ fill: 'var(--surface-2)', opacity: 0.5 }}
                      content={<DifficultyTooltip />}
                    />
                    <Bar dataKey="accuracy" radius={[6, 6, 0, 0]} maxBarSize={64}>
                      {stats.difficultyStats.map((entry) => (
                        <Cell
                          key={entry.difficulty}
                          fill={DIFFICULTY_FILLS[entry.difficulty]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display text-heading font-bold text-fg">
              <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
              <span>Assuntos dominados</span>
            </CardTitle>
            <CardDescription>
              Tópicos avaliados em que você alcançou 80% ou mais de aproveitamento.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats.masteredTopics.length === 0 ? (
              <p className="text-body text-fg-muted">
                Nenhum assunto atingiu 80% de aproveitamento ainda. Continue praticando para consolidar seus acertos.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {stats.masteredTopics.map((topic) => (
                  <li key={topic.topicId} className="space-y-2 py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-body font-semibold text-fg">{topic.title}</p>
                        <p className="text-sm text-fg-muted">{topic.category}</p>
                      </div>
                      <span className="shrink-0 text-body font-bold text-success tabular-nums">
                        {topic.accuracy}%
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Progress
                        value={topic.accuracy}
                        indicatorClassName="bg-success"
                        aria-label={`${topic.shortTitle}: ${topic.accuracy}%`}
                      />
                      <span className="shrink-0 text-sm text-fg-muted tabular-nums">
                        {topic.correct}/{topic.total}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display text-heading font-bold text-fg">
              <Target className="h-5 w-5 text-error" aria-hidden="true" />
              <span>Assuntos que precisam de revisão</span>
            </CardTitle>
            <CardDescription>
              Tópicos com aproveitamento abaixo de 80% recomendados para o próximo treino.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {stats.reviewTopics.length === 0 ? (
              <div className="space-y-4">
                <p className="text-body text-fg-muted">
                  Todos os assuntos já praticados alcançaram 80% ou mais de aproveitamento. Excelente consistência!
                </p>
                <Button onClick={() => onStartQuiz()}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Iniciar novo quiz</span>
                </Button>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-border">
                  {stats.reviewTopics.map((topic) => {
                    const isCritical = topic.accuracy < 50;
                    return (
                      <li
                        key={topic.topicId}
                        className="space-y-2 py-3.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-body font-semibold text-fg">{topic.title}</p>
                            <p className="text-sm text-fg-muted">{topic.category}</p>
                          </div>
                          <span
                            className={cn(
                              'shrink-0 text-body font-bold tabular-nums',
                              isCritical ? 'text-error' : 'text-gold'
                            )}
                          >
                            {topic.accuracy}%
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Progress
                            value={topic.accuracy}
                            indicatorClassName={isCritical ? 'bg-error' : 'bg-gold'}
                            aria-label={`${topic.shortTitle}: ${topic.accuracy}%`}
                          />
                          <span className="shrink-0 text-sm text-fg-muted tabular-nums">
                            {topic.correct}/{topic.total}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <Button
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => onStartQuiz(reviewTopicIds)}
                >
                  <Target className="h-4 w-4" aria-hidden="true" />
                  <span>Praticar assuntos para revisão</span>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="recent-attempts-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="recent-attempts-heading"
            className="font-display text-heading font-bold text-fg"
          >
            Tentativas recentes
          </h2>

          <Button variant="outline" onClick={onOpenHistory}>
            <History className="h-4 w-4" aria-hidden="true" />
            <span>Histórico de tentativas</span>
          </Button>
        </div>

        <div className="rounded-lg border border-border bg-surface divide-y divide-border">
          {recentAttempts.map((attempt) => (
            <div
              key={attempt.id}
              className={cn(
                'flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6',
                attempt.isMastered && 'bg-gold-soft/35'
              )}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-display text-body font-bold text-fg tabular-nums">
                    Tentativa #{attempt.attemptNumber}
                  </span>
                  <span className="text-sm text-fg-muted">
                    {formatDateTime(attempt.finishedAt)}
                  </span>
                  {attempt.isMastered && (
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-gold">
                      <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>100% (Conteúdo dominado)</span>
                    </span>
                  )}
                </div>
                <p className="text-sm text-fg-muted tabular-nums">
                  {attempt.correctCount}/10 acertos · {attempt.percentage}% · Nota{' '}
                  {formatGrade(attempt.grade)} / 10 · {attempt.classification}
                </p>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => onSelectAttempt(attempt)}
                className="self-start sm:self-center shrink-0"
              >
                <span>Revisar correção</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
