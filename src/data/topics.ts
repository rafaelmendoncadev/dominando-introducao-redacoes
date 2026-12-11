import type { TopicId, TopicMeta } from '@/types/quiz';

export const TOPICS: TopicMeta[] = [
  {
    id: 'funcao-introducao',
    title: 'Função da introdução na redação dissertativo-argumentativa',
    shortTitle: 'Função da introdução',
    category: 'Fundamentos e Estrutura',
    description:
      'Compreender o papel do primeiro parágrafo para situar o leitor, apresentar o tema e anunciar o projeto de texto.',
    order: 1,
  },
  {
    id: 'estrutura-paragrafo',
    title: 'Estrutura do parágrafo introdutório',
    shortTitle: 'Estrutura do parágrafo',
    category: 'Fundamentos e Estrutura',
    description:
      'Organizar a introdução em etapas equilibradas: contextualização, recorte temático e tese com direcionamento argumentativo.',
    order: 2,
  },
  {
    id: 'contextualizacao-tema',
    title: 'Contextualização do tema',
    shortTitle: 'Contextualização do tema',
    category: 'Fundamentos e Estrutura',
    description:
      'Conectar a proposta de redação a uma situação concreta, cultural ou social pertinente antes de formular a tese.',
    order: 3,
  },
  {
    id: 'apresentacao-delimitacao',
    title: 'Apresentação e delimitação do tema',
    shortTitle: 'Apresentação e delimitação',
    category: 'Fundamentos e Estrutura',
    description:
      'Explicitar todas as palavras-chave e os recortes espaciais, temporais e sociais da frase temática logo no início.',
    order: 4,
  },
  {
    id: 'formulacao-tese',
    title: 'Formulação da tese',
    shortTitle: 'Formulação da tese',
    category: 'Tese e Argumentação',
    description:
      'Construir uma afirmação clara, defensável e objetiva que sintetize o ponto de vista central da redação.',
    order: 5,
  },
  {
    id: 'posicionamento-autor',
    title: 'Identificação do posicionamento do autor',
    shortTitle: 'Posicionamento do autor',
    category: 'Tese e Argumentação',
    description:
      'Distinguir passagens meramente expositivas de trechos em que o autor assume juízo de valor crítico e argumentativo.',
    order: 6,
  },
  {
    id: 'apresentacao-argumentos',
    title: 'Apresentação dos argumentos que serão desenvolvidos',
    shortTitle: 'Apresentação dos argumentos',
    category: 'Tese e Argumentação',
    description:
      'Antecipar de forma sintética na introdução os dois eixos ou causas que nortearão os parágrafos seguintes.',
    order: 7,
  },
  {
    id: 'repertorio-sociocultural',
    title: 'Utilização de repertório sociocultural na introdução',
    shortTitle: 'Repertório sociocultural',
    category: 'Repertório e Estratégias',
    description:
      'Mobilizar referências legitimadas e produtivas (leis, pensadores, obras ou fatos) articuladas ao tema.',
    order: 8,
  },
  {
    id: 'contextualizacao-historica-cultural-social',
    title: 'Contextualização histórica, cultural e social',
    shortTitle: 'Contexto histórico e social',
    category: 'Repertório e Estratégias',
    description:
      'Situar o problema em sua dimensão histórica, cultural ou social para dar profundidade à abertura do texto.',
    order: 9,
  },
  {
    id: 'introducao-definicao',
    title: 'Introdução por definição',
    shortTitle: 'Introdução por definição',
    category: 'Repertório e Estratégias',
    description:
      'Iniciar o texto conceituando um termo-chave do tema de modo preciso e funcional para a argumentação.',
    order: 10,
  },
  {
    id: 'introducao-comparacao',
    title: 'Introdução por comparação',
    shortTitle: 'Introdução por comparação',
    category: 'Repertório e Estratégias',
    description:
      'Estabelecer paralelos ou contrastes entre épocas, realidades sociais ou cenários para evidenciar o problema.',
    order: 11,
  },
  {
    id: 'introducao-citacao',
    title: 'Introdução por citação',
    shortTitle: 'Introdução por citação',
    category: 'Repertório e Estratégias',
    description:
      'Integrar falas ou conceitos de autores e documentos oficiais de forma orgânica ao recorte temático.',
    order: 12,
  },
  {
    id: 'introducao-alusao-historica',
    title: 'Introdução por alusão histórica',
    shortTitle: 'Alusão histórica',
    category: 'Repertório e Estratégias',
    description:
      'Retomar um marco histórico pertinente e compará-lo ao cenário contemporâneo para fundamentar a tese.',
    order: 13,
  },
  {
    id: 'introducao-problematizacao',
    title: 'Introdução por problematização',
    shortTitle: 'Problematização',
    category: 'Repertório e Estratégias',
    description:
      'Evidenciar contradições, tensões ou impasses da realidade brasileira para justificar a relevância do debate.',
    order: 14,
  },
  {
    id: 'uso-conectivos',
    title: 'Uso de conectivos na introdução',
    shortTitle: 'Uso de conectivos',
    category: 'Coesão e Estilo',
    description:
      'Empregar operadores argumentativos e articuladores adequados entre períodos para marcar oposição, causa ou consequência.',
    order: 15,
  },
  {
    id: 'coesao-coerencia',
    title: 'Coesão e coerência do parágrafo introdutório',
    shortTitle: 'Coesão e coerência',
    category: 'Coesão e Estilo',
    description:
      'Garantir continuidade referencial, progressão lógica entre repertório e tese e ausência de contradições internas.',
    order: 16,
  },
  {
    id: 'clareza-objetividade-formalidade',
    title: 'Clareza, objetividade e linguagem formal',
    shortTitle: 'Clareza e formalidade',
    category: 'Coesão e Estilo',
    description:
      'Redigir períodos diretos na norma-padrão, evitando prolixidade, gírias, clichês e marcas de oralidade.',
    order: 17,
  },
  {
    id: 'introducoes-inadequadas',
    title: 'Identificação de introduções inadequadas',
    shortTitle: 'Introduções inadequadas',
    category: 'Diagnóstico e Reescrita',
    description:
      'Reconhecer falhas estruturais graves, como ausência de tese, períodos soltos, senso comum ou quebra de gênero.',
    order: 18,
  },
  {
    id: 'teses-vagas',
    title: 'Identificação de teses vagas ou mal formuladas',
    shortTitle: 'Teses vagas',
    category: 'Diagnóstico e Reescrita',
    description:
      'Detectar afirmações genéricas, óbvias ou puramente descritivas que não sustentam um projeto argumentativo.',
    order: 19,
  },
  {
    id: 'fuga-tangenciamento',
    title: 'Fuga e tangenciamento do tema na introdução',
    shortTitle: 'Fuga e tangenciamento',
    category: 'Diagnóstico e Reescrita',
    description:
      'Diferenciar abordagem completa do tema de recortes parciais (tangenciamento) ou abandono total da proposta (fuga).',
    order: 20,
  },
  {
    id: 'correcao-reestruturacao',
    title: 'Correção e reestruturação de introduções',
    shortTitle: 'Correção e reestruturação',
    category: 'Diagnóstico e Reescrita',
    description:
      'Selecionar a reescrita mais eficaz para corrigir problemas de tese, coesão, recorte temático ou repertório.',
    order: 21,
  },
];

export const TOPIC_MAP: Record<TopicId, TopicMeta> = TOPICS.reduce(
  (acc, topic) => {
    acc[topic.id] = topic;
    return acc;
  },
  {} as Record<TopicId, TopicMeta>
);
