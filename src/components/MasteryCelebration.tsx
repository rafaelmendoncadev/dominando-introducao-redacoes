import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, BarChart3, CheckCircle2, Clock, FileCheck2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDuration } from '@/lib/utils';
import type { DashboardStats, QuizAttempt } from '@/types/quiz';

export interface MasteryCelebrationProps {
  attempt: QuizAttempt;
  attemptsCount: number;
  dashboardStats: DashboardStats;
  onContinuePracticing: () => void;
  onReviewAnswers: () => void;
  onOpenDashboard: () => void;
}

export function MasteryCelebration({
  attempt,
  attemptsCount,
  dashboardStats,
  onContinuePracticing,
  onReviewAnswers,
  onOpenDashboard,
}: MasteryCelebrationProps) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const colors = ['#2B4EFF', '#6C3CE9', '#D99100', '#FFC43D'];
    const end = Date.now() + 1800;
    let frameId = 0;

    confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.55 },
      colors,
    });

    const burst = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 50,
        origin: { x: 0.1, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 50,
        origin: { x: 0.9, y: 0.65 },
        colors,
      });
      if (Date.now() < end) {
        frameId = window.requestAnimationFrame(burst);
      }
    };

    frameId = window.requestAnimationFrame(burst);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      confetti.reset();
    };
  }, [attempt.id]);

  return (
    <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px]"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 0%, color-mix(in srgb, var(--gold) 20%, transparent), transparent 72%), radial-gradient(ellipse 55% 45% at 25% 15%, color-mix(in srgb, var(--primary) 12%, transparent), transparent 70%)',
        }}
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-lg border border-gold/40 bg-surface p-6 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-6 flex h-32 w-32 items-center justify-center rounded-full bg-gold-soft">
            <svg
              viewBox="0 0 128 128"
              fill="none"
              className="h-24 w-24"
              role="img"
              aria-label="Troféu e medalha dourada de conquista"
            >
              <defs>
                <linearGradient id="trophyGold" x1="28" y1="20" x2="100" y2="104" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFD86B" />
                  <stop offset="55%" stopColor="#D99100" />
                  <stop offset="100%" stopColor="#B87300" />
                </linearGradient>
                <linearGradient id="ribbonBlue" x1="40" y1="86" x2="88" y2="116" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2B4EFF" />
                  <stop offset="100%" stopColor="#6C3CE9" />
                </linearGradient>
              </defs>

              <circle cx="64" cy="64" r="56" stroke="#D99100" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="4 5" />

              <path
                d="M39 34H25C25 50 31 61 42 64"
                stroke="url(#trophyGold)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M89 34H103C103 50 97 61 86 64"
                stroke="url(#trophyGold)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                d="M39 26H89V52C89 67.464 77.8071 80 64 80C50.1929 80 39 67.464 39 52V26Z"
                fill="url(#trophyGold)"
              />
              <path
                d="M47 32H81V51C81 62 73.3888 71 64 71C54.6112 71 47 62 47 51V32Z"
                fill="#FFF7DF"
                fillOpacity="0.28"
              />

              <path
                d="M64 38L67.4 44.9L75 46L69.5 51.3L70.8 58.9L64 55.3L57.2 58.9L58.5 51.3L53 46L60.6 44.9L64 38Z"
                fill="#FFFFFF"
              />

              <rect x="59" y="79" width="10" height="14" rx="2" fill="url(#trophyGold)" />
              <path d="M44 96C44 93.7909 45.7909 92 48 92H80C82.2091 92 84 93.7909 84 96V104H44V96Z" fill="url(#ribbonBlue)" />
              <rect x="39" y="104" width="50" height="7" rx="3.5" fill="url(#trophyGold)" />

              <circle cx="24" cy="24" r="3" fill="#D99100" />
              <circle cx="104" cy="24" r="2.5" fill="#6C3CE9" />
              <circle cx="106" cy="84" r="3" fill="#2B4EFF" />
            </svg>
          </div>

          <h1 className="mx-auto max-w-3xl font-display text-[clamp(1.75rem,3.6vw,2.75rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-fg">
            PARABÉNS! VOCÊ DOMINOU A INTRODUÇÃO DE REDAÇÕES!
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-body text-fg-muted">
            Você acertou 10 de 10 questões e alcançou 100% de aproveitamento neste desafio.
          </p>

          <div className="mt-8 grid grid-cols-1 divide-y divide-border rounded-lg border border-border bg-bg/60 text-left sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-5">
            <div className="p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-fg-muted">
                <CheckCircle2 className="h-4 w-4 text-gold" />
                <span>Medalha de conquista</span>
              </div>
              <p className="mt-1.5 font-display text-body font-bold text-gold tabular-nums">
                100% · Conteúdo dominado
              </p>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-fg-muted">
                <RotateCcw className="h-4 w-4 text-primary" />
                <span>Tentativas</span>
              </div>
              <p className="mt-1.5 font-display text-heading font-bold text-fg tabular-nums">
                {attemptsCount}
              </p>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-fg-muted">
                <FileCheck2 className="h-4 w-4 text-success" />
                <span>Melhor pontuação</span>
              </div>
              <p className="mt-1.5 font-display text-heading font-bold text-fg tabular-nums">
                {dashboardStats.bestScore}/10 · 100%
              </p>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-fg-muted">
                <Clock className="h-4 w-4 text-accent" />
                <span>Tempo de conclusão</span>
              </div>
              <p className="mt-1.5 font-display text-heading font-bold text-fg tabular-nums">
                {formatDuration(attempt.elapsedSeconds)}
              </p>
            </div>

            <div className="p-4 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 text-sm font-medium text-fg-muted">
                <BarChart3 className="h-4 w-4 text-primary" />
                <span>Questões respondidas</span>
              </div>
              <p className="mt-1.5 font-display text-heading font-bold text-fg tabular-nums">
                {dashboardStats.totalAnswered}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button type="button" size="lg" onClick={onContinuePracticing} className="w-full sm:w-auto">
              Continuar praticando
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onReviewAnswers}
              className="w-full sm:w-auto"
            >
              Revisar minhas respostas
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={onOpenDashboard}
              className="w-full sm:w-auto"
            >
              Meu desempenho
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
