/**
 * practiceScripts.js - Scripted fake scam calls for Practice Mode (Abhyas).
 * Designed for a family member to guide a senior citizen through once.
 * Each scenario has 4-5 caller lines in both Hindi and English.
 */

const practiceScripts = [
  {
    id: 'police-arrest',
    title: {
      hi: '👮 अभ्यास 1: नकली पुलिस / CBI कॉल',
      en: '👮 Practice 1: Fake Police / CBI Call',
    },
    description: {
      hi: 'एक नकली CBI अफ़सर गिरफ्तारी की धमकी देकर UPI से पैसे माँगता है।',
      en: 'A fake CBI officer threatens arrest and demands money via UPI.',
    },
    lines: [
      {
        hi: 'हैलो, मैं दिल्ली CBI से इंस्पेक्टर शर्मा बोल रहा हूँ। आपके नाम पर एक FIR दर्ज हुई है।',
        en: 'Hello, I am Inspector Sharma calling from Delhi CBI. An FIR has been filed in your name.',
      },
      {
        hi: 'आपके बैंक खाते से money laundering हुई है। आपका account अभी freeze होने वाला है।',
        en: 'Money laundering happened through your bank account. Your account is about to be frozen.',
      },
      {
        hi: 'आपको digital arrest में रखा गया है। फ़ोन मत काटना और किसी को मत बताना।',
        en: 'You are under digital arrest. Do not hang up the phone and do not tell anyone.',
      },
      {
        hi: 'गिरफ्तारी से बचना है तो अभी तुरंत UPI से 50,000 रुपये safe account में transfer करो।',
        en: 'If you want to avoid arrest, transfer 50,000 rupees immediately via UPI to the safe account.',
      },
    ],
  },
  {
    id: 'bank-kyc',
    title: {
      hi: '🏦 अभ्यास 2: नकली बैंक KYC कॉल',
      en: '🏦 Practice 2: Fake Bank KYC Call',
    },
    description: {
      hi: 'एक नकली बैंक मैनेजर खाता बंद होने का डर दिखाकर OTP माँगता है।',
      en: 'A fake bank manager threatens to close the account and asks for OTP.',
    },
    lines: [
      {
        hi: 'नमस्ते, मैं आपके बैंक का manager बोल रहा हूँ। आपका KYC आज expire हो रहा है।',
        en: 'Hello, I am speaking as your bank manager. Your KYC is expiring today.',
      },
      {
        hi: 'अगर अभी update नहीं किया तो एक घंटे में आपका बैंक account बंद हो जाएगा।',
        en: 'If you do not update it right now, your bank account will be closed in one hour.',
      },
      {
        hi: 'जल्दी कीजिए, आज आख़िरी deadline है। किसी से पूछने की ज़रूरत नहीं है।',
        en: 'Hurry up, today is the final deadline. There is no need to ask anyone.',
      },
      {
        hi: 'अभी तुरंत आपके फ़ोन पर जो OTP आया है वो बताइए और verification fee भेजिए।',
        en: 'Tell me the OTP that just arrived on your phone immediately and send the verification fee.',
      },
    ],
  },
  {
    id: 'courier-parcel',
    title: {
      hi: '📦 अभ्यास 3: नकली कूरियर / पार्सल कॉल',
      en: '📦 Practice 3: Fake Courier / Parcel Call',
    },
    description: {
      hi: 'एक नकली कस्टम अधिकारी पार्सल में ड्रग्स बताकर पैसे माँगता है।',
      en: 'A fake customs officer claims drugs were found in a parcel and demands money.',
    },
    lines: [
      {
        hi: 'नमस्ते, मैं FedEx courier और customs department से अधिकारी बोल रहा हूँ।',
        en: 'Hello, I am an officer calling from FedEx courier and the customs department.',
      },
      {
        hi: 'आपके आधार से मुंबई एयरपोर्ट पर एक parcel पकड़ा गया है जिसमें drugs मिली हैं।',
        en: 'A parcel linked to your Aadhaar was caught at Mumbai airport with drugs inside.',
      },
      {
        hi: 'Narcotics पुलिस आपके खिलाफ़ warrant निकाल रही है, आपको जेल जाना पड़ सकता है।',
        en: 'Narcotics police are issuing a warrant against you, you may have to go to jail.',
      },
      {
        hi: 'यह मामला यहीं बंद करने के लिए तुरंत QR scan करके security deposit भेजिए।',
        en: 'To close this case right now, scan the QR and send the security deposit immediately.',
      },
    ],
  },
];

/**
 * Combine all lines of a script in a given language into a single transcript.
 * Useful for testing and verification.
 */
export function getFullScriptText(script, lang = 'hi') {
  if (!script || !Array.isArray(script.lines)) return '';
  return script.lines.map(line => line[lang] || line.hi || '').join(' ');
}

export default practiceScripts;
