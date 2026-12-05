// Same language keys as mobile/src/lib/i18n.ts, plus a few website-only strings.
export type Language = 'mr' | 'hi' | 'en';

export const LANGUAGES: { code: Language; label: string; speechLocale: string }[] = [
  { code: 'mr', label: 'मराठी', speechLocale: 'mr-IN' },
  { code: 'hi', label: 'हिन्दी', speechLocale: 'hi-IN' },
  { code: 'en', label: 'English', speechLocale: 'en-IN' },
];

export const languageLabel = (code: Language) =>
  LANGUAGES.find((l) => l.code === code)?.label ?? 'English';
export const speechLocale = (code: Language) =>
  LANGUAGES.find((l) => l.code === code)?.speechLocale ?? 'en-IN';

export const getLanguage = (): Language => {
  const saved = localStorage.getItem('drishti_lang');
  return saved === 'mr' || saved === 'hi' || saved === 'en' ? saved : 'en';
};
export const saveLanguage = (lang: Language) => localStorage.setItem('drishti_lang', lang);

type Strings = Record<string, Record<Language, string>>;

export const STR: Strings = {
  appName: { mr: 'दृष्टीमेट्रो', hi: 'दृष्टिमेट्रो', en: 'DrishtiMetro' },
  tagline: { mr: 'मेट्रो स्थानकात तुमचा आवाज मार्गदर्शक', hi: 'मेट्रो स्टेशन में आपका आवाज़ गाइड', en: 'Your voice guide inside the metro station' },
  chooseLanguage: { mr: 'तुमची भाषा निवडा', hi: 'अपनी भाषा चुनें', en: 'Choose your language' },
  scan: { mr: 'फलक वाचा', hi: 'बोर्ड पढ़ें', en: 'Scan Signboard' },
  scanSub: { mr: 'फोटो काढा, आवाजात माहिती मिळवा', hi: 'फोटो लें, आवाज़ में जानकारी पाएं', en: 'Take a photo, hear it spoken' },
  ask: { mr: 'बोला / विचारा', hi: 'बोलें / पूछें', en: 'Talk / Ask' },
  askSub: { mr: 'मराठी, हिंदी किंवा इंग्रजीत विचारा', hi: 'मराठी, हिंदी या अंग्रेज़ी में पूछें', en: 'Ask in Marathi, Hindi or English' },
  navigate: { mr: 'स्थानकात मार्ग', hi: 'स्टेशन में रास्ता', en: 'Navigate' },
  navigateSub: { mr: 'लिफ्ट, बाहेर जाण्याचा मार्ग, प्लॅटफॉर्म', hi: 'लिफ्ट, बाहर जाने का रास्ता, प्लेटफॉर्म', en: 'Lift, exit, platform' },
  journey: { mr: 'प्रवास नियोजन', hi: 'यात्रा योजना', en: 'Plan Journey' },
  journeySub: { mr: 'कोणत्या स्थानकातून कोठे जायचे', hi: 'किस स्टेशन से कहाँ जाना है', en: 'From station to destination' },
  help: { mr: 'मदत', hi: 'मदद', en: 'Help' },
  settings: { mr: 'सेटिंग्ज', hi: 'सेटिंग्स', en: 'Settings' },
  back: { mr: 'मागे', hi: 'वापस', en: 'Back' },
  home: { mr: 'मुख्य पृष्ठ', hi: 'होम', en: 'Home' },
  speakAgain: { mr: 'पुन्हा ऐका', hi: 'फिर से सुनें', en: 'Speak again' },
  listening: { mr: 'ऐकत आहे...', hi: 'सुन रहा हूँ...', en: 'Listening...' },
  takePhoto: { mr: 'फोटो काढा', hi: 'फोटो लें', en: 'Take photo' },
  choosePhoto: { mr: 'फोटो निवडा', hi: 'फोटो चुनें', en: 'Choose photo' },
  analysing: { mr: 'फलक वाचत आहे...', hi: 'बोर्ड पढ़ रहा हूँ...', en: 'Reading the signboard...' },
  typeQuestion: { mr: 'तुमचा प्रश्न लिहा...', hi: 'अपना सवाल लिखें...', en: 'Type your question...' },
  askButton: { mr: 'विचारा', hi: 'पूछें', en: 'Ask' },
  whereTo: { mr: 'तुम्हाला कुठे जायचे आहे?', hi: 'आपको कहाँ जाना है?', en: 'Where do you want to go?' },
  lift: { mr: 'लिफ्ट', hi: 'लिफ्ट', en: 'Lift' },
  exitGate: { mr: 'बाहेर जाण्याचा दरवाजा', hi: 'बाहर जाने का गेट', en: 'Exit Gate' },
  platform: { mr: 'प्लॅटफॉर्म', hi: 'प्लेटफॉर्म', en: 'Platform' },
  toilet: { mr: 'शौचालय', hi: 'शौचालय', en: 'Toilet' },
  helpDesk: { mr: 'मदत केंद्र', hi: 'सहायता केंद्र', en: 'Help Desk' },
  ticketCounter: { mr: 'तिकीट काउंटर', hi: 'टिकट काउंटर', en: 'Ticket Counter' },
  escalator: { mr: 'एस्केलेटर', hi: 'एस्केलेटर', en: 'Escalator' },
  from: { mr: 'कुठून', hi: 'कहाँ से', en: 'From' },
  to: { mr: 'कुठे', hi: 'कहाँ तक', en: 'To' },
  findRoute: { mr: 'मार्ग शोधा', hi: 'रास्ता खोजें', en: 'Find route' },
  stops: { mr: 'थांबे', hi: 'स्टॉप', en: 'stops' },
  minutes: { mr: 'मिनिटे', hi: 'मिनट', en: 'minutes' },
  fareEstimate: { mr: 'अंदाजे भाडे', hi: 'अनुमानित किराया', en: 'Estimated fare' },
  changeAt: { mr: 'येथे बदला', hi: 'यहाँ बदलें', en: 'Change at' },
  direct: { mr: 'थेट मार्ग', hi: 'सीधा रास्ता', en: 'Direct route' },
  youAreHere: { mr: 'तुम्ही येथे आहात', hi: 'आप यहाँ हैं', en: 'You are here' },
  street: { mr: 'रस्ता', hi: 'सड़क', en: 'Street' },
  concourse: { mr: 'कॉनकोर्स', hi: 'कॉनकोर्स', en: 'Concourse' },
  noService: { mr: 'सेवा सध्या उपलब्ध नाही. कृपया मदत केंद्राशी संपर्क साधा.', hi: 'सेवा अभी उपलब्ध नहीं है। कृपया सहायता केंद्र से संपर्क करें।', en: 'Service is not available right now. Please contact the Help Desk.' },
  tryAgain: { mr: 'पुन्हा प्रयत्न करा', hi: 'फिर से कोशिश करें', en: 'Try again' },
  station: { mr: 'स्थानक', hi: 'स्टेशन', en: 'Station' },
  startPoint: { mr: 'तुम्ही सध्या कुठे आहात?', hi: 'आप अभी कहाँ हैं?', en: 'Where are you now?' },
  destination: { mr: 'गंतव्य', hi: 'गंतव्य', en: 'Destination' },
  totalSteps: { mr: 'एकूण पावले', hi: 'कुल कदम', en: 'Total steps' },
  accessibleRoute: { mr: 'लिफ्टने जाण्यायोग्य मार्ग', hi: 'लिफ्ट वाला रास्ता', en: 'Step-free route (via lift)' },
  helpText: { mr: 'तुम्हाला मदत हवी असल्यास जवळच्या मदत केंद्रावर जा किंवा स्टेशन कर्मचाऱ्यांना विचारा.', hi: 'अगर मदद चाहिए तो नज़दीकी सहायता केंद्र पर जाएँ या स्टेशन स्टाफ से पूछें।', en: 'If you need help, go to the nearest Help Desk or ask station staff.' },
  backendOffline: { mr: 'बॅकएंडशी संपर्क होत नाही. बॅकएंड चालू आहे का ते तपासा.', hi: 'बैकएंड से संपर्क नहीं हो रहा। जाँचें कि बैकएंड चल रहा है।', en: 'Cannot reach the backend. Please check the backend is running.' },
  speak: { mr: 'ऐका', hi: 'सुनें', en: 'Speak' },
  stopSpeaking: { mr: 'थांबवा', hi: 'रोकें', en: 'Stop' },
  useMicrophone: { mr: 'माइक वापरा', hi: 'माइक इस्तेमाल करें', en: 'Use microphone' },
  micNotSupported: { mr: 'या ब्राउझरमध्ये माइक उपलब्ध नाही. कृपया प्रश्न टाइप करा.', hi: 'इस ब्राउज़र में माइक उपलब्ध नहीं है। कृपया सवाल टाइप करें।', en: 'Microphone is not supported in this browser. Please type your question.' },
};

export const t = (key: string, lang: Language): string => STR[key]?.[lang] ?? STR[key]?.en ?? key;
