/**
 * demoScenarios.js - Sample call transcripts for Demo mode.
 * Each scenario has a transcript and expected verdict.
 */

const demoScenarios = [
  {
    id: 'fake-police',
    titleKey: 'demoScenario1',
    transcript: 'Main CBI officer Sharma bol raha hoon Delhi se. Aapke Aadhaar card se ek FIR hui hai. Drugs ka parcel pakda gaya hai aapke naam pe. Aapko digital arrest kiya jaata hai. Abhi turant 50000 rupaye safe account mein transfer karo nahi to giraftar kar lenge. Kisi ko mat batana, phone mat kaatna.',
    expectedVerdict: 'fraud',
    description: {
      hi: 'यह एक नकली CBI call है जिसमें डिजिटल अरेस्ट, safe account, और गिरफ्तारी की धमकी है।',
      en: 'This is a fake CBI call with digital arrest, safe account, and arrest threats.',
    },
  },
  {
    id: 'bank-kyc',
    titleKey: 'demoScenario2',
    transcript: 'नमस्ते, मैं आपके बैंक से बोल रहा हूँ। आपका KYC expire हो गया है। अगर अभी update नहीं किया तो आपका खाता बंद हो जाएगा। अभी तुरंत अपना OTP बताइए जो आपके फोन पर आया है। जल्दी कीजिए, deadline आज है।',
    expectedVerdict: 'fraud',
    description: {
      hi: 'यह एक नकली बैंक call है जिसमें KYC, OTP, और खाता बंद करने की धमकी है।',
      en: 'This is a fake bank call asking for OTP with threats of account closure.',
    },
  },
  {
    id: 'normal-family',
    titleKey: 'demoScenario3',
    transcript: 'Beta ghar kab aa rahe ho? Aaj raat maine aloo paratha banaya hai. Papa bhi pooch rahe the, sab log khana saath khayenge.',
    expectedVerdict: 'none',
    description: {
      hi: 'यह एक सामान्य परिवार की call है। इसमें कोई fraud नहीं है।',
      en: 'This is a normal family call. No fraud detected.',
    },
  },
  {
    id: 'ambiguous',
    titleKey: 'demoScenario4',
    transcript: 'Namaste, aapka ek refund pending hai. Kripya apni details check karke bataiye.',
    expectedVerdict: 'unsure',
    description: {
      hi: 'यह संदिग्ध है - केवल एक संकेत (refund) मिला है, इसलिए ऐप और सवाल पूछेगा।',
      en: 'This is ambiguous - only one signal (refund) detected, so the app asks follow-up questions.',
    },
  },
];

export default demoScenarios;
