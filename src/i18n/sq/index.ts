import type { Messages } from '@/i18n/en'
import { admin } from '@/i18n/sq/admin'
import { assistant, builder, questionnaire, summary } from '@/i18n/sq/builder'
import { account, builds, catalogue, stores } from '@/i18n/sq/catalogue'
import {
  checks,
  missingSpec,
  reasons,
  specs,
  specValues,
  statuses,
} from '@/i18n/sq/compatibility'
import { legal } from '@/i18n/sq/legal'

export const sq: Messages = {
  parts: {
    cpu: 'Procesori',
    motherboard: 'Pllaka amë',
    ram: 'Memoria',
    gpu: 'Karta grafike',
    storage: 'Disku',
    psu: 'Ushqyesi',
    case: 'Kasa',
    cooler: 'Ftohësi',
  },
  checks,
  missingSpec,
  reasons,
  specs,
  specValues,
  statuses,
  catalogue,
  stores,
  account,
  builds,
  summary,
  admin,
  assistant,
  legal,
  loading: 'Po ngarkohet',
  questionnaire,
  builder,
  nav: {
    label: 'Kryesor',
    home: 'Ballina e BuildMyPC',
    howItWorks: 'Si funksionon',
    components: 'Pjesët',
    stores: 'Dyqanet',
    builds: 'Konfigurimet e mia',
    admin: 'Administrimi',
    startBuild: 'Fillo një konfigurim',
    menu: 'Menyja',
    language: 'Gjuha',
    skip: 'Kalo te përmbajtja',
  },
  footer: {
    noSales:
      'BuildMyPC nuk shet pjesë. Blen drejtpërdrejt nga dyqani që zgjedh.',
  },
  home: {
    title: 'BuildMyPC: pjesë kompjuteri të përputhshme me çmime në Kosovë',
    heading: 'Pjesë kompjuteri që përputhen, me çmime në Kosovë',
    intro:
      'Cakto buxhetin dhe trego për çfarë të duhet kompjuteri. Merr një sugjerim në një kohë, të kontrolluar me pjesët që ke zgjedhur.',
  },
  board: {
    label: 'Pjesët e kompjuterit',
    hint: 'Zgjidh një pjesë për të parë me çfarë duhet të përputhet.',
    mustMatch: (part) => `Çfarë kontrollojmë për: ${part.toLowerCase()}`,
  },
  steps: {
    heading: 'Si funksionon',
    items: [
      {
        title: 'Cakto buxhetin',
        body: 'Shkruaj shumën në euro, për çfarë do ta përdorësh kompjuterin dhe markat që preferon.',
      },
      {
        title: 'Zgjidh pjesë pas pjese',
        body: 'Asistenti sugjeron një pjesë. Pranoje, refuzoje ose kërko një tjetër.',
      },
      {
        title: 'Merre listën dhe bli',
        body: 'Merr modelet e sakta, specifikimet, çmimet dhe lidhjet e dyqaneve. Ruaje, shpërndaje ose shkarko PDF.',
      },
    ],
    verification:
      'Asistenti vetëm sugjeron. Rregulla të caktuara vendosin nëse pjesët përputhen, dhe kur mungon një specifikim pjesa shënohet “Duhet verifikuar”.',
  },
  prices: {
    heading: 'Shiko cili dyqan është më i lirë për secilën pjesë',
    body: 'Çmimi më i ulët i disponueshëm është i shënuar. Blen nga dyqani, jo nga ne.',
    demoNotice:
      'Të dhëna shembull. Këto produkte, dyqane dhe çmime janë të trilluara.',
    part: 'Pjesa',
    lowest: 'Më i ulëti',
    notListed: 'Nuk e ka',
    soldOut: 'E shitur',
    total: 'Gjithsej me çmimet më të ulëta',
  },
  notFound: {
    title: 'Faqja nuk u gjet',
    body: 'Kontrollo adresën ose kthehu në ballinë.',
  },
  error: {
    title: 'Kjo faqe nuk u shfaq',
    body: 'Kontrollo lidhjen, pastaj ringarko faqen.',
    reload: 'Ringarko',
  },
  backHome: 'Shko në ballinë',
}
