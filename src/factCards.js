/**
 * factCards.js - 8 local "Sach ya Jhooth?" (True or False) awareness cards
 * for senior citizens and their families. Zero network calls.
 */

const factCards = [
  {
    id: 'digital-arrest',
    isTrue: false,
    claim: {
      hi: 'पुलिस फ़ोन पर वीडियो कॉल से "digital arrest" करती है।',
      en: 'Police do "digital arrest" over a phone video call.',
    },
    answer: {
      hi: 'झूठ (Jhooth)',
      en: 'False (Jhooth)',
    },
    explanation: {
      hi: 'कानून में "digital arrest" जैसा कुछ नहीं है। असली पुलिस कभी वीडियो कॉल पर आपको कैद नहीं करती।',
      en: 'There is no such thing as "digital arrest" in law. Real police never detain you on a video call.',
    },
  },
  {
    id: 'otp-on-phone',
    isTrue: false,
    claim: {
      hi: 'असली पुलिस या बैंक फ़ोन पर OTP या PIN माँगते हैं।',
      en: 'Real police or banks ask for your OTP or PIN on the phone.',
    },
    answer: {
      hi: 'झूठ (Jhooth)',
      en: 'False (Jhooth)',
    },
    explanation: {
      hi: 'असली पुलिस, बैंक या RBI कभी फ़ोन पर OTP, ATM PIN या पासवर्ड नहीं माँगते।',
      en: 'Real police, banks, or RBI never ask for your OTP, ATM PIN, or password over a call.',
    },
  },
  {
    id: 'safe-account',
    isTrue: false,
    claim: {
      hi: 'पैसे सुरक्षित रखने के लिए सरकार के "safe account" में ट्रांसफर करना होता है।',
      en: 'You must transfer money to a government "safe account" to protect it.',
    },
    answer: {
      hi: 'झूठ (Jhooth)',
      en: 'False (Jhooth)',
    },
    explanation: {
      hi: '"Safe account" नाम का कोई सरकारी खाता नहीं होता। यह पैसा ठगने का सबसे आम बहाना है।',
      en: 'No government "safe account" exists. This is one of the most common scam tricks.',
    },
  },
  {
    id: 'helpline-1930',
    isTrue: true,
    claim: {
      hi: 'Cyber fraud की शिकायत के लिए 1930 पर फ़ोन कर सकते हैं।',
      en: 'You can call 1930 to report cyber fraud in India.',
    },
    answer: {
      hi: 'सच (Sach)',
      en: 'True (Sach)',
    },
    explanation: {
      hi: '1930 भारत की असली 24x7 Cyber Crime Helpline है। संदेह होने पर तुरंत कॉल करें।',
      en: '1930 is India\'s official 24x7 Cyber Crime Helpline. Call immediately if you suspect fraud.',
    },
  },
  {
    id: 'customs-parcel-fine',
    isTrue: false,
    claim: {
      hi: 'पार्सल में ड्रग्स मिलने पर कस्टम अफ़सर फ़ोन पर UPI से जुर्माना माँगते हैं।',
      en: 'Customs officers demand instant UPI fines over the phone for seized parcels.',
    },
    answer: {
      hi: 'झूठ (Jhooth)',
      en: 'False (Jhooth)',
    },
    explanation: {
      hi: 'कोई भी सरकारी विभाग फ़ोन पर धमकी देकर UPI, gift card या QR से पैसा नहीं माँगता।',
      en: 'No government department threatens you on the phone or asks for UPI, gift cards, or QR payments.',
    },
  },
  {
    id: 'kyc-jail-threat',
    isTrue: false,
    claim: {
      hi: 'बैंक KYC अपडेट न होने पर तुरंत गिरफ्तारी या पुलिस केस होता है।',
      en: 'Not updating bank KYC leads to immediate arrest or a police case.',
    },
    answer: {
      hi: 'झूठ (Jhooth)',
      en: 'False (Jhooth)',
    },
    explanation: {
      hi: 'KYC के लिए बैंक कभी गिरफ्तारी की धमकी नहीं देता। ज़रूरत हो तो खुद बैंक शाखा में जाएँ।',
      en: 'Banks never threaten arrest for KYC. If needed, visit your bank branch in person.',
    },
  },
  {
    id: 'qr-for-receiving',
    isTrue: false,
    claim: {
      hi: 'खाते में पैसा या refund पाने के लिए QR code स्कैन करके PIN डालना पड़ता है।',
      en: 'To receive money or a refund, you must scan a QR code and enter your PIN.',
    },
    answer: {
      hi: 'झूठ (Jhooth)',
      en: 'False (Jhooth)',
    },
    explanation: {
      hi: 'पैसा पाने के लिए कभी QR स्कैन या UPI PIN नहीं डालना होता। PIN डालने से पैसा कटता है।',
      en: 'You never scan a QR code or enter a PIN to receive money. Entering a PIN sends money out.',
    },
  },
  {
    id: 'hold-and-ask-family',
    isTrue: true,
    claim: {
      hi: 'डरावने कॉल पर फ़ोन hold पर रखकर परिवार से पूछना सबसे सुरक्षित तरीका है।',
      en: 'Putting a scary call on hold and asking your family first is the safest step.',
    },
    answer: {
      hi: 'सच (Sach)',
      en: 'True (Sach)',
    },
    explanation: {
      hi: 'ठग आपको किसी से बात करने से रोकते हैं। कॉल रोककर परिवार से पूछते ही ठगी टल जाती है।',
      en: 'Scammers tell you not to tell anyone. Pausing to ask your family breaks their trap.',
    },
  },
];

export default factCards;
