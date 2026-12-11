import type { Question } from '@/types/quiz';

interface JsonModule {
  default: Question[];
}

const topicModules = import.meta.glob<JsonModule>('./topics/*.json', { eager: true });

export const ALL_QUESTIONS: Question[] = Object.keys(topicModules)
  .sort()
  .flatMap((filePath) => {
    const mod = topicModules[filePath];
    const items = Array.isArray(mod?.default) ? mod.default : [];
    return items;
  });
