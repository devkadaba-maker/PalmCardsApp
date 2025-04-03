import { Document, Page, Text, View, StyleSheet, PDFViewer, PDFDownloadLink, Font } from '@react-pdf/renderer';
import { Card, CardSettings } from '@/types';

// Register fonts (using system fonts)
Font.register({
  family: 'Roboto',
  fonts: [
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-regular-webfont.ttf', fontWeight: 'normal' },
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-bold-webfont.ttf', fontWeight: 'bold' },
  ],
});

// Define styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    backgroundColor: '#ffffff',
    fontFamily: 'Roboto',
  },
  layout2x4: {
    width: '50%',  // 2 columns in portrait (was 25% in landscape)
    height: '25%', // 4 rows (unchanged)
    padding: 5,
  },
  layout2x3: {
    width: '50%',  // 2 columns in portrait (was 33.33% in landscape)
    height: '33.33%', // 3 rows (unchanged)
    padding: 5,
  },
  card: {
    border: '1pt solid #ccc',
    padding: 6,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  content: {
    fontSize: 10,
    lineHeight: 1.4,
    flex: 1,
  },
  contentSm: {
    fontSize: 9,
    lineHeight: 1.4,
    flex: 1,
  },
  contentLg: {
    fontSize: 11,
    lineHeight: 1.4,
    flex: 1,
  },
  number: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    fontSize: 8,
    color: '#666',
  },
});

interface PdfDocumentProps {
  cards: Card[];
  settings: CardSettings;
}

// Main PDF component
export const PalmCardPdf = ({ cards, settings }: PdfDocumentProps) => {
  // Calculate cards per page based on layout
  const cardsPerPage = settings.layout === '2x4' ? 8 : 6;
  
  // Calculate number of pages needed
  const totalPages = Math.ceil(cards.length / cardsPerPage);
  const pages = Array.from({ length: totalPages }, (_, i) => i);
  
  // Get the card style based on layout
  const cardStyle = settings.layout === '2x4' ? styles.layout2x4 : styles.layout2x3;
  
  // Get the content style based on font size
  let contentStyle = styles.content;
  if (settings.fontSize === 'text-xs') {
    contentStyle = styles.contentSm;
  } else if (settings.fontSize === 'text-base') {
    contentStyle = styles.contentLg;
  }
  
  return (
    <Document>
      {pages.map((pageNum) => (
        <Page 
          key={`page-${pageNum}`} 
          size="A4" 
          orientation="portrait" 
          style={styles.page}
        >
          {cards
            .slice(pageNum * cardsPerPage, (pageNum + 1) * cardsPerPage)
            .map((card, index) => (
              <View key={`card-${pageNum}-${index}`} style={cardStyle}>
                <View style={styles.card}>
                  <Text style={contentStyle}>
                    {card.content}
                  </Text>
                  {settings.showNumbers && (
                    <Text style={styles.number}>
                      {pageNum * cardsPerPage + index + 1}
                    </Text>
                  )}
                </View>
              </View>
            ))}
        </Page>
      ))}
    </Document>
  );
};

// Component for previewing the PDF
export const PdfPreview = ({ cards, settings }: PdfDocumentProps) => {
  if (cards.length === 0) {
    return <div>No cards to display</div>;
  }
  
  return (
    <PDFViewer style={{ width: '100%', height: '70vh' }}>
      <PalmCardPdf cards={cards} settings={settings} />
    </PDFViewer>
  );
};

// Component for downloading the PDF
export const PdfDownload = ({ cards, settings }: PdfDocumentProps) => {
  if (cards.length === 0) {
    return <div>No cards to display</div>;
  }
  
  return (
    <PDFDownloadLink 
      document={<PalmCardPdf cards={cards} settings={settings} />} 
      fileName="palm-cards.pdf"
      style={{
        textDecoration: 'none',
        color: 'inherit',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      {({ loading }) => (
        <>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          {loading ? 'Preparing PDF...' : 'Download PDF'}
        </>
      )}
    </PDFDownloadLink>
  );
};