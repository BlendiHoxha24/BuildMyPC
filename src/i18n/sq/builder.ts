import type { Messages } from '@/i18n/en'
import { BUDGET_LIMITS, MAX_TEXT_LENGTH } from '@/types/requirements'

export const questionnaire: Messages['questionnaire'] = {
  title: 'Fillo një konfigurim',
  intro: 'Na trego çfarë të duhet. Përgjigjet mund t’i ndryshosh më vonë.',
  fields: {
    budget: 'Buxheti në euro',
    usage: 'Për çfarë do ta përdorësh kompjuterin?',
    cpuPlatform: 'Procesori i preferuar',
    gpuBrand: 'Karta grafike e preferuar',
    priority: 'Çfarë ka më shumë rëndësi?',
    software: 'Lojërat ose programet që do të përdorësh',
    notes: 'Diçka tjetër',
  },
  options: {
    usage: {
      gaming: 'Lojëra',
      programming: 'Programim',
      'video-editing': 'Montim videosh',
      office: 'Punë zyre',
      general: 'Përdorim i përgjithshëm',
    },
    cpuPlatform: { any: 'Pa preferencë', AMD: 'AMD', Intel: 'Intel' },
    gpuBrand: { any: 'Pa preferencë', NVIDIA: 'NVIDIA', AMD: 'AMD' },
    priority: {
      performance: 'Performanca',
      balanced: 'Baraspesha',
      aesthetics: 'Pamja',
    },
  },
  errors: {
    budget: `Shkruaj një numër të plotë nga ${BUDGET_LIMITS.min} deri në ${BUDGET_LIMITS.max}, pa presje a pika.`,
    choice: 'Zgjidh një mundësi.',
    text: `Përdor më së shumti ${MAX_TEXT_LENGTH} shkronja.`,
  },
  optional: '(jo e detyrueshme)',
  submit: 'Zgjidh pjesët',
}

export const builder: Messages['builder'] = {
  title: 'Konfigurimi yt',
  demoNotice:
    'Të dhëna shembull. Pjesët dhe çmimet me shenjën “Shembull” janë të trilluara.',
  edit: 'Ndrysho përgjigjet',
  restart: 'Fillo nga e para',
  confirmRestart:
    'Të fillojmë nga e para? Kjo i heq përgjigjet dhe të gjitha pjesët e zgjedhura.',
  budget: 'Buxheti',
  total: 'Gjithsej',
  remaining: 'Të mbetura',
  overBudget: 'Mbi buxhet',
  unpriced: (count) =>
    count === 1 ? '1 pjesë nuk ka çmim' : `${count} pjesë nuk kanë çmim`,
  chosen: 'e zgjedhur',
  notChosen: 'e pazgjedhur',
  noPrice: 'Çmimi nuk disponohet',
  unknownSpec: 'E papërcaktuar',
  preferred: 'Preferenca jote',
  noOptions: 'Katalogu ende nuk ka pjesë të këtij lloji.',
  details: 'Detajet dhe çmimet',
  choose: 'Zgjidh',
  replace: 'Zëvendëso',
  remove: 'Hiq',
  next: (part) => `Vazhdo te: ${part.toLowerCase()}`,
  reportHeading: 'Përputhshmëria',
  reportEmpty: 'Zgjidh dy pjesë që lidhen për të parë nëse përputhen.',
  reportNote:
    'Shifrat e fuqisë janë vlerësime dhe nuk garantojnë një sistem të qëndrueshëm.',
}

export const assistant: Messages['assistant'] = {
  heading: (part) => `Sugjerimi: ${part.toLowerCase()}`,
  byRules:
    'E zgjedhur me rregulla të caktuara, sipas buxhetit, përgjigjeve dhe përputhshmërisë.',
  byAi: 'E zgjedhur nga asistenti me AI. Rregullat e kontrolluan përputhshmërinë.',
  withinTarget: (price) =>
    `Është brenda shumës prej ${price} që sugjerojmë për këtë pjesë.`,
  aboveTarget: (price) =>
    `Kushton më shumë se ${price}, sa sugjerojmë për këtë pjesë.`,
  noPrice:
    'Çmimi nuk disponohet: asnjë dyqan në katalog nuk ka çmim të verifikuar për të.',
  preferred: 'Është marka që preferon.',
  accept: 'Prano',
  another: 'Trego një tjetër',
  none: 'Nuk ka më pjesë të përputhshme të këtij lloji.',
  startAgain: 'Fillo përsëri nga e para',
  optional:
    'Procesori yt ka grafikë të integruar, prandaj për këtë përdorim mund të bësh edhe pa kartë të veçantë.',
  chosen: (part) => `${part}: tashmë e zgjedhur`,
  continue: (part) => `Vazhdo me: ${part.toLowerCase()}`,
  complete:
    'Të gjitha pjesët janë zgjedhur. Kontrollo listën e pjesëve para se të blesh.',
  chat: 'Pyet asistentin me AI',
  signIn: 'Hyr për të pyetur asistentin me AI',
  question: 'Pyetja jote',
  placeholder: 'Për shembull: a ka ndonjë më të qetë?',
  send: 'Dërgo',
  thinking: 'Po kërkoj përgjigje',
  retry: 'Provo përsëri',
  you: 'Ti',
  assistant: 'Asistenti',
  proposed: 'Sugjeroi një pjesë, që shihet më lart.',
  clear: 'Fshije bisedën',
  consentData:
    'Asistenti është Google Gemini. Pyetjet, përgjigjet dhe pjesët e zgjedhura i dërgohen Google, që mund t’i përdorë për t’i përmirësuar produktet e veta. Mund t’i lexojnë njerëz, prandaj mos shkruaj asgjë personale.',
  consentWho:
    'Duhet të jesh 18 vjeç ose më i madh, dhe të mos jesh në Zonën Ekonomike Evropiane, Zvicër ose Mbretëri të Bashkuar.',
  agree: 'Kjo vlen për mua, vazhdo',
  errors: {
    signedOut: 'Hyr në llogari për të pyetur asistentin.',
    limit:
      'Asistenti është i zënë ose e ke arritur kufirin për këtë orë. Provo më vonë.',
    notConfigured:
      'Asistenti me AI ende nuk është vënë në punë. Sugjerimet më lart funksionojnë.',
    refused:
      'Asistenti nuk mund të ndihmojë me këtë. Pyet për pjesë kompjuteri.',
    failed: 'Nuk erdhi përgjigje. Sugjerimet më lart funksionojnë.',
  },
}

export const summary: Messages['summary'] = {
  title: 'Lista e pjesëve',
  open: 'Shiko listën e pjesëve',
  empty: 'Ky konfigurim ende nuk ka pjesë.',
  backToBuild: 'Kthehu te konfigurimi',
  notFound: 'Konfigurimi nuk u gjet',
  notFoundBody: 'Mund të jetë fshirë, ose lidhja mund të jetë çaktivizuar.',
  demoNotice:
    'Të dhëna shembull. Pjesët dhe çmimet me shenjën “Shembull” janë të trilluara.',
  total: 'Gjithsej',
  totalNote: 'Çmimet më të ulëta të listuara. Dërgesa nuk përfshihet.',
  budget: 'Buxheti',
  missing: 'Ende të pazgjedhura',
  checkedOn: (date) => `Çmimi u kontrollua më ${date}`,
  pdf: 'Shkarko PDF',
  preparing: 'Po përgatitet PDF-ja',
  pdfFailed: 'PDF-ja nuk u krijua. Provo përsëri ose printoje faqen.',
  print: 'Printo',
  generated: (date) => `Krijuar me BuildMyPC më ${date}`,
  share: 'Shpërndaje',
  shareOn: 'Krijo lidhje',
  shareOff: 'Çaktivizo lidhjen',
  copy: 'Kopjo lidhjen',
  copied: 'Lidhja u kopjua',
  link: 'Lidhja për këtë listë pjesësh',
  shareNote:
    'Kushdo që ka lidhjen sheh listën e pjesëve, emrin dhe buxhetin. Nuk sheh llogarinë tënde, përgjigjet e tjera a bisedën.',
  shareUnsaved: 'Ruaje konfigurimin për ta shpërndarë.',
  shareLocal:
    'Nuk ka bazë të dhënash të lidhur, prandaj lidhja punon vetëm në këtë shfletues.',
  sharedBy:
    'Listë pjesësh që u shpërnda me ty. Çmimet janë ato të tanishmet, jo të ditës kur u shpërnda.',
}
