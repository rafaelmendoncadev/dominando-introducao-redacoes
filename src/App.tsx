import { useCallback, useEffect, useMemo, useState } from 'react';
import { AttemptHistory } from '@/components/AttemptHistory';
import { Header, type AppView } from '@/components/Header';
import { HomePage } from '@/components/HomePage';
import { MasteryCelebration } from '@/components/MasteryCelebration';
import { PerformanceDashboard } from '@/components/PerformanceDashboard';
import { QuizRunner } from '@/components/QuizRunner';
import { ResultsReview } from '@/components/ResultsReview';
import { useQuizStore } from '@/hooks/useQuizStore';
import type { QuizAttempt, TopicId } from '@/types/quiz';

const VIEW_TO_HASH: Record<AppView, string> = {
  home: '#inicio',
  quiz: '#desafio',
  results: '#resultado',
  achievement: '#conquista',
  dashboard: '#desempenho',
  history: '#historico',
};

const HASH_TO_VIEW: Record<string, AppView> = {
  '#inicio': 'home',
  '#desafio': 'quiz',
  '#resultado': 'results',
  '#conquista': 'achievement',
  '#desempenho': 'dashboard',
  '#historico': 'history',
};

function readViewFromHash(): AppView {
  if (typeof window === 'undefined') return 'home';
  return HASH_TO_VIEW[window.location.hash] ?? 'home';
}

export default function App() {
  const {
    theme,
    attempts,
    latestAttempt,
    activeSession,
    dashboardStats,
    weakTopicIds,
    toggleTheme,
    startNewQuiz,
    selectAnswer,
    setCurrentIndex,
    tickElapsed,
    finalizeQuiz,
    resetProgress,
  } = useQuizStore();

  const [view, setView] = useState<AppView>(() => readViewFromHash());
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(null);

  const activeAttempt: QuizAttempt | null = useMemo(() => {
    if (selectedAttemptId) {
      const matched = attempts.find((item) => item.id === selectedAttemptId);
      if (matched) return matched;
    }
    return latestAttempt;
  }, [attempts, latestAttempt, selectedAttemptId]);

  const resolvedView: AppView = useMemo(() => {
    if (view === 'quiz' && !activeSession) return 'home';
    if (view === 'results' && !activeAttempt) return 'home';
    if (view === 'achievement' && (!activeAttempt || !activeAttempt.isMastered)) {
      return activeAttempt ? 'results' : 'home';
    }
    return view;
  }, [activeAttempt, activeSession, view]);

  const navigateTo = useCallback((nextView: AppView) => {
    setView(nextView);
    if (typeof window !== 'undefined') {
      const targetHash = VIEW_TO_HASH[nextView];
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleHashChange = () => {
      setView(readViewFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const expectedHash = VIEW_TO_HASH[resolvedView];
    if (window.location.hash && window.location.hash !== expectedHash) {
      window.history.replaceState(null, '', expectedHash);
    }
  }, [resolvedView]);

  const handleStartQuiz = useCallback(
    (prioritizeTopics?: TopicId[]) => {
      startNewQuiz(
        prioritizeTopics && prioritizeTopics.length > 0
          ? { prioritizeTopics }
          : { prioritizeWeakTopics: true }
      );
      navigateTo('quiz');
    },
    [navigateTo, startNewQuiz]
  );

  const handleResumeQuiz = useCallback(() => {
    if (activeSession) {
      navigateTo('quiz');
      return;
    }
    handleStartQuiz();
  }, [activeSession, handleStartQuiz, navigateTo]);

  const handleHeaderNavigate = useCallback(
    (targetView: AppView) => {
      if (targetView === 'quiz') {
        if (activeSession) {
          navigateTo('quiz');
        } else {
          handleStartQuiz();
        }
        return;
      }
      navigateTo(targetView);
    },
    [activeSession, handleStartQuiz, navigateTo]
  );

  const handleFinalizeQuiz = useCallback(() => {
    const attempt = finalizeQuiz();
    if (!attempt) return;
    setSelectedAttemptId(attempt.id);
    if (attempt.isMastered) {
      navigateTo('achievement');
    } else {
      navigateTo('results');
    }
  }, [finalizeQuiz, navigateTo]);

  const handleSelectAttempt = useCallback(
    (attempt: QuizAttempt) => {
      setSelectedAttemptId(attempt.id);
      navigateTo('results');
    },
    [navigateTo]
  );

  const handleResetProgress = useCallback(() => {
    resetProgress();
    setSelectedAttemptId(null);
    navigateTo('home');
  }, [navigateTo, resetProgress]);

  const needsHeaderOffset =
    resolvedView === 'results' ||
    resolvedView === 'dashboard' ||
    resolvedView === 'history';

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <Header
        currentView={resolvedView}
        theme={theme}
        hasActiveQuiz={Boolean(activeSession)}
        onNavigate={handleHeaderNavigate}
        onToggleTheme={toggleTheme}
      />

      <main className={needsHeaderOffset ? 'flex-1 pt-16' : 'flex-1'}>
        {resolvedView === 'home' && (
          <HomePage
            activeSession={activeSession}
            dashboardStats={dashboardStats}
            weakTopicIds={weakTopicIds}
            onStartQuiz={handleStartQuiz}
            onResumeQuiz={handleResumeQuiz}
            onOpenDashboard={() => navigateTo('dashboard')}
            onOpenHistory={() => navigateTo('history')}
          />
        )}

        {resolvedView === 'quiz' && activeSession && (
          <QuizRunner
            session={activeSession}
            onSelectAnswer={selectAnswer}
            onChangeIndex={setCurrentIndex}
            onTickElapsed={tickElapsed}
            onFinalizeQuiz={handleFinalizeQuiz}
            onGenerateNewQuiz={() => handleStartQuiz()}
          />
        )}

        {resolvedView === 'achievement' && activeAttempt && activeAttempt.isMastered && (
          <MasteryCelebration
            attempt={activeAttempt}
            attemptsCount={attempts.length}
            dashboardStats={dashboardStats}
            onContinuePracticing={() => handleStartQuiz()}
            onReviewAnswers={() => navigateTo('results')}
            onOpenDashboard={() => navigateTo('dashboard')}
          />
        )}

        {resolvedView === 'results' && activeAttempt && (
          <ResultsReview
            attempt={activeAttempt}
            onGenerateNewChallenge={(missedTopicIds) => handleStartQuiz(missedTopicIds)}
            onGenerateNewQuiz={() => handleStartQuiz()}
            onOpenDashboard={() => navigateTo('dashboard')}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {resolvedView === 'dashboard' && (
          <PerformanceDashboard
            stats={dashboardStats}
            attempts={attempts}
            onStartQuiz={handleStartQuiz}
            onOpenHistory={() => navigateTo('history')}
            onSelectAttempt={handleSelectAttempt}
          />
        )}

        {resolvedView === 'history' && (
          <AttemptHistory
            attempts={attempts}
            onSelectAttempt={handleSelectAttempt}
            onStartQuiz={() => handleStartQuiz()}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <footer className="border-t border-border bg-surface/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-medium text-fg">
            Dominando a Introdução de Redações
          </p>
          <p>
            Estudo prático de redação dissertativo-argumentativa para o 2º ano do Ensino Médio.
          </p>
        </div>
      </footer>
    </div>
  );
}
