export const summary = {
  title: 'Parts list',
  open: 'See parts list',
  empty: 'This build has no parts yet.',
  backToBuild: 'Back to the build',
  notFound: 'Build not found',
  notFoundBody:
    'It may have been deleted, or the link may have been turned off.',
  demoNotice: 'Sample data. Parts and prices marked “Sample” are invented.',
  part: 'Part',
  store: 'Store',
  price: 'Price',
  total: 'Total',
  totalNote: 'Lowest listed prices. Delivery is not included.',
  budget: 'Budget',
  missing: 'Not chosen yet',
  checkedOn: (date: string) => `Price last checked ${date}`,
  verify: 'Check before buying',
  verifyNote:
    'These points could not be confirmed. Ask the store or the manufacturer.',
  pdf: 'Download PDF',
  preparing: 'Preparing PDF',
  pdfFailed: 'The PDF could not be created. Try again, or print this page.',
  print: 'Print',
  edit: 'Edit build',
  generated: (date: string) => `Created with BuildMyPC on ${date}`,

  share: 'Share',
  shareOn: 'Create link',
  shareOff: 'Turn off link',
  copy: 'Copy link',
  copied: 'Link copied',
  link: 'Link to this parts list',
  shareNote:
    'Anyone with the link can see the parts list, its name and budget. They cannot see your account, your other answers or your conversation.',
  shareUnsaved: 'Save the build to share it.',
  shareLocal:
    'No database is connected, so the link works only in this browser.',
  sharedBy:
    'A parts list shared with you. Prices are current, not from when it was shared.',
}
