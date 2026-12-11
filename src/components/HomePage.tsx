import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  History,
  Play,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TOPICS } from '@/data/topics';
import { cn } from '@/lib/utils';
import type {
  ActiveQuizSession,
  ClassificationLevel,
  DashboardStats,
  TopicCategory,
  TopicId,
  TopicStat,
} from '@/types/quiz';

export interface HomePageProps {
  activeSession: ActiveQuizSession | null;
  dashboardStats: DashboardStats;
  weakTopicIds: TopicId[];
  onStartQuiz: (prioritizeTopics?: TopicId[]) => void;
  onResumeQuiz: () => void;
  onOpenDashboard: () => void;
  onOpenHistory: () => void;
}

interface MasteryTier {
  id: string;
  rangeLabel: string;
  minScore: number;
  maxScore: number;
  title: ClassificationLevel;
  summary: string;
}

const MASTERY_TIERS: readonly MasteryTier[] = [
  {
    id: 'inicial',
    rangeLabel: '0 a 3 acertos',
    minScore: 0,
    maxScore: 3,
    title: 'Conhecimento inicial',
    summary:
      'Momento de reconhecer a estrutura básica do primeiro parágrafo: contextualização, apresentação do tema e tese.',
  },
  {
    id: 'aprendizagem',
    rangeLabel: '4 a 5 acertos',
    minScore: 4,
    maxScore: 5,
    title: 'Em aprendizagem',
    summary:
      'Você já identifica elementos centrais da introdução, mas precisa ganhar precisão no recorte temático e nos conectivos.',
  },
  {
    id: 'intermediario',
    rangeLabel: '6 a 7 acertos',
    minScore: 6,
    maxScore: 7,
    title: 'Conhecimento intermediário',
    summary:
      'Boa leitura estratégica e uso consistente de repertório; o foco agora é evitar teses vagas e falhas sutis de coesão.',
  },
  {
    id: 'proximo',
    rangeLabel: '8 a 9 acertos',
    minScore: 8,
    maxScore: 9,
    title: 'Próximo do domínio',
    summary:
      'Desempenho sólido mesmo nas questões difíceis de reestruturação e diagnóstico crítico. Falta apenas o último ajuste.',
  },
  {
    id: 'dominado',
    rangeLabel: '10 acertos (100%)',
    minScore: 10,
    maxScore: 10,
    title: 'Conteúdo dominado',
    summary:
      'Domínio completo da construção de introduções dissertativo-argumentativas, desbloqueando a conquista máxima da plataforma.',
  },
];

const CHALLENGE_HIGHLIGHTS: ReadonlyArray<{ title: string; description: string }> = [
  {
    title: '2º ano do Ensino Médio',
    description:
      'Questões calibradas para consolidar projeto de texto, repertório sociocultural e norma-padrão na etapa do Ensino Médio.',
  },
  {
    title: '10 questões por desafio',
    description:
      'Cada rodada combina 3 questões fáceis, 4 intermediárias e 3 difíceis para medir evolução real sem saltos bruscos.',
  },
  {
    title: 'Novas questões a cada rodada',
    description:
      'O gerador evita repetir questões da rodada anterior e prioriza conteúdos ainda não vistos ou com menor índice de acertos.',
  },
  {
    title: 'Correção comentada',
    description:
      'Ao finalizar, cada questão errada mostra por que a escolha falhou, a explicação da correta, dica didática e exemplo prático.',
  },
  {
    title: 'Meta de 100% de aproveitamento',
    description:
      'Acertar todas as 10 questões de um desafio comprova o domínio completo do conteúdo e registra sua medalha de conquista.',
  },
];

const CATEGORY_ORDER: readonly TopicCategory[] = [
  'Fundamentos e Estrutura',
  'Tese e Argumentação',
  'Repertório e Estratégias',
  'Coesão e Estilo',
  'Diagnóstico e Reescrita',
];

function getTierForScore(score: number): MasteryTier {
  return (
    MASTERY_TIERS.find((tier) => score >= tier.minScore && score <= tier.maxScore) ??
    MASTERY_TIERS[0]
  );
}

export function HomePage({
  activeSession,
  dashboardStats,
  weakTopicIds,
  onStartQuiz,
  onResumeQuiz,
  onOpenDashboard,
  onOpenHistory,
}: HomePageProps) {
  const hasAttempts = dashboardStats.totalQuizzes > 0;
  const currentBestTier = useMemo(
    () => (hasAttempts ? getTierForScore(dashboardStats.bestScore) : null),
    [hasAttempts, dashboardStats.bestScore]
  );

  const [selectedTierId, setSelectedTierId] = useState<string>(
    currentBestTier?.id ?? 'dominado'
  );

  const activeTier =
    MASTERY_TIERS.find((tier) => tier.id === selectedTierId) ??
    currentBestTier ??
    MASTERY_TIERS[4];

  const activeAnsweredCount = activeSession
    ? Object.keys(activeSession.answers).length
    : 0;

  const topicStatsMap = useMemo(() => {
    const map = new Map<TopicId, TopicStat>();
    for (const stat of dashboardStats.topicStats) {
      map.set(stat.topicId, stat);
    }
    return map;
  }, [dashboardStats.topicStats]);

  const unpracticedTopicIds = useMemo(
    () =>
      dashboardStats.topicStats
        .filter((stat) => stat.total === 0)
        .map((stat) => stat.topicId),
    [dashboardStats.topicStats]
  );

  const handlePrimaryChallenge = () => {
    if (activeSession) {
      onResumeQuiz();
      return;
    }
    onStartQuiz();
  };

  const handleContinueStudying = () => {
    if (activeSession) {
      onResumeQuiz();
      return;
    }
    if (weakTopicIds.length > 0) {
      onStartQuiz(weakTopicIds);
      return;
    }
    if (unpracticedTopicIds.length > 0) {
      onStartQuiz(unpracticedTopicIds);
      return;
    }
    onStartQuiz();
  };

  const groupedCategories = useMemo(() => {
    return CATEGORY_ORDER.map((category) => {
      const items = TOPICS.filter((topic) => topic.category === category);
      const practicedCount = items.filter(
        (topic) => (topicStatsMap.get(topic.id)?.total ?? 0) > 0
      ).length;
      return {
        category,
        items,
        practicedCount,
      };
    });
  }, [topicStatsMap]);

  return (
    <div className="pb-20">
      <section className="relative overflow-hidden pb-20 pt-32 sm:pb-24 sm:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(ellipse 75% 60% at 50% 0%, color-mix(in srgb, var(--primary) 16%, transparent), transparent 72%), radial-gradient(ellipse 55% 45% at 85% 20%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 68%)',
          }}
        />

        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <h1 className="mx-auto max-w-4xl font-display text-[clamp(2.25rem,5.4vw,4.35rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-fg">
            Dominando a Introdução de Redações
          </h1>

          <p className="mx-auto mt-6 max-w-[58ch] text-body text-fg-muted">
            Aprenda, pratique e domine a construção de introduções para redações
            dissertativo-argumentativas.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-5">
            <Button
              type="button"
              size="lg"
              onClick={handlePrimaryChallenge}
              className="h-12 px-8 text-body font-semibold shadow-sm"
            >
              Iniciar desafio
              <ArrowRight className="h-4 w-4" />
            </Button>

            <div
              className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-sm"
              aria-label="Atalhos de estudo"
            >
              <button
                type="button"
                onClick={handleContinueStudying}
                className="inline-flex items-center gap-1.5 font-medium text-fg transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Play className="h-4 w-4 text-primary" />
                <span>
                  {activeSession
                    ? `Continuar estudando (${activeAnsweredCount}/10)`
                    : 'Continuar estudando'}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-1.5 font-medium text-fg-muted transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Meu desempenho</span>
              </button>

              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-1.5 font-medium text-fg-muted transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <History className="h-4 w-4" />
                <span>Histórico de tentativas</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <h2 className="font-display text-heading font-bold tracking-[-0.02em] text-fg">
              Como funciona o desafio
            </h2>
            <p className="mt-2 max-w-[60ch] text-body text-fg-muted">
              Um ciclo progressivo de prática e revisão comentada até alcançar segurança total
              na abertura de textos dissertativo-argumentativos.
            </p>

            <ul className="mt-6 divide-y divide-border border-y border-border">
              {CHALLENGE_HIGHLIGHTS.map((item) => (
                <li key={item.title} className="py-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <h3 className="font-display text-body font-bold text-fg">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-body text-fg-muted">{item.description}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-border bg-surface p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-heading font-bold tracking-[-0.02em] text-fg">
                Escala de Domínio
              </h2>
              {currentBestTier && (
                <span className="text-sm font-semibold text-primary tabular-nums">
                  Melhor: {dashboardStats.bestScore}/10
                </span>
              )}
            </div>

            <p className="mt-2 text-body text-fg-muted">
              Selecione uma faixa para consultar os critérios de evolução até os 100% de
              aproveitamento.
            </p>

            <div className="mt-5 divide-y divide-border border-y border-border" role="listbox" aria-label="Níveis da escala de domínio">
              {MASTERY_TIERS.map((tier) => {
                const isSelected = activeTier.id === tier.id;
                const isBestTier = currentBestTier?.id === tier.id;
                const isMasteryTier = tier.minScore === 10;

                return (
                  <button
                    key={tier.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setSelectedTierId(tier.id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 px-3 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                      isSelected ? 'bg-surface-2' : 'hover:bg-surface-2/60'
                    )}
                  >
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'font-display text-body font-bold',
                          isMasteryTier ? 'text-gold' : 'text-fg'
                        )}
                      >
                        {tier.title}
                      </p>
                      <p className="text-sm text-fg-muted tabular-nums">
                        {tier.rangeLabel}
                      </p>
                    </div>

                    {isBestTier && (
                      <span className="shrink-0 text-sm font-semibold text-primary">
                        Seu nível atual
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <p className="text-sm font-semibold text-fg">
                {activeTier.title} · <span className="tabular-nums">{activeTier.rangeLabel}</span>
              </p>
              <p className="mt-1.5 text-body text-fg-muted">{activeTier.summary}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
        <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-heading font-bold tracking-[-0.02em] text-fg">
              Mapa dos 21 conteúdos
            </h2>
            <p className="mt-2 max-w-[62ch] text-body text-fg-muted">
              Clique em qualquer assunto ou categoria para gerar um desafio focado naquele
              ponto da introdução.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-fg-muted tabular-nums">
            <Compass className="h-4 w-4 text-primary" />
            <span>
              {dashboardStats.topicStats.filter((t) => t.total > 0).length} de 21 conteúdos
              praticados
            </span>
          </div>
        </div>

        <div className="mt-8 space-y-10">
          {groupedCategories.map(({ category, items, practicedCount }) => {
            const categoryTopicIds = items.map((item) => item.id);
            return (
              <div
                key={category}
                className="rounded-lg border border-border bg-surface p-5 sm:p-6"
              >
                <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-heading font-bold text-fg">
                      {category}
                    </h3>
                    <p className="mt-1 text-sm text-fg-muted tabular-nums">
                      {practicedCount} de {items.length} conteúdos praticados
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartQuiz(categoryTopicIds)}
                    className="inline-flex items-center gap-1.5 self-start rounded-md px-3 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:self-auto"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Praticar categoria</span>
                  </button>
                </div>

                <div className="divide-y divide-border border-t border-border">
                  {items.map((topic) => {
                    const stat = topicStatsMap.get(topic.id);
                    const hasData = (stat?.total ?? 0) > 0;
                    const accuracy = stat?.accuracy ?? 0;

                    let accuracyColor = 'text-fg-muted';
                    if (hasData) {
                      if (accuracy >= 80) accuracyColor = 'text-success';
                      else if (accuracy >= 60) accuracyColor = 'text-primary';
                      else accuracyColor = 'text-error';
                    }

                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => onStartQuiz([topic.id])}
                        className="group flex w-full flex-col gap-2 py-4 text-left transition-colors hover:bg-surface-2/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <BookOpen className="h-4 w-4 shrink-0 text-primary" />
                            <span className="font-display text-body font-bold text-fg transition-colors group-hover:text-primary">
                              {topic.title}
                            </span>
                          </div>
                          <p className="mt-1 pl-6 text-sm text-fg-muted">
                            {topic.description}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-4 pl-6 sm:justify-end sm:pl-0">
                          <span className={cn('text-sm font-semibold tabular-nums', accuracyColor)}>
                            {hasData && stat
                              ? `${stat.accuracy}% (${stat.correct}/${stat.total})`
                              : 'Não praticado'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary opacity-90 transition-transform duration-150 group-hover:translate-x-0.5">
                            <span>Praticar</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
