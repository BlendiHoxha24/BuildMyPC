import type { Messages } from '@/i18n/en'
import { MAX_BUILD_NAME } from '@/types/build'

export const catalogue: Messages['catalogue'] = {
  title: 'Pjesët',
  intro:
    'Modele të sakta, me çmime nga dyqanet në Kosovë. Blen nga dyqani, jo nga ne.',
  demoNotice:
    'Të dhëna shembull. Produktet, specifikimet dhe çmimet me shenjën “Shembull” janë të trilluara.',
  sample: 'Shembull',
  all: 'Të gjitha',
  categories: 'Kategoritë',
  search: 'Kërko',
  searchHint: 'Marka, modeli ose numri i pjesës',
  brand: 'Marka',
  anyBrand: 'Çdo markë',
  minPrice: 'Çmimi nga (€)',
  maxPrice: 'Çmimi deri (€)',
  sort: 'Rendit sipas',
  sorts: {
    name: 'Emrit',
    cheapest: 'Çmimit më të ulët',
    dearest: 'Çmimit më të lartë',
  },
  clear: 'Hiq filtrat',
  count: (n) => (n === 1 ? '1 pjesë' : `${n} pjesë`),
  noResults: 'Asnjë pjesë nuk u përgjigjet këtyre filtrave.',
  empty: 'Katalogu ende nuk ka pjesë.',
  pages: 'Faqet',
  page: (page, total) => `Faqja ${page} nga ${total}`,
  previous: 'Mbrapa',
  next: 'Përpara',
  noPrice: 'Çmimi nuk disponohet',
  storeCount: (n) => (n === 1 ? '1 dyqan' : `${n} dyqane`),
  compare: 'Krahaso',
  compareTitle: 'Krahaso pjesët',
  compareSelected: (n) => `Krahaso ${n} pjesë`,
  compareHint: 'Zgjidh deri në 4 pjesë për t’i krahasuar.',
  compareEmpty:
    'Zgjidh një kategori në katalog, pastaj shëno pjesët që do të krahasosh.',
  browse: 'Shfleto pjesët',
  specs: 'Specifikimet',
  specSource: 'Burimi i këtyre specifikimeve',
  yes: 'Po',
  no: 'Jo',
  none: 'Asnjë',
  partNumber: 'Numri i pjesës',
  barcode: 'Barkodi',
  fit: 'Me konfigurimin tënd',
  fitEmpty: 'Zgjidh pjesë të tjera për të parë nëse kjo përputhet me to.',
  offers: 'Çmimet',
  noOffers: 'Asnjë dyqan në katalog nuk e ka këtë pjesë.',
  store: 'Dyqani',
  price: 'Çmimi',
  stock: 'Disponueshmëria',
  availability: {
    'in-stock': 'Në stok',
    'out-of-stock': 'E shitur',
    unknown: 'Pyet dyqanin',
  },
  checked: 'Kontrolluar së fundi',
  outdated: 'I vjetruar',
  verified: 'Çmim i kontrolluar nga ne',
  unverified: 'Ende i pakontrolluar nga ne',
  visit: 'Shiko në dyqan',
  sampleOffer: 'Shembull, pa faqe reale',
  newTab: '(hapet në skedë të re)',
  lowest: 'Më i ulëti',
  history: 'Ndryshimet e çmimit',
  priceNote:
    'Çmimet dhe stoku mund të ndryshojnë në çdo kohë. Konfirmoji me dyqanin para se të blesh.',
  notFound: 'Kjo pjesë nuk është në katalog',
  notFoundBody: 'Mund të jetë hequr. Kërko një tjetër.',
}

export const stores: Messages['stores'] = {
  title: 'Dyqanet',
  intro:
    'Dyqane në Kosovë që shesin pjesë kompjuteri. Nuk jemi të lidhur me to.',
  offers: (n) =>
    n === 0
      ? 'Ende pa çmime të importuara'
      : n === 1
        ? '1 çmim në katalog'
        : `${n} çmime në katalog`,
  visit: 'Vizito dyqanin',
  note: 'Çmimet vijnë nga skedarë që i jep dyqani ose i shkruan një administrator. Nuk i mbledhim automatikisht.',
}

export const account: Messages['account'] = {
  signIn: 'Hyr',
  signOut: 'Dil',
  register: 'Krijo llogari',
  signInIntro:
    'Hyr për t’i ruajtur konfigurimet dhe për t’i hapur në çdo pajisje.',
  registerIntro: 'Ruaji konfigurimet dhe hapi në çdo pajisje.',
  email: 'Email-i',
  password: 'Fjalëkalimi',
  newPassword: 'Fjalëkalimi i ri',
  passwordHint: (min) => `Së paku ${min} shkronja.`,
  emailError: 'Shkruaj një email të vlefshëm.',
  passwordError: (min) => `Përdor së paku ${min} shkronja.`,
  errors: {
    credentials: 'Email-i ose fjalëkalimi është gabim.',
    unconfirmed: 'Konfirmo së pari email-in. Përdor lidhjen që të dërguam.',
    exists: 'Ekziston një llogari me këtë email. Hyr me të.',
    weakPassword: 'Zgjidh një fjalëkalim më të fortë.',
    samePassword: 'Zgjidh një fjalëkalim që nuk e përdor tashmë.',
    tooMany: 'Shumë përpjekje. Prit disa minuta, pastaj provo përsëri.',
    other: 'Nuk funksionoi. Kontrollo lidhjen dhe provo përsëri.',
  },
  noAccount: 'Nuk ke llogari?',
  haveAccount: 'Ke tashmë llogari?',
  forgot: 'E ke harruar fjalëkalimin?',
  confirmTitle: 'Kontrollo email-in',
  confirmBody: (email) =>
    `Dërguam një lidhje te ${email}. Hape për ta përfunduar krijimin e llogarisë.`,
  resetTitle: 'Rivendos fjalëkalimin',
  resetIntro: 'Do të të dërgojmë një lidhje për të zgjedhur fjalëkalim të ri.',
  sendLink: 'Dërgo lidhjen',
  linkSent: 'Nëse ky email ka llogari, lidhja është rrugës.',
  changePassword: 'Ndrysho fjalëkalimin',
  passwordChanged: 'Fjalëkalimi u ndryshua',
  title: 'Llogaria',
  displayName: 'Emri',
  saveProfile: 'Ruaj emrin',
  profileSaved: 'Emri u ruajt',
  deleteTitle: 'Fshi llogarinë',
  deleteBody:
    'Kjo fshin përgjithmonë llogarinë, konfigurimet e ruajtura dhe lidhjet e shpërndara.',
  deleteConfirm:
    'Të fshihet llogaria dhe të gjitha konfigurimet e ruajtura? Kjo nuk mund të kthehet.',
  unavailableTitle: 'Llogaritë nuk janë të disponueshme',
  unavailableBody:
    'Nuk ka bazë të dhënash të lidhur. Konfigurimet ruhen në këtë shfletues.',
  deniedTitle: 'Vetëm për administratorë',
  deniedBody: 'Llogaria jote nuk ka qasje në këtë faqe.',
}

export const builds: Messages['builds'] = {
  title: 'Konfigurimet e mia',
  intro: 'Konfigurimet e ruajtura hapen me specifikimet dhe çmimet e tanishme.',
  localNote:
    'Nuk ka bazë të dhënash të lidhur. Konfigurimet dhe lidhjet punojnë vetëm në këtë shfletues.',
  empty: 'Ende nuk ke ruajtur konfigurim.',
  parts: (n) => (n === 1 ? '1 pjesë' : `${n} pjesë`),
  updated: (date) => `Ruajtur më ${date}`,
  open: 'Hape',
  summary: 'Lista e pjesëve',
  rename: 'Riemërto',
  duplicate: 'Kopjo',
  copyOf: (name) => `Kopje e ${name}`.slice(0, MAX_BUILD_NAME),
  delete: 'Fshi',
  confirmDelete: (name) => `Të fshihet “${name}”? Kjo nuk mund të kthehet.`,
  newName: 'Emri i ri',
  saveName: 'Ruaj emrin',
  cancel: 'Anulo',
  shared: 'I shpërndarë',
  failed: 'Nuk funksionoi. Provo përsëri.',
  replaceDraft:
    'Të hapet ky konfigurim? Ndryshimet e paruajtura në konfigurimin e tanishëm do të humbasin.',
  name: 'Emri i konfigurimit',
  defaultName: 'Kompjuteri im',
  save: 'Ruaj konfigurimin',
  saved: 'Konfigurimi u ruajt',
  signInToSave: 'Hyr për ta ruajtur',
  removedParts: (n) =>
    n === 1
      ? '1 pjesë nuk është më në katalog dhe u hoq.'
      : `${n} pjesë nuk janë më në katalog dhe u hoqën.`,
}
