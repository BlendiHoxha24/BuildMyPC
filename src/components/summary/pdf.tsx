import {
  Document,
  Font,
  Link,
  Page,
  pdf,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer'
import bold from '@fontsource/archivo/files/archivo-latin-ext-700-normal.woff?url'
import regular from '@fontsource/archivo/files/archivo-latin-ext-400-normal.woff?url'
import latinBold from '@fontsource/archivo/files/archivo-latin-700-normal.woff?url'
import latin from '@fontsource/archivo/files/archivo-latin-400-normal.woff?url'
import { isStale } from '@/catalogue/offers'
import type { LocaleValue } from '@/context/LocaleContext'
import type { BuildSummary } from '@/state/buildSummary'
import { explain } from '@/utils/explain'
import { formatDate } from '@/utils/formatDate'
import { formatPrice } from '@/utils/formatPrice'
import { highlightedSpecs } from '@/utils/partSpecs'

Font.register({
  family: 'Archivo',
  fonts: [{ src: latin }, { src: latinBold, fontWeight: 700 }],
})
Font.register({
  family: 'Archivo Ext',
  fonts: [{ src: regular }, { src: bold, fontWeight: 700 }],
})
// Model names must not be split by English hyphenation rules.
Font.registerHyphenationCallback((word) => [word])

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: ['Archivo', 'Archivo Ext'],
    fontSize: 9.5,
    lineHeight: 1.4,
    color: '#12251f',
  },
  title: { fontSize: 22, fontWeight: 700, lineHeight: 1.2, marginBottom: 6 },
  heading: { fontSize: 13, fontWeight: 700, marginTop: 20, marginBottom: 4 },
  soft: { color: '#4b5f58' },
  notice: { backgroundColor: '#f7e8ca', padding: 5, marginTop: 8 },
  row: {
    flexDirection: 'row',
    gap: 12,
    borderBottom: '0.75pt solid #cdd6d4',
    paddingVertical: 9,
  },
  category: { width: 80, color: '#4b5f58' },
  main: { flex: 1 },
  price: { width: 130, textAlign: 'right' },
  strong: { fontWeight: 700, fontSize: 11 },
  link: { color: '#0c4a3a' },
  total: { marginTop: 10, textAlign: 'right', fontSize: 11 },
  footer: { marginTop: 24, color: '#4b5f58', fontSize: 8.5 },
})

export async function createPdf(
  summary: BuildSummary,
  { locale, messages }: LocaleValue,
): Promise<Blob> {
  const { builder, catalogue, checks, parts, specs, statuses } = messages
  const { summary: text, footer } = messages
  const { name, budget, rows, total, results, missing } = summary
  const euros = (amount: number) => formatPrice(amount, locale)
  const difference = budget - total

  return pdf(
    <Document title={name} creator="BuildMyPC" producer="BuildMyPC">
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>{name}</Text>
        <Text style={styles.soft}>
          {text.generated(formatDate(new Date().toISOString(), locale))}
        </Text>
        {rows.some(({ product }) => product.isDemo) && (
          <Text style={styles.notice}>{text.demoNotice}</Text>
        )}
        <View style={{ marginTop: 14, borderTop: '1.5pt solid #12251f' }}>
          {rows.map(({ product, lowest, store }) => (
            <View key={product.id} style={styles.row} wrap={false}>
              <Text style={styles.category}>{parts[product.category]}</Text>
              <View style={styles.main}>
                <Text style={styles.strong}>{product.name}</Text>
                <Text style={styles.soft}>
                  {[
                    product.isDemo && catalogue.sample,
                    product.brand,
                    product.mpn,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </Text>
                <Text>
                  {highlightedSpecs(product, messages)
                    .map(
                      ({ ref, value }) =>
                        `${specs[ref]}: ${value ?? builder.unknownSpec}`,
                    )
                    .join('; ')}
                </Text>
              </View>
              <View style={styles.price}>
                <Text style={styles.strong}>
                  {lowest ? euros(lowest.price) : catalogue.noPrice}
                </Text>
                {lowest && (
                  <>
                    {lowest.source === 'demo' ? (
                      <Text>{store?.name}</Text>
                    ) : (
                      <Link src={lowest.productUrl} style={styles.link}>
                        {store?.name ?? catalogue.visit}
                      </Link>
                    )}
                    <Text style={styles.soft}>
                      {text.checkedOn(formatDate(lowest.lastCheckedAt, locale))}
                      {isStale(lowest) && ` (${catalogue.outdated})`}
                    </Text>
                  </>
                )}
              </View>
            </View>
          ))}
        </View>
        <View style={styles.total} wrap={false}>
          <Text>{`${text.budget}: ${euros(budget)}`}</Text>
          <Text style={styles.strong}>{`${text.total}: ${euros(total)}`}</Text>
          <Text>
            {`${difference < 0 ? builder.overBudget : builder.remaining}: ${euros(Math.abs(difference))}`}
          </Text>
          <Text style={styles.footer}>{text.totalNote}</Text>
        </View>
        {missing.length > 0 && (
          <Text>
            {`${text.missing}: ${missing.map((part) => parts[part]).join(', ')}`}
          </Text>
        )}
        {results.length > 0 && (
          <Text style={styles.heading}>{builder.reportHeading}</Text>
        )}
        {results.map((result) => (
          <View
            key={result.id}
            style={{ flexDirection: 'row', gap: 12, paddingVertical: 4 }}
            wrap={false}
          >
            <Text style={{ width: 110, fontWeight: 700 }}>
              {statuses[result.status]}
            </Text>
            <Text style={styles.main}>
              {`${checks[result.id]}. ${explain(result, messages)}`}
            </Text>
          </View>
        ))}
        <Text style={styles.footer}>
          {`${builder.reportNote} ${catalogue.priceNote} ${footer.noSales}`}
        </Text>
      </Page>
    </Document>,
  ).toBlob()
}
