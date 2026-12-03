import {
  BUDGET_LIMITS,
  MAX_TEXT_LENGTH,
  type Requirements,
} from '@/types/requirements'

type Labels<K extends keyof Requirements> = Record<Requirements[K], string>

const usage: Labels<'usage'> = {
  gaming: 'Gaming',
  programming: 'Programming',
  'video-editing': 'Video editing',
  office: 'Office',
  general: 'General purpose',
}
const cpuPlatform: Labels<'cpuPlatform'> = {
  any: 'No preference',
  AMD: 'AMD',
  Intel: 'Intel',
}
const gpuBrand: Labels<'gpuBrand'> = {
  any: 'No preference',
  NVIDIA: 'NVIDIA',
  AMD: 'AMD',
}
const priority: Labels<'priority'> = {
  performance: 'Performance',
  balanced: 'Balanced',
  aesthetics: 'Aesthetics',
}

export const questionnaire = {
  title: 'Start a build',
  intro: 'Tell us what you need. You can change these answers later.',
  fields: {
    budget: 'Budget in euros',
    usage: 'What is the PC for?',
    cpuPlatform: 'Preferred processor',
    gpuBrand: 'Preferred graphics card',
    priority: 'What matters most?',
    software: 'Games or software you will run',
    notes: 'Anything else',
  } satisfies Record<keyof Requirements, string>,
  options: { usage, cpuPlatform, gpuBrand, priority },
  errors: {
    budget: `Enter a whole number from ${BUDGET_LIMITS.min} to ${BUDGET_LIMITS.max}, without commas or points.`,
    choice: 'Choose one option.',
    text: `Use ${MAX_TEXT_LENGTH} characters or fewer.`,
  },
  optional: '(optional)',
  submit: 'Choose parts',
}

export const builder = {
  title: 'Your build',
  demoNotice:
    'Sample data. These parts, specifications and prices are invented.',
  edit: 'Edit answers',
  restart: 'Start over',
  confirmRestart: 'Start over? This removes your answers and all chosen parts.',
  budget: 'Budget',
  total: 'Total',
  remaining: 'Remaining',
  overBudget: 'Over budget',
  unpriced: (count: number) =>
    count === 1 ? '1 part has no price' : `${count} parts have no price`,
  chosen: 'chosen',
  notChosen: 'not chosen',
  noPrice: 'No price',
  unknownSpec: 'not specified',
  preferred: 'Your preference',
  noOptions: 'The catalogue has no parts of this kind yet.',
  details: 'Details and prices',
  choose: 'Choose',
  replace: 'Replace',
  remove: 'Remove',
  next: (part: string) => `Next: ${part.toLowerCase()}`,
  reportHeading: 'Compatibility',
  reportEmpty: 'Choose two parts that connect to see whether they fit.',
  reportNote:
    'Power figures are estimates and do not guarantee a stable system.',
}
