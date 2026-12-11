import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const TOPICS_DIR = path.join(ROOT_DIR, 'src', 'data', 'topics');

const EXPECTED_TOPICS = [
  'funcao-introducao',
  'estrutura-paragrafo',
  'contextualizacao-tema',
  'apresentacao-delimitacao',
  'formulacao-tese',
  'posicionamento-autor',
  'apresentacao-argumentos',
  'repertorio-sociocultural',
  'contextualizacao-historica-cultural-social',
  'introducao-definicao',
  'introducao-comparacao',
  'introducao-citacao',
  'introducao-alusao-historica',
  'introducao-problematizacao',
  'uso-conectivos',
  'coesao-coerencia',
  'clareza-objetividade-formalidade',
  'introducoes-inadequadas',
  'teses-vagas',
  'fuga-tangenciamento',
  'correcao-reestruturacao',
];

const EXPECTED_OPTION_IDS = ['a', 'b', 'c', 'd', 'e'];

const HARD_FORBIDDEN_PATTERNS = [
  { label: 'proposta de intervenção', regex: /(?<!\p{L})propostas?\s+de\s+interven[cç][aã]o(?!\p{L})/iu },
  { label: 'parágrafo de conclusão', regex: /(?<!\p{L})par[aá]grafos?\s+de\s+conclus[aã]o(?!\p{L})/iu },
  {
    label: 'elementos de intervenção (agente/ação/meio)',
    regex: /(?<!\p{L})(?:agente|a[cç][aã]o|meio)(?!\p{L}).{0,30}(?<!\p{L})(?:agente|a[cç][aã]o|meio)(?!\p{L})/iu,
  },
];

const SOFT_KEYWORD_PATTERNS = [
  { label: 'agente', regex: /(?<!\p{L})agente(?!\p{L})/iu },
  { label: 'ação', regex: /(?<!\p{L})a[cç][aã]o(?!\p{L})/iu },
  {
    label: 'meio',
    regex: /(?<!\p{L})(?!(?:por\s+meio|meio\s+ambiente|meio\s+social|meio\s+digital|em\s+meio))meio(?!\p{L})/iu,
  },
];

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const errors = [];
const warnings = [];
const seenIds = new Set();
const seenSignatures = new Set();

let totalQuestions = 0;

for (const topicId of EXPECTED_TOPICS) {
  const filePath = path.join(TOPICS_DIR, `${topicId}.json`);
  if (!fs.existsSync(filePath)) {
    errors.push(`[AUSENTE] Arquivo obrigatório não encontrado: src/data/topics/${topicId}.json`);
    continue;
  }

  let parsed;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    parsed = JSON.parse(raw);
  } catch (err) {
    errors.push(`[JSON INVÁLIDO] ${topicId}.json: ${err.message}`);
    continue;
  }

  if (!Array.isArray(parsed)) {
    errors.push(`[FORMATO] ${topicId}.json deve conter um array JSON.`);
    continue;
  }

  if (parsed.length !== 15) {
    errors.push(`[CONTAGEM] ${topicId}.json possui ${parsed.length} questões (esperado: 15).`);
  }

  const diffCounts = { facil: 0, intermediario: 0, dificil: 0 };

  parsed.forEach((q, idx) => {
    const loc = `${topicId}.json[${idx}] (${q?.id ?? 'sem-id'})`;
    totalQuestions += 1;

    if (!q || typeof q !== 'object') {
      errors.push(`[OBJETO] ${loc} não é um objeto válido.`);
      return;
    }

    if (typeof q.id !== 'string' || !q.id.trim()) {
      errors.push(`[ID] ${loc} sem id válido.`);
    } else if (seenIds.has(q.id)) {
      errors.push(`[ID DUPLICADO] ${loc}: "${q.id}".`);
    } else {
      seenIds.add(q.id);
    }

    if (q.topicId !== topicId) {
      errors.push(`[TOPIC_ID] ${loc} tem topicId "${q.topicId}", esperado "${topicId}".`);
    }

    if (q.difficulty in diffCounts) {
      diffCounts[q.difficulty] += 1;
    } else {
      errors.push(`[DIFICULDADE] ${loc} tem difficulty inválido: "${q.difficulty}".`);
    }

    if (typeof q.prompt !== 'string' || q.prompt.trim().length < 10) {
      errors.push(`[ENUNCIADO] ${loc} possui prompt vazio ou curto demais.`);
    }

    const signature = `${normalizeText(q.prompt)}||${normalizeText(q.excerpt)}`;
    if (seenSignatures.has(signature)) {
      errors.push(`[DUPLICATA] ${loc} repete prompt+excerpt normalizados.`);
    } else {
      seenSignatures.add(signature);
    }

    if (!Array.isArray(q.options) || q.options.length !== 5) {
      errors.push(`[ALTERNATIVAS] ${loc} deve ter exatamente 5 opções.`);
    } else {
      const optionIds = q.options.map((opt) => opt?.id);
      const uniqueOptionIds = new Set(optionIds);
      const hasAllExpectedIds =
        uniqueOptionIds.size === 5 &&
        EXPECTED_OPTION_IDS.every((expectedId) => uniqueOptionIds.has(expectedId));

      if (!hasAllExpectedIds) {
        errors.push(`[ALTERNATIVAS ID] ${loc} deve conter ids únicos a..e.`);
      }

      const optionTexts = q.options.map((opt) => normalizeText(opt?.text));
      if (new Set(optionTexts).size !== 5) {
        errors.push(`[ALTERNATIVAS TEXTO] ${loc} possui textos de alternativas duplicados.`);
      }

      if (!EXPECTED_OPTION_IDS.includes(q.correctOptionId)) {
        errors.push(`[GABARITO] ${loc} possui correctOptionId inválido: "${q.correctOptionId}".`);
      }

      for (const opt of q.options) {
        if (!opt || typeof opt.text !== 'string' || !opt.text.trim()) {
          errors.push(`[OPÇÃO VAZIA] ${loc} opção "${opt?.id}" está vazia.`);
          continue;
        }
        if (opt.id !== q.correctOptionId) {
          const wrongExp = typeof opt.wrongExplanation === 'string' ? opt.wrongExplanation.trim() : '';
          if (wrongExp.length < 30) {
            errors.push(
              `[WRONG_EXPLANATION] ${loc} opção "${opt.id}" precisa de >= 30 chars (atual: ${wrongExp.length}).`
            );
          }
        }
      }
    }

    const correctExp = typeof q.correctExplanation === 'string' ? q.correctExplanation.trim() : '';
    if (correctExp.length < 60) {
      errors.push(
        `[CORRECT_EXPLANATION] ${loc} precisa de >= 60 chars (atual: ${correctExp.length}).`
      );
    }

    const tip = typeof q.didacticTip === 'string' ? q.didacticTip.trim() : '';
    if (tip.length < 40) {
      errors.push(`[DIDACTIC_TIP] ${loc} precisa de >= 40 chars (atual: ${tip.length}).`);
    }

    const practical = typeof q.practicalExample === 'string' ? q.practicalExample.trim() : '';
    if (practical.length < 40) {
      errors.push(
        `[PRACTICAL_EXAMPLE] ${loc} precisa de >= 40 chars (atual: ${practical.length}).`
      );
    }

    const searchableText = [
      q.theme,
      q.excerpt,
      q.prompt,
      q.correctExplanation,
      q.didacticTip,
      q.practicalExample,
      ...(Array.isArray(q.options) ? q.options.flatMap((o) => [o?.text, o?.wrongExplanation]) : []),
    ]
      .filter(Boolean)
      .join(' ');

    for (const rule of HARD_FORBIDDEN_PATTERNS) {
      if (rule.regex.test(searchableText)) {
        errors.push(`[ESCOPO PROIBIDO] ${loc} contém termo fora de escopo: "${rule.label}".`);
      }
    }

    for (const rule of SOFT_KEYWORD_PATTERNS) {
      if (rule.regex.test(searchableText)) {
        warnings.push(`[AVISO ESCOPO] ${loc} menciona palavra-chave sensível "${rule.label}".`);
      }
    }
  });

  if (diffCounts.facil !== 5 || diffCounts.intermediario !== 6 || diffCounts.dificil !== 4) {
    errors.push(
      `[DISTRIBUIÇÃO] ${topicId}.json tem facil=${diffCounts.facil}, intermediario=${diffCounts.intermediario}, dificil=${diffCounts.dificil} (esperado: 5/6/4).`
    );
  }
}

if (totalQuestions < 300) {
  errors.push(`[TOTAL] Encontradas ${totalQuestions} questões (mínimo: 300, meta: 315).`);
}

console.log(`Validação do banco de questões: ${totalQuestions} questões verificadas em ${EXPECTED_TOPICS.length} tópicos.`);

if (warnings.length > 0) {
  console.log(`\nAvisos (${warnings.length}):`);
  for (const w of warnings.slice(0, 30)) {
    console.log(`  - ${w}`);
  }
  if (warnings.length > 30) {
    console.log(`  ... e mais ${warnings.length - 30} avisos.`);
  }
}

if (errors.length > 0) {
  console.error(`\nErros encontrados (${errors.length}):`);
  for (const e of errors) {
    console.error(`  - ${e}`);
  }
  process.exit(1);
}

console.log('Sucesso: todas as validações estruturais e pedagógicas passaram!');
