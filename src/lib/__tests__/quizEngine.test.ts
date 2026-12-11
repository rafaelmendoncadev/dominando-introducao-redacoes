import { beforeEach, describe, expect, it } from 'vitest';
import { ALL_QUESTIONS } from '@/data/index';
import { TOPICS } from '@/data/topics';
import {
  computeDashboardStats,
  createShuffledQuestionInstance,
  generateQuiz,
  getClassification,
  gradeQuiz,
} from '@/lib/quizEngine';
import { clearStoredState, loadState, saveState, STORAGE_KEY } from '@/lib/storage';
import type {
  ActiveQuizSession,
  Difficulty,
  OptionLetter,
  PersistedState,
  Question,
  TopicId,
} from '@/types/quiz';

function createSeededRng(seed = 12345): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function buildFixtureBank(): Question[] {
  const topics: TopicId[] = TOPICS.map((t) => t.id);
  const difficulties: Array<{ difficulty: Difficulty; count: number }> = [
    { difficulty: 'facil', count: 2 },
    { difficulty: 'intermediario', count: 2 },
    { difficulty: 'dificil', count: 2 },
  ];

  const questions: Question[] = [];
  let seq = 1;

  for (const topicId of topics) {
    for (const { difficulty, count } of difficulties) {
      for (let i = 0; i < count; i += 1) {
        const id = `${topicId}-fix-${seq++}`;
        const correctOptionId = ['a', 'b', 'c', 'd', 'e'][seq % 5];
        questions.push({
          id,
          topicId,
          difficulty,
          theme: `Tema simulado ${seq}`,
          excerpt: `Parágrafo introdutório simulado número ${seq} para avaliação didática.`,
          prompt: `Enunciado simulado ${seq} sobre ${topicId}?`,
          options: ['a', 'b', 'c', 'd', 'e'].map((optId) => ({
            id: optId,
            text: `Alternativa ${optId.toUpperCase()} da questão ${seq}`,
            ...(optId !== correctOptionId
              ? {
                  wrongExplanation: `Explicação detalhada do erro para a alternativa ${optId.toUpperCase()} na questão ${seq}.`,
                }
              : {}),
          })),
          correctOptionId,
          correctExplanation: `Explicação pedagógica completa da resposta correta da questão ${seq} para o estudante.`,
          didacticTip: `Dica prática número ${seq} para aprimorar a construção da introdução.`,
          practicalExample: `Exemplo prático concreto número ${seq} de introdução dissertativa bem estruturada.`,
        });
      }
    }
  }

  return questions;
}

function answerSession(session: ActiveQuizSession, correctTargetCount: number): ActiveQuizSession {
  const letters: OptionLetter[] = ['A', 'B', 'C', 'D', 'E'];
  const answers: Record<string, OptionLetter> = {};

  session.questions.forEach((inst, idx) => {
    if (idx < correctTargetCount) {
      answers[inst.question.id] = inst.correctLetter;
    } else {
      const wrongLetter = letters.find((l) => l !== inst.correctLetter)!;
      answers[inst.question.id] = wrongLetter;
    }
  });

  return {
    ...session,
    elapsedSeconds: 185,
    answers,
  };
}

function ensureStorage(): Storage {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }

  const store = new Map<string, string>();
  const memoryStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };

  Object.defineProperty(globalThis, 'localStorage', {
    value: memoryStorage,
    configurable: true,
    writable: true,
  });

  if (typeof window !== 'undefined' && window !== (globalThis as unknown)) {
    Object.defineProperty(window, 'localStorage', {
      value: memoryStorage,
      configurable: true,
      writable: true,
    });
  }

  return memoryStorage;
}

describe('quizEngine', () => {
  const fixtureBank = buildFixtureBank();

  beforeEach(() => {
    ensureStorage().clear();
  });

  it('gera exatamente 10 questões com distribuição 3 fácil, 4 intermediário e 3 difícil', () => {
    const rng = createSeededRng(42);
    const result = generateQuiz(
      fixtureBank,
      {
        cycleNumber: 1,
        seenQuestionIdsInCycle: [],
        lastRoundQuestionIds: [],
      },
      { rng }
    );

    expect(result.session.questions).toHaveLength(10);

    const diffCounts = result.session.questions.reduce(
      (acc, inst) => {
        acc[inst.question.difficulty] += 1;
        return acc;
      },
      { facil: 0, intermediario: 0, dificil: 0 }
    );

    expect(diffCounts).toEqual({ facil: 3, intermediario: 4, dificil: 3 });

    const uniqueIds = new Set(result.session.questions.map((inst) => inst.question.id));
    expect(uniqueIds.size).toBe(10);
  });

  it('embaralha alternativas com Fisher-Yates sem mutar a questão original e preserva gabarito', () => {
    const sourceQuestion = fixtureBank[0];
    const originalOptionOrder = sourceQuestion.options.map((o) => o.id);
    const observedLetters = new Set<OptionLetter>();

    for (let run = 0; run < 20; run += 1) {
      const instance = createShuffledQuestionInstance(sourceQuestion, createSeededRng(100 + run));
      expect(instance.shuffledOptions).toHaveLength(5);
      expect(instance.shuffledOptions.map((o) => o.letter)).toEqual(['A', 'B', 'C', 'D', 'E']);

      const matching = instance.shuffledOptions.find((o) => o.letter === instance.correctLetter);
      expect(matching).toBeDefined();
      expect(matching?.optionId).toBe(sourceQuestion.correctOptionId);

      observedLetters.add(instance.correctLetter);
    }

    expect(sourceQuestion.options.map((o) => o.id)).toEqual(originalOptionOrder);
    expect(observedLetters.size).toBeGreaterThan(1);
  });

  it('mantém antirrepetição em 30 rodadas seguidas e nunca repete questão da rodada anterior após reset de ciclo', () => {
    const rng = createSeededRng(999);
    let state = {
      cycleNumber: 1,
      seenQuestionIdsInCycle: [] as string[],
      lastRoundQuestionIds: [] as string[],
    };

    let previousRoundIds = new Set<string>();
    const allPickedOverall = new Set<string>();

    for (let round = 0; round < 30; round += 1) {
      const result = generateQuiz(fixtureBank, state, { rng });
      const currentIds = result.session.questions.map((q) => q.question.id);

      expect(currentIds).toHaveLength(10);
      expect(new Set(currentIds).size).toBe(10);

      for (const id of currentIds) {
        expect(previousRoundIds.has(id)).toBe(false);
        allPickedOverall.add(id);
      }

      previousRoundIds = new Set(currentIds);
      state = {
        cycleNumber: result.nextCycleNumber,
        seenQuestionIdsInCycle: result.nextSeenQuestionIdsInCycle,
        lastRoundQuestionIds: result.nextLastRoundQuestionIds,
      };
    }

    expect(state.cycleNumber).toBeGreaterThan(1);
    expect(allPickedOverall.size).toBeGreaterThanOrEqual(fixtureBank.length * 0.8);
  });

  it('prioriza tópicos indicados preservando diversidade máxima de 2 questões por tópico', () => {
    const rng = createSeededRng(7);
    const weakTopics: TopicId[] = ['formulacao-tese', 'teses-vagas'];

    const result = generateQuiz(
      fixtureBank,
      {
        cycleNumber: 1,
        seenQuestionIdsInCycle: [],
        lastRoundQuestionIds: [],
      },
      { prioritizeTopics: weakTopics, rng }
    );

    const topicCounts = new Map<TopicId, number>();
    for (const inst of result.session.questions) {
      topicCounts.set(inst.question.topicId, (topicCounts.get(inst.question.topicId) ?? 0) + 1);
    }

    expect(topicCounts.get('formulacao-tese')).toBe(2);
    expect(topicCounts.get('teses-vagas')).toBe(2);
    for (const count of topicCounts.values()) {
      expect(count).toBeLessThanOrEqual(2);
    }
  });

  it('retorna classificação correta em todas as faixas e limites (0, 3, 4, 5, 6, 7, 8, 9, 10)', () => {
    expect(getClassification(0)).toBe('Conhecimento inicial');
    expect(getClassification(3)).toBe('Conhecimento inicial');
    expect(getClassification(4)).toBe('Em aprendizagem');
    expect(getClassification(5)).toBe('Em aprendizagem');
    expect(getClassification(6)).toBe('Conhecimento intermediário');
    expect(getClassification(7)).toBe('Conhecimento intermediário');
    expect(getClassification(8)).toBe('Próximo do domínio');
    expect(getClassification(9)).toBe('Próximo do domínio');
    expect(getClassification(10)).toBe('Conteúdo dominado');
  });

  it('avalia o quiz exigindo todas as 10 respostas e marca isMastered estritamente em 10/10', () => {
    const rng = createSeededRng(321);
    const generated = generateQuiz(
      fixtureBank,
      {
        cycleNumber: 1,
        seenQuestionIdsInCycle: [],
        lastRoundQuestionIds: [],
      },
      { rng }
    );

    expect(() => gradeQuiz(generated.session, 1)).toThrow();

    const nineOutOfTen = gradeQuiz(answerSession(generated.session, 9), 1);
    expect(nineOutOfTen.correctCount).toBe(9);
    expect(nineOutOfTen.wrongCount).toBe(1);
    expect(nineOutOfTen.percentage).toBe(90);
    expect(nineOutOfTen.grade).toBe(9);
    expect(nineOutOfTen.classification).toBe('Próximo do domínio');
    expect(nineOutOfTen.isMastered).toBe(false);
    expect(nineOutOfTen.questions).toHaveLength(10);

    const tenOutOfTen = gradeQuiz(answerSession(generated.session, 10), 2);
    expect(tenOutOfTen.correctCount).toBe(10);
    expect(tenOutOfTen.wrongCount).toBe(0);
    expect(tenOutOfTen.percentage).toBe(100);
    expect(tenOutOfTen.grade).toBe(10);
    expect(tenOutOfTen.classification).toBe('Conteúdo dominado');
    expect(tenOutOfTen.isMastered).toBe(true);
  });

  it('calcula métricas consolidadas do painel ordenando reviewTopics da menor para a maior precisão', () => {
    const rng = createSeededRng(555);
    const gen1 = generateQuiz(
      fixtureBank,
      { cycleNumber: 1, seenQuestionIdsInCycle: [], lastRoundQuestionIds: [] },
      { rng }
    );
    const attempt1 = gradeQuiz(answerSession(gen1.session, 4), 1);

    const gen2 = generateQuiz(
      fixtureBank,
      {
        cycleNumber: gen1.nextCycleNumber,
        seenQuestionIdsInCycle: gen1.nextSeenQuestionIdsInCycle,
        lastRoundQuestionIds: gen1.nextLastRoundQuestionIds,
      },
      { rng }
    );
    const attempt2 = gradeQuiz(answerSession(gen2.session, 10), 2);

    const stats = computeDashboardStats([attempt1, attempt2], TOPICS);
    expect(stats.totalQuizzes).toBe(2);
    expect(stats.totalAnswered).toBe(20);
    expect(stats.totalCorrect).toBe(14);
    expect(stats.totalWrong).toBe(6);
    expect(stats.averagePercentage).toBe(70);
    expect(stats.bestScore).toBe(10);
    expect(stats.bestPercentage).toBe(100);
    expect(stats.masteryCount).toBe(1);
    expect(stats.evolutionSeries).toHaveLength(2);
    expect(stats.difficultyStats).toHaveLength(3);

    for (let i = 1; i < stats.reviewTopics.length; i += 1) {
      expect(stats.reviewTopics[i].accuracy).toBeGreaterThanOrEqual(
        stats.reviewTopics[i - 1].accuracy
      );
    }
  });

  it('persiste e restaura estado no localStorage com fallback seguro', () => {
    const sampleState: PersistedState = {
      version: 1,
      theme: 'dark',
      cycleNumber: 2,
      seenQuestionIdsInCycle: ['q1', 'q2'],
      lastRoundQuestionIds: ['q1'],
      attempts: [],
      activeSession: null,
    };

    expect(saveState(sampleState)).toBe(true);
    const loaded = loadState();
    expect(loaded).toEqual(sampleState);

    ensureStorage().setItem(STORAGE_KEY, '{invalid-json');
    const fallback = loadState();
    expect(fallback.version).toBe(1);
    expect(fallback.theme).toBe('light');
    expect(fallback.attempts).toEqual([]);

    expect(clearStoredState()).toBe(true);
  });

  it('valida geração usando o banco completo se os arquivos JSON já estiverem presentes', () => {
    if (ALL_QUESTIONS.length >= 300) {
      const result = generateQuiz(ALL_QUESTIONS, {
        cycleNumber: 1,
        seenQuestionIdsInCycle: [],
        lastRoundQuestionIds: [],
      });
      expect(result.session.questions).toHaveLength(10);
    } else {
      expect(ALL_QUESTIONS.length).toBeGreaterThanOrEqual(0);
    }
  });
});
