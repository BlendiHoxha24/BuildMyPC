import type { Messages } from '@/i18n/en'

export const admin: Messages['admin'] = {
  title: 'Administrimi',
  localNote:
    'Nuk ka bazë të dhënash të lidhur. Ndryshimet mbeten në këtë shfletues dhe askush tjetër nuk i sheh.',
  nav: 'Faqet e administrimit',
  overview: 'Përmbledhje',
  products: 'Produktet',
  stores: 'Dyqanet',
  import: 'Importi',
  activity: 'Aktiviteti',
  quality: {
    drafts: 'Drafte, të fshehura nga vizitorët',
    unidentified: 'Pa barkod a numër pjese',
    incomplete: 'U mungojnë specifikime',
    unlisted: 'Nuk i ka asnjë dyqan',
    staleOffers: 'Çmime të vjetruara',
    unverifiedOffers: 'Çmime ende të pakontrolluara nga ne',
  },
  qualityTitle: 'Cilësia e të dhënave',
  allGood: 'Asgjë nuk kërkon vëmendje.',
  andMore: (n) => `dhe ${n} të tjera`,
  categories: 'Kategoritë që shohin vizitorët',
  newProduct: 'Produkt i ri',
  kind: 'Lloji i pjesës',
  name: 'Emri i saktë i modelit',
  status: 'Gjendja',
  statuses: {
    approved: 'I miratuar, e shohin vizitorët',
    draft: 'Draft, i fshehur',
  },
  imageUrl: 'Lidhja e fotos',
  imageHint:
    'Vetëm foto që ke të drejtë t’i përdorësh. Duhet të fillojë me https://',
  sourceUrl: 'Lidhja te specifikimet e prodhuesit',
  specsTitle: 'Specifikimet',
  specsNote:
    'Kopjoji vlerat nga prodhuesi. Lëre fushën bosh nëse vlera nuk dihet, dhe shkruaj “none” ose 0 nëse nuk ka asnjë.',
  specHints: {
    list: (options) =>
      options
        ? `Ndaji me pikëpresje. Lejohen: ${options}`
        : 'Ndaji me pikëpresje.',
    cpuSupport:
      'Për shembull: Ryzen 7000; Ryzen 9000@2.0 (seria@BIOS-i minimal)',
    storageConnectors: 'Për shembull: M.2 NVMe=2; SATA=4',
    powerConnectors: 'Për shembull: sixPin=0; eightPin=2; twelveVhpwr=0',
  },
  unknown: 'Nuk dihet',
  save: 'Ruaj',
  saved: 'U ruajt',
  delete: 'Fshi',
  confirmDelete: (name) => `Të fshihet “${name}”? Kjo nuk mund të kthehet.`,
  inUse:
    'Nuk u fshi. Nëse e përdorin konfigurime të ruajtura, ktheje në draft.',
  invalid: 'Kontrollo këtë vlerë.',
  required: 'Plotësoje këtë.',
  duplicateProduct: 'Një produkt tjetër është i njëjti model.',
  failed: 'Ndryshimi nuk u ruajt. Provo përsëri.',
  offersTitle: 'Çmimet në dyqane',
  noStores: 'Shto së pari një dyqan.',
  addOffer: 'Shto ose zëvendëso një çmim',
  productUrl: 'Lidhja te produkti në faqen e dyqanit',
  sku: 'Kodi i produktit në dyqan',
  wrongSite: 'Lidhja duhet të jetë në faqen e dyqanit.',
  confirmOffer: 'E kontrollova: çmimi është i saktë sot',
  newStore: 'Dyqan i ri',
  storeName: 'Emri i dyqanit',
  website: 'Faqja',
  componentsUrl: 'Lidhja te pjesët e kompjuterit',
  offerCount: (n) => (n === 1 ? '1 çmim' : `${n} çmime`),
  importTitle: 'Importo një skedar',
  importProducts: 'Produkte',
  importOffers: 'Çmime dyqanesh',
  what: 'Çfarë përmban skedari?',
  store: 'Dyqani',
  format: 'Formati i skedarit',
  template: 'Shkarko shabllonin bosh',
  export: 'Shkarko produktet e tanishme',
  file: 'Skedari',
  fileHint:
    'CSV ose XML, deri në 5 MB dhe 10.000 rreshta. Ende nuk ruhet asgjë.',
  tooLarge:
    'Skedari është më i madh se 5 MB ose ka më shumë se 10.000 rreshta.',
  unreadable: 'Skedari nuk u lexua.',
  missingColumns: (names) => `Nuk mund të importohet asgjë. Mungojnë: ${names}`,
  unknownColumns: (names) => `Kolona të shpërfillura: ${names}`,
  row: 'Rreshti',
  item: 'Artikulli',
  result: 'Rezultati',
  rowStatuses: {
    new: 'I ri',
    update: 'Përditësim',
    unchanged: 'Pa ndryshim',
    rejected: 'I refuzuar',
  },
  issues: {
    malformed: 'Rreshti ka më shumë ose më pak qeliza se kreu i tabelës.',
    invalid: '{column}: “{value}” nuk është e vlefshme.',
    required: '{column} mungon.',
    duplicate: 'Një rresht më parë në këtë skedar është i njëjti produkt.',
    conflict:
      'Përputhet me më shumë se një produkt, ose me një lloj tjetër pjese: {value}',
    unmatched: 'Asnjë produkt në katalog nuk është pikërisht ky model: {value}',
    ambiguous:
      'Disa produkte përputhen me “{value}”. Shto barkodin ose numrin e pjesës.',
    wrongSite: 'Lidhja nuk është në faqen e këtij dyqani: {value}',
  },
  issueNote: 'Detajet',
  commit: (n) => (n === 1 ? 'Importo 1 rresht' : `Importo ${n} rreshta`),
  nothingToImport: 'Nuk ka çfarë të importohet.',
  imported: (accepted, rejected) =>
    `Të importuara: ${accepted}. Të refuzuara: ${rejected}.`,
  shownOf: (shown, total) =>
    `Shfaqen ${shown} nga ${total} rreshta, të refuzuarit të parët.`,
  downloadIssues: 'Shkarko rreshtat e refuzuar',
  formats: {
    csv: 'Shablloni i BuildMyPC (CSV)',
    shopify: 'Eksport produktesh nga Shopify (CSV)',
    'google-merchant': 'Google Merchant (XML)',
  },
  runs: 'Importet',
  noRuns: 'Ende pa importe.',
  runResult: (accepted, rejected) =>
    `${accepted} të importuara, ${rejected} të refuzuara`,
  audit: 'Ndryshimet',
  noAudit: 'Ende pa ndryshime.',
}
