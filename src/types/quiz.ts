export type TopicId =
  | 'funcao-introducao'
  | 'estrutura-paragrafo'
  | 'contextualizacao-tema'
  | 'apresentacao-delimitacao'
  | 'formulacao-tese'
  | 'posicionamento-autor'
  | 'apresentacao-argumentos'
  | 'repertorio-sociocultural'
  | 'contextualizacao-historica-cultural-social'
  | 'introducao-definicao'
  | 'introducao-comparacao'
  | 'introducao-citacao'
  | 'introducao-alusao-historica'
  | 'introducao-problematizacao'
  | 'uso-conectivos'
  | 'coesao-coerencia'
  | 'clareza-objetividade-formalidade'
  | 'introducoes-inadequadas'
  | 'teses-vagas'
  | 'fuga-tangenciamento'
  | 'correcao-reestruturacao';

export type TopicCategory =
  | 'Fundamentos e Estrutura'
  | 'Tese e Argumentação'
  | 'Repertório e Estratégias'
  | 'Coesão e Estilo'
  | 'Diagnóstico e Reescrita';

export interface TopicMeta {
  id: TopicId;
  title: string;
  shortTitle: string;
  category: TopicCategory;
  description: string;
  order: number;
}

export type Difficulty = 'facil' | 'intermediario' | 'dificil';

export type OptionLetter = 'A' | 'B' | 'C' | 'D' | 'E';

export interface QuestionOption {
  id: string;
  text: string;
  wrongExplanation?: string;
}

export interface Question {
  id: string;
  topicId: TopicId;
  difficulty: Difficulty;
  theme?: string;
  excerpt?: string;
  prompt: string;
  options: QuestionOption[];
  correctOptionId: string;
  correctExplanation: string;
  didacticTip: string;
  practicalExample?: string;
}

export interface ShuffledOption {
  letter: OptionLetter;
  optionId: string;
  text: string;
  wrongExplanation?: string;
}

export interface QuizQuestionInstance {
  question: Question;
  shuffledOptions: ShuffledOption[];
  correctLetter: OptionLetter;
}

export interface ActiveQuizSession {
  id: string;
  startedAt: string;
  elapsedSeconds: number;
  currentIndex: number;
  questions: QuizQuestionInstance[];
  answers: Record<string, OptionLetter>;
  prioritizedTopics: TopicId[];
}

export type ClassificationLevel =
  | 'Conhecimento inicial'
  | 'Em aprendizagem'
  | 'Conhecimento intermediário'
  | 'Próximo do domínio'
  | 'Conteúdo dominado';

export interface AttemptQuestionRecord {
  questionId: string;
  topicId: TopicId;
  difficulty: Difficulty;
  theme?: string;
  excerpt?: string;
  prompt: string;
  shuffledOptions: ShuffledOption[];
  selectedLetter: OptionLetter;
  correctLetter: OptionLetter;
  isCorrect: boolean;
  correctExplanation: string;
  didacticTip: string;
  practicalExample?: string;
}

export interface BreakdownStat {
  total: number;
  correct: number;
  wrong: number;
  accuracy: number;
}

export interface QuizAttempt {
  id: string;
  attemptNumber: number;
  startedAt: string;
  finishedAt: string;
  elapsedSeconds: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  percentage: number;
  grade: number;
  classification: ClassificationLevel;
  isMastered: boolean;
  topicBreakdown: Partial<Record<TopicId, BreakdownStat>>;
  difficultyBreakdown: Record<Difficulty, BreakdownStat>;
  questions: AttemptQuestionRecord[];
}

export type ThemeMode = 'light' | 'dark';

export interface PersistedState {
  version: 1;
  theme: ThemeMode;
  cycleNumber: number;
  seenQuestionIdsInCycle: string[];
  lastRoundQuestionIds: string[];
  attempts: QuizAttempt[];
  activeSession: ActiveQuizSession | null;
}

export interface EvolutionPoint {
  attemptNumber: number;
  label: string;
  correctCount: number;
  percentage: number;
  grade: number;
  classification: ClassificationLevel;
  finishedAt: string;
}

export interface DifficultyStat extends BreakdownStat {
  difficulty: Difficulty;
  label: string;
}

export interface TopicStat extends BreakdownStat {
  topicId: TopicId;
  title: string;
  shortTitle: string;
  category: TopicCategory;
}

export interface DashboardStats {
  totalQuizzes: number;
  totalAnswered: number;
  totalCorrect: number;
  totalWrong: number;
  averagePercentage: number;
  bestScore: number;
  bestPercentage: number;
  masteryCount: number;
  evolutionSeries: EvolutionPoint[];
  difficultyStats: DifficultyStat[];
  topicStats: TopicStat[];
  masteredTopics: TopicStat[];
  reviewTopics: TopicStat[];
}
