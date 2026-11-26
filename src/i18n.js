/**
 * i18n.js - All UI and spoken strings in Hindi (hi) and English (en).
 * No hard-coded strings in components - everything goes through this module.
 */

const strings = {
  // App title
  appTitle: {
    hi: 'पहले पूछो',
    en: 'Pehle Poochho',
  },
  appSubtitle: {
    hi: 'Fraud Call Checker',
    en: 'Fraud Call Checker',
  },

  // HOME screen
  boloButton: {
    hi: 'बोलो',
    en: 'Speak',
  },
  welcomeSpeak: {
    hi: 'नमस्ते। क्या हुआ? बताइए, मैं सुन रहा हूँ।',
    en: 'Hello. What happened? Tell me, I am listening.',
  },
  holdReminder: {
    hi: 'Call पर हैं? Caller को hold पर रखिए, फिर यहाँ बोलें।',
    en: 'On a call? Put the caller on hold, then speak here.',
  },
  holdReminderTitle: {
    hi: '📞 पहले Hold करें',
    en: '📞 Put on Hold First',
  },
  demoButton: {
    hi: 'Demo देखें',
    en: 'Try Demo',
  },
  practiceButton: {
    hi: 'अभ्यास (Abhyas)',
    en: 'Practice (Abhyas)',
  },
  factCardsButton: {
    hi: 'सच या झूठ?',
    en: 'True or False?',
  },
  settingsButton: {
    hi: 'सेटिंग्स',
    en: 'Settings',
  },

  // LISTENING screen
  listening: {
    hi: 'सुन रहा हूँ...',
    en: 'Listening...',
  },
  stopButton: {
    hi: 'रुको',
    en: 'Stop',
  },
  listeningHint: {
    hi: 'बताइए क्या हुआ। जो भी caller ने कहा, वो बताइए।',
    en: 'Tell me what happened. Tell me what the caller said.',
  },

  // CONFIRM screen
  confirmQuestion: {
    hi: 'क्या आपने यह कहा?',
    en: 'Did you say this?',
  },
  speakYesNoHint: {
    hi: 'आप "हाँ" या "नहीं" बोल सकते हैं या बटन दबाएँ',
    en: 'You can say "Yes" or "No" or tap a button',
  },
  yesButton: {
    hi: 'हाँ',
    en: 'Yes',
  },
  noButton: {
    hi: 'नहीं',
    en: 'No',
  },

  // ANALYZING screen
  checkingLabel: {
    hi: 'जाँच रहा हूँ...',
    en: 'Checking...',
  },

  // VERDICT screens
  verdictFraud: {
    hi: 'यह fraud है। पैसा मत भेजिए। Call काट दीजिए।',
    en: 'This is a FRAUD. Do NOT send money. Hang up the call.',
  },
  verdictFraudIcon: '🚨',
  verdictFraudLabel: {
    hi: '🚨 खतरा - Fraud!',
    en: '🚨 Danger - Fraud!',
  },
  verdictUnsure: {
    hi: 'पक्का नहीं कह सकता। अभी कोई पैसा मत भेजिए। परिवार से पूछ लीजिए।',
    en: 'Not sure. Do NOT send any money right now. Ask your family first.',
  },
  verdictUnsureIcon: '⚠️',
  verdictUnsureLabel: {
    hi: '⚠️ सावधान',
    en: '⚠️ Caution',
  },
  verdictNone: {
    hi: 'इसमें fraud के निशान नहीं दिखे, पर फिर भी OTP, PIN या पैसा किसी को मत दीजिए।',
    en: 'No signs of fraud detected, but NEVER share OTP, PIN, or money with anyone.',
  },
  verdictNoneIcon: 'ℹ️',
  verdictNoneLabel: {
    hi: 'ℹ️ ठीक लगता है',
    en: 'ℹ️ Seems OK',
  },
  askMoreQuestions: {
    hi: 'और सवाल पूछें',
    en: 'Ask More Questions',
  },
  whyButton: {
    hi: 'क्यों?',
    en: 'Why?',
  },
  reasonsHeading: {
    hi: 'ऐसा क्यों लगा:',
    en: 'Why I think so:',
  },
  ruleOfThumb: {
    hi: 'असली पुलिस या बैंक फ़ोन पर पैसा नहीं माँगते।',
    en: 'Real police or banks never ask for money on the phone.',
  },

  // Follow-up questions
  questionTitle: {
    hi: 'कुछ सवाल और पूछता हूँ',
    en: 'Let me ask a few more questions',
  },
  question1: {
    hi: 'क्या वो आपसे पैसे माँग रहे हैं?',
    en: 'Is the person asking you for money?',
  },
  question2: {
    hi: 'क्या उन्होंने कहा कि किसी को बताना मत?',
    en: 'Did they tell you not to tell anyone?',
  },
  question3: {
    hi: 'क्या वो गिरफ्तारी या खाता बंद होने से डरा रहे हैं?',
    en: 'Are they scaring you with arrest or a blocked account?',
  },

  // FAMILY screen
  familyAsk: {
    hi: 'परिवार को बताएँ?',
    en: 'Alert your family?',
  },
  familyAlertSent: {
    hi: 'परिवार को message भेजने के लिए नीचे tap करें',
    en: 'Tap below to send a message to your family',
  },
  whatsappButton: {
    hi: 'WhatsApp पर भेजें',
    en: 'Send via WhatsApp',
  },
  smsButton: {
    hi: 'SMS भेजें',
    en: 'Send via SMS',
  },
  noNumberSet: {
    hi: 'परिवार का number सेट करें',
    en: 'Set family number',
  },
  familyAlertDemo: {
    hi: '(Demo: असली number सेट करने के लिए Settings में जाएँ)',
    en: '(Demo: Go to Settings to set a real number)',
  },
  familyDemoName: {
    hi: 'Demo: बेटा / बेटी',
    en: 'Demo: Son / Daughter',
  },
  familyDemoPhone: {
    hi: '📱 98XXXXXXXX',
    en: '📱 98XXXXXXXX',
  },
  familyDemoMsg: {
    hi: 'पापा/मम्मी को अभी एक fraud call आई है। उन्होंने पैसा नहीं भेजा। कृपया उन्हें फ़ोन करें।',
    en: 'Papa/Mummy just got a suspected fraud call. They did not send money. Please call them.',
  },

  // REPORT screen
  reportTitle: {
    hi: 'शिकायत करें',
    en: 'File a Report',
  },
  reportCall: {
    hi: 'शिकायत के लिए 1930 पर call करें',
    en: 'Call 1930 to report cyber crime',
  },
  reportInfo: {
    hi: '1930 भारत की Cyber Crime Helpline है। यह 24x7 उपलब्ध है।',
    en: '1930 is India\'s Cyber Crime Helpline. Available 24x7.',
  },
  callButton: {
    hi: '📞 1930 पर Call करें',
    en: '📞 Call 1930',
  },

  // Common buttons
  restartButton: {
    hi: 'शुरू से',
    en: 'Start Over',
  },
  repeatButton: {
    hi: 'दोबारा सुनाओ',
    en: 'Repeat',
  },
  nextButton: {
    hi: 'आगे',
    en: 'Next',
  },
  backButton: {
    hi: 'पीछे',
    en: 'Back',
  },
  skipButton: {
    hi: 'छोड़ें',
    en: 'Skip',
  },

  // BUTTON MODE
  buttonModeTitle: {
    hi: 'बटन से जवाब दें',
    en: 'Answer with Buttons',
  },
  buttonModeInfo: {
    hi: 'आवाज़ से काम नहीं हुआ। नीचे के सवालों का जवाब दें।',
    en: 'Voice didn\'t work. Answer the questions below.',
  },
  safeDefaultButton: {
    hi: 'पता नहीं — क्या करूँ?',
    en: 'Not sure — What should I do?',
  },

  // Error messages
  noSpeechError: {
    hi: 'थोड़ा शोर है। फ़ोन पास लाकर दोबारा बोलिए।',
    en: 'It is a bit noisy. Bring the phone closer and speak again.',
  },
  micPermissionError: {
    hi: 'Mic की इजाज़त दीजिए। Settings में जाकर mic allow करें।',
    en: 'Please allow microphone access. Go to Settings and allow mic.',
  },
  micNotFoundError: {
    hi: 'Mic नहीं मिला। Demo mode या Button mode use करें।',
    en: 'No microphone found. Use Demo mode or Button mode.',
  },
  networkError: {
    hi: 'आवाज़ पहचानने के लिए internet चाहिए। Button mode use करें।',
    en: 'Voice recognition needs internet. Use Button mode.',
  },
  unsupportedError: {
    hi: 'यह browser आवाज़ नहीं समझ सकता। Chrome या Edge use करें। Button mode चालू है।',
    en: 'This browser doesn\'t support voice. Use Chrome or Edge. Button mode is ready.',
  },
  lowConfidenceError: {
    hi: 'ठीक से सुन नहीं पाया। दोबारा बोलिए।',
    en: 'Couldn\'t hear clearly. Please say it again.',
  },
  otherLanguageError: {
    hi: 'मैं अभी Hindi और English समझता हूँ। Button mode use करें।',
    en: 'I currently understand Hindi and English only. Use Button mode.',
  },
  safeDefault: {
    hi: 'कोई पैसा मत भेजिए। Call काट दीजिए। परिवार को फ़ोन कीजिए।',
    en: 'Do NOT send any money. Hang up the call. Call your family.',
  },
  safeDefaultTitle: {
    hi: '🛡️ सबसे सुरक्षित सलाह',
    en: '🛡️ Safest Advice',
  },
  noHindiVoice: {
    hi: 'Hindi आवाज़ उपलब्ध नहीं है। लिखा हुआ पढ़ें।',
    en: 'Hindi voice not available. Please read the text on screen.',
  },

  // Settings
  settingsTitle: {
    hi: 'सेटिंग्स',
    en: 'Settings',
  },
  familyNameLabel: {
    hi: 'परिवार का नाम',
    en: 'Family member name',
  },
  familyNamePlaceholder: {
    hi: 'जैसे: बेटा, बेटी',
    en: 'e.g. Son, Daughter',
  },
  familyPhoneLabel: {
    hi: 'परिवार का फ़ोन नंबर',
    en: 'Family phone number',
  },
  phoneHint: {
    hi: '10 अंक का भारतीय नंबर (जैसे 9876543210)',
    en: '10-digit Indian number (e.g. 9876543210)',
  },
  saveButton: {
    hi: 'सहेजें',
    en: 'Save',
  },
  savedMessage: {
    hi: 'सहेज लिया!',
    en: 'Saved!',
  },
  invalidPhone: {
    hi: 'सही 10 अंक का नंबर डालें',
    en: 'Please enter a valid 10-digit number',
  },
  languageLabel: {
    hi: 'भाषा',
    en: 'Language',
  },
  biggerTextLabel: {
    hi: 'बड़ा लिखावट',
    en: 'Bigger Text',
  },
  toggleOn: {
    hi: 'चालू ✅',
    en: 'ON ✅',
  },
  toggleOff: {
    hi: 'बंद',
    en: 'OFF',
  },

  // Demo
  demoTitle: {
    hi: 'Demo - नमूना कॉल',
    en: 'Demo - Sample Calls',
  },
  demoScenario1: {
    hi: '👮 नकली पुलिस कॉल (Hinglish)',
    en: '👮 Fake Police Call (Hinglish)',
  },
  demoScenario2: {
    hi: '🏦 बैंक KYC Scam (Hindi)',
    en: '🏦 Bank KYC Scam (Hindi)',
  },
  demoScenario3: {
    hi: '👨‍👩‍👧 सामान्य परिवार कॉल',
    en: '👨‍👩‍👧 Normal Family Call',
  },
  demoScenario4: {
    hi: '🤔 संदिग्ध कॉल (Ambiguous)',
    en: '🤔 Suspicious Call (Ambiguous)',
  },
  playButton: {
    hi: 'चलाएँ',
    en: 'Play',
  },

  // Inactivity
  inactivityReset: {
    hi: 'कुछ देर से कोई काम नहीं हुआ। शुरू से शुरू करते हैं।',
    en: 'No activity for a while. Starting over.',
  },

  // Button mode & errors
  useDemoMode: {
    hi: 'Demo mode चलाएँ',
    en: 'Try Demo Mode',
  },
  useButtonMode: {
    hi: 'Button mode चलाएँ',
    en: 'Use Button Mode',
  },
  tryAgain: {
    hi: 'दोबारा बोलें',
    en: 'Try Again',
  },
  goHomeButton: {
    hi: 'मुख्य स्क्रीन',
    en: 'Home Screen',
  },

  // Practice mode (Abhyas)
  practiceBanner: {
    hi: '🎓 अभ्यास (Abhyas) — यह सिर्फ़ अभ्यास है, असली कॉल नहीं',
    en: '🎓 Abhyas (Practice) — Practice mode only, not a real call',
  },
  practiceTitle: {
    hi: 'अभ्यास (Abhyas) — नकली कॉल से सीखें',
    en: 'Abhyas (Practice) — Learn with Fake Calls',
  },
  practiceIntro: {
    hi: 'परिवार के साथ एक बार अभ्यास करें। ऐप नकली caller की आवाज़ में बोलेगा, फिर आप बोलकर जाँच करें।',
    en: 'Practice once with a family member. The app will play a fake caller voice, then you speak to check it.',
  },
  practiceStartButton: {
    hi: 'अभ्यास शुरू करें',
    en: 'Start Practice',
  },
  practiceCallerLabel: {
    hi: '📞 नकली Caller बोल रहा है:',
    en: '📞 Fake Caller says:',
  },
  practiceLineProgress: {
    hi: 'लाइन',
    en: 'Line',
  },
  practicePromptFirst: {
    hi: 'यहाँ फ़ोन hold पर रखिए और बोलो दबाइए',
    en: 'Put the phone on hold here and tap Speak',
  },
  practicePromptNext: {
    hi: 'अब caller ने जो कहा, बोलो दबाकर बताइए',
    en: 'Now tap Speak and repeat what the caller said',
  },
  practiceHearAgain: {
    hi: 'Caller की आवाज़ फिर सुनें',
    en: 'Hear Caller Again',
  },
  practiceCheckWithoutMic: {
    hi: 'बिना mic के यह लाइन जाँचें',
    en: 'Check This Line Without Mic',
  },
  practiceNextLine: {
    hi: 'अगली Caller लाइन सुनें',
    en: 'Hear Next Caller Line',
  },
  practiceFinish: {
    hi: 'अभ्यास पूरा करें',
    en: 'Finish Practice',
  },
  practiceScoreTitle: {
    hi: 'शाबाश! अभ्यास पूरा हुआ',
    en: 'Well Done! Practice Complete',
  },
  practiceScoreSummary: {
    hi: 'आपने सही किया: hold पर रखा, पहले पूछो से पूछा, पैसा नहीं भेजा',
    en: 'You did it right: put on hold, asked Pehle Poochho, did not send money',
  },
  practiceHabit1: {
    hi: '✅ फ़ोन को hold पर रखा',
    en: '✅ Put the caller on hold',
  },
  practiceHabit2: {
    hi: '✅ पहले पूछो से जाँच की',
    en: '✅ Checked with Pehle Poochho',
  },
  practiceHabit3: {
    hi: '✅ कोई पैसा या OTP नहीं भेजा',
    en: '✅ Sent no money or OTP',
  },
  practiceAgainButton: {
    hi: 'दोबारा अभ्यास करें',
    en: 'Practice Again',
  },
  practiceExitButton: {
    hi: 'अभ्यास बंद करें',
    en: 'Exit Practice',
  },

  // Offline & PWA install help
  offlineNotice: {
    hi: 'आवाज़ पहचान के लिए internet चाहिए।',
    en: 'Internet is needed for voice recognition.',
  },
  installHelpTitle: {
    hi: '📱 फ़ोन की Home Screen पर जोड़ें (Android Chrome)',
    en: '📱 Add to Home Screen (Android Chrome)',
  },
  installHelpStep1: {
    hi: '1. Chrome में ऊपर दाईं ओर ⋮ (तीन बिंदु) दबाएँ',
    en: '1. Tap ⋮ (three dots) at the top-right in Chrome',
  },
  installHelpStep2: {
    hi: '2. "Add to Home screen" या "Install app" चुनें',
    en: '2. Choose "Add to Home screen" or "Install app"',
  },
  installHelpStep3: {
    hi: '3. "Add" या "Install" दबाएँ — icon बन जाएगा',
    en: '3. Tap "Add" or "Install" to save on your phone',
  },
  installHelpDismiss: {
    hi: 'समझ गया, बंद करें',
    en: 'Got it, dismiss',
  },

  // Sach ya Jhooth cards
  factCardsTitle: {
    hi: 'सच या झूठ? (Sach ya Jhooth)',
    en: 'True or False? (Sach ya Jhooth)',
  },
  factCardLabel: {
    hi: 'कार्ड',
    en: 'Card',
  },
  factSpeakButton: {
    hi: 'इस कार्ड को सुनें',
    en: 'Speak This Card',
  },
  factPrevButton: {
    hi: 'पिछला',
    en: 'Previous',
  },
  factNextButton: {
    hi: 'अगला',
    en: 'Next',
  },
};

/**
 * Get a string in the specified language.
 * @param {string} key - String key
 * @param {string} lang - Language code ('hi' or 'en')
 * @returns {string}
 */
export function t(key, lang = 'hi') {
  const entry = strings[key];
  if (!entry) return key;
  if (typeof entry === 'string') return entry;
  return entry[lang] || entry.hi || key;
}

/**
 * Get all string keys (for validation/testing).
 */
export function getAllKeys() {
  return Object.keys(strings);
}

export default strings;
