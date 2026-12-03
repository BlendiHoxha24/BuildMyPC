export const CONTACT_URL = 'https://github.com/BlendiHoxha24/BuildMyPC/issues'

interface LegalText {
  title: string
  intro: string
  sections: { heading: string; body: string }[]
}

const privacy: LegalText = {
  title: 'Privacy policy',
  intro: 'What BuildMyPC stores, where it goes and how to delete it.',
  sections: [
    {
      heading: 'Without an account',
      body: 'Your answers, chosen parts and language are kept in your browser. Clearing the site’s data in your browser deletes them. There are no advertising or tracking cookies.',
    },
    {
      heading: 'With an account',
      body: 'We store your email address, your name if you enter one, and the builds you save, including your answers and your conversation with the assistant. Your password is stored only in scrambled form. Other users and administrators of the site cannot open your builds. Whoever maintains the database could technically access them.',
    },
    {
      heading: 'AI assistant',
      body: 'The assistant uses Google Gemini. When you ask it something, your question, recent messages, answers and chosen parts are sent to Google. Google may use them to improve its products, and people may read them. Your email address is not sent. Do not write anything personal or confidential. If you do not use the assistant, nothing is sent to Google.',
    },
    {
      heading: 'Shared links',
      body: 'A shared link shows the name, budget and parts of one build to anyone who has it. You can turn the link off at any time.',
    },
    {
      heading: 'Services we use',
      body: 'Netlify hosts the site and Supabase hosts the accounts and database. Both may log technical data such as your IP address. Links to stores open their own sites, which have their own policies.',
    },
    {
      heading: 'Deleting your data',
      body: 'Open Account and choose “Delete account”. This deletes your account, saved builds, conversations and shared links straight away. Copies in backups and service logs disappear later, when those expire.',
    },
  ],
}

const terms: LegalText = {
  title: 'Terms of use',
  intro: 'What you can expect from BuildMyPC, and what we ask of you.',
  sections: [
    {
      heading: 'We do not sell anything',
      body: 'BuildMyPC helps you choose parts. You buy from a store, under that store’s terms. We are not affiliated with the stores or manufacturers listed.',
    },
    {
      heading: 'Check before you buy',
      body: 'Specifications, prices and stock can be wrong or out of date. Compatibility results and power figures are guidance, not a guarantee. Confirm them with the store or manufacturer.',
    },
    {
      heading: 'AI assistant',
      body: 'The assistant can make mistakes. To use it you must be 18 or older, and not be in the European Economic Area, Switzerland or the United Kingdom.',
    },
    {
      heading: 'Using the site',
      body: 'Do not try to access other people’s data, overload the site or break the law with it. We may close accounts that do.',
    },
    {
      heading: 'No guarantee',
      body: 'The site is free and provided as it is. It may change or stop at any time, so keep your own copy of builds that matter to you.',
    },
  ],
}

export const legal = {
  updated: 'Last updated: 3 December 2026',
  contact: 'Questions? Contact us on GitHub. Messages there are public.',
  privacy,
  terms,
}
