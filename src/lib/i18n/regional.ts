import { enDictionary } from "./en";
import { hiDictionary } from "./hi";
import type { Dictionary } from "./types";

function withOverrides(
  base: Dictionary,
  overrides: {
    headingHi: string;
    headingEn: string;
    searchButton: string;
    browseCategories: string;
    latestUpdates: string;
    nearYou: string;
  }
): Dictionary {
  return {
    ...base,
    hero: {
      ...base.hero,
      headingHi: overrides.headingHi,
      headingEn: overrides.headingEn,
      searchButton: overrides.searchButton,
    },
    sections: {
      ...base.sections,
      browseCategories: overrides.browseCategories,
      latestUpdates: overrides.latestUpdates,
      nearYou: overrides.nearYou,
    },
  };
}

export const REGIONAL_DICTIONARIES: Record<string, Dictionary> = {
  hne: withOverrides(hiDictionary, {
    headingHi: "का खोजत हव?",
    headingEn: "छत्तीसगढ़ अउ पूरा भारत के नौकरी, योजना अउ मुफ़्त टूल्स",
    searchButton: "खोजव",
    browseCategories: "श्रेणी के हिसाब ले खोजव",
    latestUpdates: "नवा अपडेट्स",
    nearYou: "तुंहर क्षेत्र के अवसर",
  }),
  bn: withOverrides(enDictionary, {
    headingHi: "আপনি কী খুঁজছেন?",
    headingEn: "সারা ভারতের চাকরি, সরকারি প্রকল্প, স্কলারশিপ ও ফ্রি টুলস",
    searchButton: "খুঁজুন",
    browseCategories: "বিভাগ অনুযায়ী দেখুন",
    latestUpdates: "সর্বশেষ আপডেট",
    nearYou: "আপনার রাজ্যের সুযোগ",
  }),
  ta: withOverrides(enDictionary, {
    headingHi: "நீங்கள் என்ன தேடுகிறீர்கள்?",
    headingEn: "இந்தியா முழுவதும் வேலைகள், திட்டங்கள், உதவித்தொகை & இலவச கருவிகள்",
    searchButton: "தேடு",
    browseCategories: "பிரிவு வாரியாக காண்க",
    latestUpdates: "சமீபத்திய தகவல்கள்",
    nearYou: "உங்கள் மாநில வாய்ப்புகள்",
  }),
  te: withOverrides(enDictionary, {
    headingHi: "మీరు ఏమి వెతుకుతున్నారు?",
    headingEn: "భారతదేశం అంతటా ఉద్యోగాలు, పథకాలు, స్కాలర్‌షిప్‌లు & ఉచిత టూల్స్",
    searchButton: "వెతకండి",
    browseCategories: "వర్గాల వారీగా చూడండి",
    latestUpdates: "తాజా అప్‌డేట్స్",
    nearYou: "మీ రాష్ట్ర అవకాశాలు",
  }),
  mr: withOverrides(hiDictionary, {
    headingHi: "तुम्ही काय शोधत आहात?",
    headingEn: "संपूर्ण भारतातील नोकऱ्या, योजना, शिष्यवृत्ती आणि मोफत टूल्स",
    searchButton: "शोधा",
    browseCategories: "वर्गानुसार पहा",
    latestUpdates: "ताज्या घडामोडी",
    nearYou: "तुमच्या राज्यातील संधी",
  }),
  gu: withOverrides(enDictionary, {
    headingHi: "તમે શું શોધી રહ્યા છો?",
    headingEn: "ભારતભરની નોકરીઓ, યોજનાઓ, શિષ્યવૃત્તિ અને મફત ટૂલ્સ",
    searchButton: "શોધો",
    browseCategories: "શ્રેણી પ્રમાણે જુઓ",
    latestUpdates: "તાજા અપડેટ્સ",
    nearYou: "તમારા રાજ્યની તકો",
  }),
  kn: withOverrides(enDictionary, {
    headingHi: "ನೀವು ಏನನ್ನು ಹುಡುಕುತ್ತಿದ್ದೀರಿ?",
    headingEn: "ಭಾರತದಾದ್ಯಂತ ಉದ್ಯೋಗಗಳು, ಯೋಜನೆಗಳು, ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಉಚಿತ ಸಾಧನಗಳು",
    searchButton: "ಹುಡುಕಿ",
    browseCategories: "ವರ್ಗದ ಪ್ರಕಾರ ನೋಡಿ",
    latestUpdates: "ಇತ್ತೀಚಿನ ಮಾಹಿತಿಗಳು",
    nearYou: "ನಿಮ್ಮ ರಾಜ್ಯದ ಅವಕಾಶಗಳು",
  }),
  pa: withOverrides(hiDictionary, {
    headingHi: "ਤੁਸੀਂ ਕੀ ਲੱਭ ਰਹੇ ਹੋ?",
    headingEn: "ਸਾਰੇ ਭਾਰਤ ਦੀਆਂ ਨੌਕਰੀਆਂ, ਸਕੀਮਾਂ, ਵਜ਼ੀਫ਼ੇ ਅਤੇ ਮੁਫ਼ਤ ਟੂਲਜ਼",
    searchButton: "ਖੋਜੋ",
    browseCategories: "ਸ਼੍ਰੇਣੀ ਅਨੁਸਾਰ ਵੇਖੋ",
    latestUpdates: "ਤਾਜ਼ਾ ਅਪਡੇਟਸ",
    nearYou: "ਤੁਹਾਡੇ ਰਾਜ ਦੇ ਮੌਕੇ",
  }),
};
