import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_QUESTIONS } from '@/data/index';
import { TOPICS } from '@/data/topics';
import { computeDashboardStats, generateQuiz, gradeQuiz } from '@/lib/quizEngine';
import { createDefaultState, loadState, saveState } from '@/lib/storage';
import type {
  ActiveQuizSession,
  DashboardStats,
  OptionLetter,
  PersistedState,
  Question,
  QuizAttempt,
  ThemeMode,
  TopicId,
} from '@/types/quiz';

export interface StartQuizOptions {
  prioritizeWeakTopics?: boolean;
  prioritizeTopics?: TopicId[];
  questionsPool?: readonly Question[];
}

export function useQuizStore() {
  const [state, setState] = useState<PersistedState>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', state.theme === 'dark');
    }
  }, [state.theme]);

  const dashboardStats: DashboardStats = useMemo(
    () => computeDashboardStats(state.attempts, TOPICS),
    [state.attempts]
  );

  const weakTopicIds: TopicId[] = useMemo(
    () => dashboardStats.reviewTopics.map((topic) => topic.topicId),
    [dashboardStats.reviewTopics]
  );

  const latestAttempt: QuizAttempt | null = useMemo(() => {
    if (state.attempts.length === 0) return null;
    return state.attempts[state.attempts.length - 1];
  }, [state.attempts]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const startNewQuiz = useCallback(
    (options?: StartQuizOptions): ActiveQuizSession => {
      const pool = options?.questionsPool ?? ALL_QUESTIONS;
      const prioritizeTopics =
        options?.prioritizeTopics ??
        (options?.prioritizeWeakTopics === false ? [] : weakTopicIds);

      let generatedSession!: ActiveQuizSession;

      setState((prev) => {
        const result = generateQuiz(pool, prev, { prioritizeTopics });
        generatedSession = result.session;

        return {
          ...prev,
          cycleNumber: result.nextCycleNumber,
          seenQuestionIdsInCycle: result.nextSeenQuestionIdsInCycle,
          lastRoundQuestionIds: result.nextLastRoundQuestionIds,
          activeSession: result.session,
        };
      });

      return generatedSession;
    },
    [weakTopicIds]
  );

  const selectAnswer = useCallback((questionId: string, letter: OptionLetter) => {
    setState((prev) => {
      if (!prev.activeSession) return prev;
      return {
        ...prev,
        activeSession: {
          ...prev.activeSession,
          answers: {
            ...prev.activeSession.answers,
            [questionId]: letter,
          },
        },
      };
    });
  }, []);

  const setCurrentIndex = useCallback((index: number) => {
    setState((prev) => {
      if (!prev.activeSession) return prev;
      const maxIdx = Math.max(0, prev.activeSession.questions.length - 1);
      const clamped = Math.min(Math.max(0, index), maxIdx);
      return {
        ...prev,
        activeSession: {
          ...prev.activeSession,
          currentIndex: clamped,
        },
      };
    });
  }, []);

  const tickElapsed = useCallback((seconds = 1) => {
    setState((prev) => {
      if (!prev.activeSession) return prev;
      return {
        ...prev,
        activeSession: {
          ...prev.activeSession,
          elapsedSeconds: prev.activeSession.elapsedSeconds + Math.max(0, seconds),
        },
      };
    });
  }, []);

  const abandonActiveQuiz = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeSession: null,
    }));
  }, []);

  const finalizeQuiz = useCallback((): QuizAttempt | null => {
    if (!state.activeSession) {
      return null;
    }

    const attempt = gradeQuiz(state.activeSession, state.attempts.length + 1);
    setState((prev) => {
      if (!prev.activeSession) return prev;
      return {
        ...prev,
        attempts: [...prev.attempts, attempt],
        activeSession: null,
      };
    });

    return attempt;
  }, [state.activeSession, state.attempts.length]);

  const resetProgress = useCallback(() => {
    setState((prev) => createDefaultState(prev.theme));
  }, []);

  return {
    state,
    theme: state.theme,
    cycleNumber: state.cycleNumber,
    seenQuestionIdsInCycle: state.seenQuestionIdsInCycle,
    lastRoundQuestionIds: state.lastRoundQuestionIds,
    attempts: state.attempts,
    latestAttempt,
    activeSession: state.activeSession,
    dashboardStats,
    weakTopicIds,
    totalBankQuestions: ALL_QUESTIONS.length,
    setTheme,
    toggleTheme,
    startNewQuiz,
    selectAnswer,
    setCurrentIndex,
    tickElapsed,
    abandonActiveQuiz,
    finalizeQuiz,
    resetProgress,
  };
}
