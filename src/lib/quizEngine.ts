import { TOPICS } from '@/data/topics';
import type {
  ActiveQuizSession,
  AttemptQuestionRecord,
  BreakdownStat,
  ClassificationLevel,
  DashboardStats,
  Difficulty,
  DifficultyStat,
  EvolutionPoint,
  OptionLetter,
  PersistedState,
  Question,
  QuizAttempt,
  QuizQuestionInstance,
  ShuffledOption,
  TopicId,
  TopicMeta,
  TopicStat,
} from '@/types/quiz';

const OPTION_LETTERS: OptionLetter[] = ['A', 'B', 'C', 'D', 'E'];

const DIFFICULTY_QUOTAS: ReadonlyArray<{ difficulty: Difficulty; count: number }> = [
  { difficulty: 'facil', count: 3 },
  { difficulty: 'intermediario', count: 4 },
  { difficulty: 'dificil', count: 3 },
];

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facil: 'Fácil',
  intermediario: 'Intermediário',
  dificil: 'Difícil',
};

export function fisherYatesShuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createShuffledQuestionInstance(
  question: Question,
  rng: () => number = Math.random
): QuizQuestionInstance {
  if (question.options.length !== 5) {
    throw new Error(`Questão "${question.id}" deve conter exatamente 5 alternativas.`);
  }

  const shuffledRaw = fisherYatesShuffle(question.options, rng);
  const shuffledOptions: ShuffledOption[] = shuffledRaw.map((opt, index) => ({
    letter: OPTION_LETTERS[index],
    optionId: opt.id,
    text: opt.text,
    wrongExplanation: opt.wrongExplanation,
  }));

  const correctOption = shuffledOptions.find((opt) => opt.optionId === question.correctOptionId);
  if (!correctOption) {
    throw new Error(
      `Questão "${question.id}" possui correctOptionId "${question.correctOptionId}" inválido.`
    );
  }

  return {
    question,
    shuffledOptions,
    correctLetter: correctOption.letter,
  };
}

function selectCandidatesForTier(
  candidates: Question[],
  needed: number,
  topicCounts: Map<TopicId, number>,
  prioritizeSet: Set<TopicId>,
  rng: () => number
): Question[] {
  const pool = fisherYatesShuffle(candidates, rng);
  const selected: Question[] = [];

  while (selected.length < needed && pool.length > 0) {
    let bestIndex = 0;
    let bestRank = Number.POSITIVE_INFINITY;

    for (let i = 0; i < pool.length; i += 1) {
      const q = pool[i];
      const count = topicCounts.get(q.topicId) ?? 0;
      const isPrioritized = prioritizeSet.has(q.topicId);

      let rank: number;
      if (isPrioritized && count === 0) {
        rank = 0;
      } else if (isPrioritized && count === 1) {
        rank = 1;
      } else if (!isPrioritized && count === 0) {
        rank = 2;
      } else if (!isPrioritized && count === 1) {
        rank = 3;
      } else if (isPrioritized) {
        rank = 4 + count;
      } else {
        rank = 100 + count;
      }

      if (rank < bestRank) {
        bestRank = rank;
        bestIndex = i;
        if (rank === 0) {
          break;
        }
      }
    }

    const [chosen] = pool.splice(bestIndex, 1);
    selected.push(chosen);
    topicCounts.set(chosen.topicId, (topicCounts.get(chosen.topicId) ?? 0) + 1);
  }

  return selected;
}

export interface GenerateQuizOptions {
  prioritizeTopics?: TopicId[];
  rng?: () => number;
}

export interface GenerateQuizResult {
  session: ActiveQuizSession;
  nextSeenQuestionIdsInCycle: string[];
  nextLastRoundQuestionIds: string[];
  nextCycleNumber: number;
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function generateQuiz(
  allQuestions: readonly Question[],
  state: Pick<PersistedState, 'cycleNumber' | 'seenQuestionIdsInCycle' | 'lastRoundQuestionIds'>,
  options?: GenerateQuizOptions
): GenerateQuizResult {
  const rng = options?.rng ?? Math.random;
  const prioritizeTopics = options?.prioritizeTopics ?? [];
  const prioritizeSet = new Set<TopicId>(prioritizeTopics);

  const lastRoundSet = new Set<string>(state.lastRoundQuestionIds);
  let seenSet = new Set<string>(state.seenQuestionIdsInCycle);
  let cycleNumber = state.cycleNumber;
  const pickedIds = new Set<string>();
  const pickedQuestions: Question[] = [];
  const topicCounts = new Map<TopicId, number>();

  for (const { difficulty, count: needed } of DIFFICULTY_QUOTAS) {
    const unseenInTier = allQuestions.filter(
      (q) =>
        q.difficulty === difficulty &&
        !seenSet.has(q.id) &&
        !lastRoundSet.has(q.id) &&
        !pickedIds.has(q.id)
    );

    const firstBatch = selectCandidatesForTier(
      unseenInTier,
      needed,
      topicCounts,
      prioritizeSet,
      rng
    );

    for (const q of firstBatch) {
      pickedIds.add(q.id);
      pickedQuestions.push(q);
      seenSet.add(q.id);
    }

    const remaining = needed - firstBatch.length;
    if (remaining > 0) {
      // Reset seen set for the new cycle, keeping only IDs already picked in this round
      seenSet = new Set<string>(pickedIds);
      cycleNumber += 1;

      const postResetCandidates = allQuestions.filter(
        (q) =>
          q.difficulty === difficulty &&
          !lastRoundSet.has(q.id) &&
          !pickedIds.has(q.id)
      );

      const secondBatch = selectCandidatesForTier(
        postResetCandidates,
        remaining,
        topicCounts,
        prioritizeSet,
        rng
      );

      if (secondBatch.length < remaining) {
        throw new Error(
          `Banco insuficiente na dificuldade "${difficulty}": necessárias ${needed}, encontradas ${firstBatch.length + secondBatch.length} (excluindo rodada anterior).`
        );
      }

      for (const q of secondBatch) {
        pickedIds.add(q.id);
        pickedQuestions.push(q);
        seenSet.add(q.id);
      }
    }
  }

  const orderedQuestions = fisherYatesShuffle(pickedQuestions, rng);
  const instances = orderedQuestions.map((q) => createShuffledQuestionInstance(q, rng));
  const roundIds = instances.map((inst) => inst.question.id);

  const session: ActiveQuizSession = {
    id: createId('quiz'),
    startedAt: new Date().toISOString(),
    elapsedSeconds: 0,
    currentIndex: 0,
    questions: instances,
    answers: {},
    prioritizedTopics: [...prioritizeTopics],
  };

  return {
    session,
    nextSeenQuestionIdsInCycle: Array.from(seenSet),
    nextLastRoundQuestionIds: roundIds,
    nextCycleNumber: cycleNumber,
  };
}

export function getClassification(correctCount: number): ClassificationLevel {
  if (correctCount <= 3) return 'Conhecimento inicial';
  if (correctCount <= 5) return 'Em aprendizagem';
  if (correctCount <= 7) return 'Conhecimento intermediário';
  if (correctCount <= 9) return 'Próximo do domínio';
  return 'Conteúdo dominado';
}

function emptyBreakdownStat(): BreakdownStat {
  return { total: 0, correct: 0, wrong: 0, accuracy: 0 };
}

function finalizeAccuracy(stat: BreakdownStat): BreakdownStat {
  return {
    ...stat,
    accuracy: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
  };
}

export function gradeQuiz(session: ActiveQuizSession, attemptNumber: number): QuizAttempt {
  if (session.questions.length !== 10) {
    throw new Error(`A avaliação deve conter exatamente 10 questões (encontradas ${session.questions.length}).`);
  }

  const records: AttemptQuestionRecord[] = [];
  const topicAcc: Partial<Record<TopicId, BreakdownStat>> = {};
  const diffAcc: Record<Difficulty, BreakdownStat> = {
    facil: emptyBreakdownStat(),
    intermediario: emptyBreakdownStat(),
    dificil: emptyBreakdownStat(),
  };

  let correctCount = 0;

  for (const instance of session.questions) {
    const q = instance.question;
    const selectedLetter = session.answers[q.id];
    if (!selectedLetter) {
      throw new Error(`Questão "${q.id}" ainda não foi respondida.`);
    }

    const isCorrect = selectedLetter === instance.correctLetter;
    if (isCorrect) {
      correctCount += 1;
    }

    const currentTopicStat = topicAcc[q.topicId] ?? emptyBreakdownStat();
    currentTopicStat.total += 1;
    if (isCorrect) {
      currentTopicStat.correct += 1;
    } else {
      currentTopicStat.wrong += 1;
    }
    topicAcc[q.topicId] = currentTopicStat;

    const currentDiffStat = diffAcc[q.difficulty];
    currentDiffStat.total += 1;
    if (isCorrect) {
      currentDiffStat.correct += 1;
    } else {
      currentDiffStat.wrong += 1;
    }

    records.push({
      questionId: q.id,
      topicId: q.topicId,
      difficulty: q.difficulty,
      theme: q.theme,
      excerpt: q.excerpt,
      prompt: q.prompt,
      shuffledOptions: instance.shuffledOptions,
      selectedLetter,
      correctLetter: instance.correctLetter,
      isCorrect,
      correctExplanation: q.correctExplanation,
      didacticTip: q.didacticTip,
      practicalExample: q.practicalExample,
    });
  }

  const topicBreakdown: Partial<Record<TopicId, BreakdownStat>> = {};
  for (const [topicId, stat] of Object.entries(topicAcc) as Array<[TopicId, BreakdownStat]>) {
    topicBreakdown[topicId] = finalizeAccuracy(stat);
  }

  const difficultyBreakdown: Record<Difficulty, BreakdownStat> = {
    facil: finalizeAccuracy(diffAcc.facil),
    intermediario: finalizeAccuracy(diffAcc.intermediario),
    dificil: finalizeAccuracy(diffAcc.dificil),
  };

  const totalQuestions = session.questions.length;
  const wrongCount = totalQuestions - correctCount;
  const percentage = Math.round((correctCount / totalQuestions) * 100);
  const grade = Number(((correctCount / totalQuestions) * 10).toFixed(1));
  const classification = getClassification(correctCount);
  const isMastered = correctCount === 10;

  return {
    id: session.id,
    attemptNumber,
    startedAt: session.startedAt,
    finishedAt: new Date().toISOString(),
    elapsedSeconds: session.elapsedSeconds,
    totalQuestions,
    correctCount,
    wrongCount,
    percentage,
    grade,
    classification,
    isMastered,
    topicBreakdown,
    difficultyBreakdown,
    questions: records,
  };
}

export function computeDashboardStats(
  attempts: readonly QuizAttempt[],
  topics: readonly TopicMeta[] = TOPICS
): DashboardStats {
  const orderedAttempts = [...attempts].sort((a, b) => a.attemptNumber - b.attemptNumber);
  const totalQuizzes = orderedAttempts.length;

  let totalAnswered = 0;
  let totalCorrect = 0;
  let totalWrong = 0;
  let bestScore = 0;
  let bestPercentage = 0;
  let masteryCount = 0;

  const diffAcc: Record<Difficulty, BreakdownStat> = {
    facil: emptyBreakdownStat(),
    intermediario: emptyBreakdownStat(),
    dificil: emptyBreakdownStat(),
  };

  const topicAcc = new Map<TopicId, BreakdownStat>();
  for (const topic of topics) {
    topicAcc.set(topic.id, emptyBreakdownStat());
  }

  const evolutionSeries: EvolutionPoint[] = orderedAttempts.map((attempt) => {
    totalAnswered += attempt.totalQuestions;
    totalCorrect += attempt.correctCount;
    totalWrong += attempt.wrongCount;
    if (attempt.correctCount > bestScore) {
      bestScore = attempt.correctCount;
    }
    if (attempt.percentage > bestPercentage) {
      bestPercentage = attempt.percentage;
    }
    if (attempt.isMastered) {
      masteryCount += 1;
    }

    (['facil', 'intermediario', 'dificil'] as Difficulty[]).forEach((diff) => {
      const b = attempt.difficultyBreakdown[diff];
      if (b) {
        diffAcc[diff].total += b.total;
        diffAcc[diff].correct += b.correct;
        diffAcc[diff].wrong += b.wrong;
      }
    });

    for (const [topicId, stat] of Object.entries(attempt.topicBreakdown) as Array<
      [TopicId, BreakdownStat | undefined]
    >) {
      if (!stat) continue;
      const existing = topicAcc.get(topicId) ?? emptyBreakdownStat();
      existing.total += stat.total;
      existing.correct += stat.correct;
      existing.wrong += stat.wrong;
      topicAcc.set(topicId, existing);
    }

    return {
      attemptNumber: attempt.attemptNumber,
      label: `#${attempt.attemptNumber}`,
      correctCount: attempt.correctCount,
      percentage: attempt.percentage,
      grade: attempt.grade,
      classification: attempt.classification,
      finishedAt: attempt.finishedAt,
    };
  });

  const averagePercentage =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const difficultyStats: DifficultyStat[] = (['facil', 'intermediario', 'dificil'] as Difficulty[]).map(
    (difficulty) => {
      const finalized = finalizeAccuracy(diffAcc[difficulty]);
      return {
        difficulty,
        label: DIFFICULTY_LABELS[difficulty],
        ...finalized,
      };
    }
  );

  const topicStats: TopicStat[] = topics.map((topic) => {
    const finalized = finalizeAccuracy(topicAcc.get(topic.id) ?? emptyBreakdownStat());
    return {
      topicId: topic.id,
      title: topic.title,
      shortTitle: topic.shortTitle,
      category: topic.category,
      ...finalized,
    };
  });

  const attemptedTopics = topicStats.filter((t) => t.total > 0);
  const masteredTopics = attemptedTopics
    .filter((t) => t.accuracy >= 80)
    .sort((a, b) => b.accuracy - a.accuracy || b.total - a.total);

  const reviewTopics = attemptedTopics
    .filter((t) => t.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong);

  return {
    totalQuizzes,
    totalAnswered,
    totalCorrect,
    totalWrong,
    averagePercentage,
    bestScore,
    bestPercentage,
    masteryCount,
    evolutionSeries,
    difficultyStats,
    topicStats,
    masteredTopics,
    reviewTopics,
  };
}
