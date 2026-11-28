// Bangla Dialect Translator — beta rule/phrase engine.
// This is NOT a neural model. It is a transparent, editable rule layer:
// exact phrasebook matches first, then word-by-word mapping through
// Standard Bangla as a pivot. The P3 replacement is a fine-tuned
// BanglaT5 model (see README and the Research tab).
// Sources: research report in the project repo (Saptak/Dwadash,
// Vashantor, BanglaDINT-T5, ChatgaiyyaLM). Attested word pairs from
// the research are marked ATTESTED; all other mappings are
// best-effort, labelled beta, and correctable in the app.

export type DialectCode =
  | "standard" | "noakhali" | "barishal" | "chittagong" | "sylhet"
  | "mymensingh" | "rangpur" | "dhaka";

export interface Dialect {
  code: DialectCode;
  name: string;
  nativeName: string;
  region: string;
  speakers: string;
  distanceFromStandard: string; // Dwadash linguistic distance, /10, where known
  saptakPairs: string;
  dialectToStandardBleu: string; // BanglaT5, Dwadash — dialect -> Standard
  qualityNote: string;
  greeting: string;
}

export const DIALECTS: Dialect[] = [
  { code: "standard", name: "Standard Bangla", nativeName: "চলিত বাংলা", region: "Bangladesh (standard / pivot)", speakers: "—", distanceFromStandard: "0 / 10", saptakPairs: "11,056", dialectToStandardBleu: "— (pivot)", qualityNote: "The bridge language. Every dialect→dialect route goes through Standard in this beta build.", greeting: "আসসালামু আলাইকুম, কেমন আছেন?" },
  { code: "barishal", name: "Barishal", nativeName: "বরিশালি", region: "Barishal", speakers: "~9M", distanceFromStandard: "Close", saptakPairs: "4,270", dialectToStandardBleu: "~50", qualityNote: "One of the closest dialects to Standard. Easiest to translate well.", greeting: "কেমন আছেন? ভালো আছেন তো?" },
  { code: "mymensingh", name: "Mymensingh", nativeName: "ময়মনসিংহ", region: "Mymensingh", speakers: "~10M", distanceFromStandard: "2.5 / 10", saptakPairs: "5,712", dialectToStandardBleu: "~55", qualityNote: "Closest dialect in the research (distance 2.5/10). Highest expected quality.", greeting: "কেমন আছুইন? ভালা আছুইন?" },
  { code: "dhaka", name: "Dhakaiya", nativeName: "ঢাকাইয়া", region: "Old Dhaka / Dhaka", speakers: "~3M", distanceFromStandard: "Very close", saptakPairs: "No parallel dataset found", dialectToStandardBleu: "Not measured", qualityNote: "Close to Standard; included mainly as a control. No parallel dataset was found for Dhakaiya — it would need collection from scratch.", greeting: "কেমন আছেন? কী করতাছেন?" },
  { code: "noakhali", name: "Noakhali", nativeName: "নোয়াখাইল্লা", region: "Noakhali", speakers: "~5M", distanceFromStandard: "Distinct continuum", saptakPairs: "5,000", dialectToStandardBleu: "~45–50 (est.)", qualityNote: "Distinct dialect continuum with Chittagong. Expect spelling variation.", greeting: "কেন্নে আছেন? ভালা আছেন নি?" },
  { code: "rangpur", name: "Rangpur", nativeName: "রংপুরি", region: "Rangpur", speakers: "~10M (Rangpuri)", distanceFromStandard: "Uncertain — label ambiguous", saptakPairs: "655 (thinnest)", dialectToStandardBleu: "Not measured", qualityNote: "Thinnest data of all in-scope dialects (655 pairs). Rangpuri/Kamtapuri may be a distinct language — define the variety before trusting output.", greeting: "কেমন আছেন? ভালো আছেন?" },
  { code: "sylhet", name: "Sylhet", nativeName: "সিলেটি", region: "Sylhet", speakers: "~11M", distanceFromStandard: "8.2 / 10", saptakPairs: "6,422", dialectToStandardBleu: "~46", qualityNote: "Near-separate language, ~70% lexical similarity with Bengali, not mutually intelligible. Weakest pair — expect errors.", greeting: "কিলা আছইন? ভালা আছইন নি?" },
  { code: "chittagong", name: "Chittagong", nativeName: "চাটগাঁইয়া", region: "Chittagong", speakers: "~13–14M", distanceFromStandard: "9.0 / 10", saptakPairs: "10,567", dialectToStandardBleu: "~43", qualityNote: "Near-separate language, no standard written form. Weakest pair — expect errors.", greeting: "কেনে আছো? ভালা আছো নি?" },
];

export const dialectByCode = (code: DialectCode): Dialect =>
  DIALECTS.find((d) => d.code === code) ?? DIALECTS[0];

// ---------------------------------------------------------------------------
// Word maps: Standard Bangla word -> dialect word.
// ATTESTED (from the research): আমি -> মুই, বাড়ি -> ঘর,
// করছি -> কইরদ্দাম (Sylheti). Everything else is a best-effort
// rule mapping, labelled beta in the UI and correctable.
// ---------------------------------------------------------------------------
type WordMap = Record<string, string>;

const STANDARD_TO: Record<Exclude<DialectCode, "standard">, WordMap> = {
  noakhali: {
    "আমি": "আঁই", "তুমি": "তুঁই", "সে": "হেতে", "আমরা": "আঁরা", "তোমরা": "তোঁরা",
    "বাড়ি": "বাড়ি", "ঘর": "ঘর", "যাচ্ছি": "যাইতেছি", "যাব": "যাইম", "যাও": "যাও",
    "করছি": "করতেছি", "করব": "করমু", "খাচ্ছি": "খাইতেছি", "খাব": "খাইম",
    "ভালো": "ভালা", "কেমন": "কেন্নে", "আছ": "আছ", "আছো": "আছো", "আছেন": "আছেন",
    "কোথায়": "কোন্ডে", "কখন": "কোহন", "কেন": "কিল্লাই", "কি": "কি", "আজ": "আইজ্জা",
    "এখন": "এহন", "পরে": "পরে", "পানি": "ফানি", "ভাত": "ভাত", "মাছ": "মাছ",
    "মা": "মা", "বাবা": "বাবা", "ভাই": "ভাই", "বোন": "বোইন", "বন্ধু": "বন্ধু",
    "স্কুল": "স্কুল", "কাজ": "কাম", "টাকা": "টিয়া", "বাজার": "বাজার", "রাস্তা": "রাস্তা",
    "বৃষ্টি": "বৃষ্টি", "গরম": "গরম", "ঠান্ডা": "ঠান্ডা", "বড়": "বড়", "ছোট": "ছোট",
  },
  barishal: {
    "আমি": "মুই", "তুমি": "তুমি", "সে": "হে", "আমরা": "আমরা", "তোমরা": "তোমরা",
    "বাড়ি": "বাড়ি", "ঘর": "ঘর", "যাচ্ছি": "যাইতেছি", "যাব": "যামু", "যাও": "যাও",
    "করছি": "করতেছি", "করব": "করমু", "খাচ্ছি": "খাইতেছি", "খাব": "খামু",
    "ভালো": "ভালো", "কেমন": "কেমন", "আছ": "আছ", "আছো": "আছো", "আছেন": "আছেন",
    "কোথায়": "কোন্ডা", "কখন": "কোহন", "কেন": "ক্যা", "কি": "কি", "আজ": "আইজ",
    "এখন": "এহন", "পরে": "পরে", "পানি": "পানি", "ভাত": "ভাত", "মাছ": "মাছ",
    "মা": "মা", "বাবা": "বাবা", "ভাই": "ভাই", "বোন": "বোইন", "বন্ধু": "বন্ধু",
    "স্কুল": "ইস্কুল", "কাজ": "কাম", "টাকা": "টাহা", "বাজার": "বাজার", "রাস্তা": "রাস্তা",
    "বৃষ্টি": "বৃষ্টি", "গরম": "গরম", "ঠান্ডা": "ঠান্ডা", "বড়": "বড়", "ছোট": "ছোট",
  },
  chittagong: {
    "আমি": "আঁই", "তুমি": "তুঁই", "সে": "ইতে", "আমরা": "আঁরা", "তোমরা": "তোঁরা",
    "বাড়ি": "বাড়ি", "ঘর": "ঘর", "যাচ্ছি": "যাইর", "যাব": "যাইয়ুম", "যাও": "যাও",
    "করছি": "গরির", "করব": "গরিয়ুম", "খাচ্ছি": "হাইর", "খাব": "হাইয়ুম",
    "ভালো": "ভালা", "কেমন": "কেনে", "আছ": "আছ", "আছো": "আছো", "আছেন": "আছোন",
    "কোথায়": "হন্ডে", "কখন": "হখন", "কেন": "কিল্লাই", "কি": "কি", "আজ": "আইজ্জা",
    "এখন": "এহন", "পরে": "ফরে", "পানি": "ফানি", "ভাত": "ভাত", "মাছ": "মাছ",
    "মা": "মা", "বাবা": "বাবা", "ভাই": "ভাই", "বোন": "বোইন", "বন্ধু": "বন্ধু",
    "স্কুল": "ইস্কুল", "কাজ": "হাম", "টাকা": "টিয়া", "বাজার": "বাজার", "রাস্তা": "রাস্তা",
    "বৃষ্টি": "বৃষ্টি", "গরম": "গরম", "ঠান্ডা": "ঠান্ডা", "বড়": "ডঁর", "ছোট": "ছোড",
  },
  sylhet: {
    "আমি": "আমি", "তুমি": "তুমি", "সে": "হে", "আমরা": "আমরা", "তোমরা": "তুমরা",
    "বাড়ি": "বাড়ি", "ঘর": "ঘর", "যাচ্ছি": "যাইরাম", "যাব": "যাইমু", "যাও": "যাও",
    "করছি": "কইরদ্দাম", "করব": "করমু", "খাচ্ছি": "খাইরাম", "খাব": "খাইমু",
    "ভালো": "ভালা", "কেমন": "কিলা", "আছ": "আছ", "আছো": "আছো", "আছেন": "আছইন",
    "কোথায়": "খানো", "কখন": "খখন", "কেন": "কেনে", "কি": "কিতা", "আজ": "আইজ",
    "এখন": "অখন", "পরে": "বাদে", "পানি": "ফানি", "ভাত": "ভাত", "মাছ": "মাছ",
    "মা": "মাই", "বাবা": "বাবা", "ভাই": "ভাই", "বোন": "বইন", "বন্ধু": "বন্ধু",
    "স্কুল": "ইস্কুল", "কাজ": "খাম", "টাকা": "টেখা", "বাজার": "বাজার", "রাস্তা": "রাস্তা",
    "বৃষ্টি": "বৃষ্টি", "গরম": "গরম", "ঠান্ডা": "ঠান্ডা", "বড়": "বড়", "ছোট": "ছোট",
  },
  mymensingh: {
    "আমি": "মুই", "তুমি": "তুমি", "সে": "হে", "আমরা": "আমরা", "তোমরা": "তোমরা",
    "বাড়ি": "ঘর", "ঘর": "ঘর", "যাচ্ছি": "যাইতাছি", "যাব": "যামু", "যাও": "যাও",
    "করছি": "করতাছি", "করব": "করমু", "খাচ্ছি": "খাইতাছি", "খাব": "খামু",
    "ভালো": "ভালা", "কেমন": "কেমুন", "আছ": "আছ", "আছো": "আছো", "আছেন": "আছেন",
    "কোথায়": "কই", "কখন": "কহন", "কেন": "ক্যা", "কি": "কি", "আজ": "আইজ",
    "এখন": "এহন", "পরে": "পরে", "পানি": "পানি", "ভাত": "ভাত", "মাছ": "মাছ",
    "মা": "মা", "বাবা": "বাবা", "ভাই": "ভাই", "বোন": "বোইন", "বন্ধু": "বন্ধু",
    "স্কুল": "ইস্কুল", "কাজ": "কাম", "টাকা": "টাহা", "বাজার": "বাজার", "রাস্তা": "রাস্তা",
    "বৃষ্টি": "বৃষ্টি", "গরম": "গরম", "ঠান্ডা": "ঠান্ডা", "বড়": "বড়", "ছোট": "ছোট",
  },
  rangpur: {
    "আমি": "মুই", "তুমি": "তোমরা", "সে": "উই", "আমরা": "হামরা", "তোমরা": "তোমরা",
    "বাড়ি": "ঘর", "ঘর": "ঘর", "যাচ্ছি": "যাইম", "যাব": "যাইম", "যাও": "যাও",
    "করছি": "করিম", "করব": "করিম", "খাচ্ছি": "খাইম", "খাব": "খাইম",
    "ভালো": "ভালো", "কেমন": "কেমন", "আছ": "আছ", "আছো": "আছো", "আছেন": "আছেন",
    "কোথায়": "কোনঠে", "কখন": "কোখন", "কেন": "কেনে", "কি": "কি", "আজ": "আইজ",
    "এখন": "এলা", "পরে": "পরে", "পানি": "পানি", "ভাত": "ভাত", "মাছ": "মাছ",
    "মা": "মা", "বাবা": "বাবা", "ভাই": "ভাই", "বোন": "বোইন", "বন্ধু": "বন্ধু",
    "স্কুল": "ইস্কুল", "কাজ": "কাম", "টাকা": "টাকা", "বাজার": "বাজার", "রাস্তা": "রাস্তা",
    "বৃষ্টি": "বৃষ্টি", "গরম": "গরম", "ঠান্ডা": "ঠান্ডা", "বড়": "বড়", "ছোট": "ছোট",
  },
  dhaka: {
    "আমি": "আমি", "তুমি": "তুমি", "সে": "হে", "আমরা": "আমরা", "তোমরা": "তোমরা",
    "বাড়ি": "বাড়ি", "ঘর": "ঘর", "যাচ্ছি": "যাইতাছি", "যাব": "যামু", "যাও": "যাও",
    "করছি": "করতাছি", "করব": "করমু", "খাচ্ছি": "খাইতাছি", "খাব": "খামু",
    "ভালো": "ভালো", "কেমন": "কেমন", "আছ": "আছ", "আছো": "আছো", "আছেন": "আছেন",
    "কোথায়": "কই", "কখন": "কহন", "কেন": "ক্যা", "কি": "কি", "আজ": "আইজ",
    "এখন": "এহন", "পরে": "পরে", "পানি": "পানি", "ভাত": "ভাত", "মাছ": "মাছ",
    "মা": "মা", "বাবা": "বাবা", "ভাই": "ভাই", "বোন": "বোইন", "বন্ধু": "বন্ধু",
    "স্কুল": "ইস্কুল", "কাজ": "কাম", "টাকা": "টাহা", "বাজার": "বাজার", "রাস্তা": "রাস্তা",
    "বৃষ্টি": "বৃষ্টি", "গরম": "গরম", "ঠান্ডা": "ঠান্ডা", "বড়": "বড়", "ছোট": "ছোট",
  },
};

// Reverse maps are built automatically: dialect word -> Standard.
function reverseMap(map: WordMap): WordMap {
  const out: WordMap = {};
  for (const [std, dia] of Object.entries(map)) {
    if (!out[dia]) out[dia] = std;
  }
  return out;
}

const DIALECT_TO_STANDARD: Record<Exclude<DialectCode, "standard">, WordMap> = {
  noakhali: reverseMap(STANDARD_TO.noakhali),
  barishal: reverseMap(STANDARD_TO.barishal),
  chittagong: reverseMap(STANDARD_TO.chittagong),
  sylhet: reverseMap(STANDARD_TO.sylhet),
  mymensingh: reverseMap(STANDARD_TO.mymensingh),
  rangpur: reverseMap(STANDARD_TO.rangpur),
  dhaka: reverseMap(STANDARD_TO.dhaka),
};

// Roman (Banglish) word maps for the most common words, per dialect.
const ROMAN_TO_STANDARD: Record<Exclude<DialectCode, "standard">, Record<string, string>> = {
  noakhali: { "aai": "আমি", "tui": "তুমি", "bari": "বাড়ি", "jaitesi": "যাচ্ছি", "kortesi": "করছি", "khaitesi": "খাচ্ছি", "bhala": "ভালো", "kenne": "কেমন", "konde": "কোথায়", "fani": "পানি" },
  barishal: { "mui": "আমি", "tumi": "তুমি", "bari": "বাড়ি", "jaitesi": "যাচ্ছি", "kortesi": "করছি", "khaitesi": "খাচ্ছি", "konda": "কোথায়", "taha": "টাকা" },
  chittagong: { "aai": "আমি", "tui": "তুমি", "bari": "বাড়ি", "jair": "যাচ্ছি", "gorir": "করছি", "hair": "খাচ্ছি", "bhala": "ভালো", "kene": "কেমন", "honde": "কোথায়", "fani": "পানি" },
  sylhet: { "ami": "আমি", "tumi": "তুমি", "bari": "বাড়ি", "jairam": "যাচ্ছি", "koirddam": "করছি", "khairam": "খাচ্ছি", "bhala": "ভালো", "kila": "কেমন", "khano": "কোথায়", "fani": "পানি", "kita": "কি" },
  mymensingh: { "mui": "আমি", "tumi": "তুমি", "ghor": "বাড়ি", "jaitasi": "যাচ্ছি", "kortasi": "করছি", "khaitasi": "খাচ্ছি", "kemun": "কেমন", "koi": "কোথায়" },
  rangpur: { "mui": "আমি", "tomra": "তুমি", "ghor": "বাড়ি", "jaim": "যাচ্ছি", "korim": "করছি", "khaim": "খাচ্ছি", "konthe": "কোথায়" },
  dhaka: { "ami": "আমি", "tumi": "তুমি", "bari": "বাড়ি", "jaitasi": "যাচ্ছি", "kortasi": "করছি", "khaitasi": "খাচ্ছি", "koi": "কোথায়" },
};

const ROMAN_STANDARD_TO: Record<Exclude<DialectCode, "standard">, Record<string, string>> = {
  noakhali: { "ami": "aai", "tumi": "tui", "bari": "bari", "jacchhi": "jaitesi", "korchhi": "kortesi", "khachchhi": "khaitesi", "bhalo": "bhala", "kemon": "kenne", "kothay": "konde", "pani": "fani" },
  barishal: { "ami": "mui", "tumi": "tumi", "bari": "bari", "jacchhi": "jaitesi", "korchhi": "kortesi", "khachchhi": "khaitesi", "kothay": "konda", "taka": "taha" },
  chittagong: { "ami": "aai", "tumi": "tui", "bari": "bari", "jacchhi": "jair", "korchhi": "gorir", "khachchhi": "hair", "bhalo": "bhala", "kemon": "kene", "kothay": "honde", "pani": "fani" },
  sylhet: { "ami": "ami", "tumi": "tumi", "bari": "bari", "jacchhi": "jairam", "korchhi": "koirddam", "khachchhi": "khairam", "bhalo": "bhala", "kemon": "kila", "kothay": "khano", "pani": "fani", "ki": "kita" },
  mymensingh: { "ami": "mui", "tumi": "tumi", "bari": "ghor", "jacchhi": "jaitasi", "korchhi": "kortasi", "khachchhi": "khaitasi", "kemon": "kemun", "kothay": "koi" },
  rangpur: { "ami": "mui", "tumi": "tomra", "bari": "ghor", "jacchhi": "jaim", "korchhi": "korim", "khachchhi": "khaim", "kothay": "konthe" },
  dhaka: { "ami": "ami", "tumi": "tumi", "bari": "bari", "jacchhi": "jaitasi", "korchhi": "kortasi", "khachchhi": "khaitasi", "kothay": "koi" },
};

// ---------------------------------------------------------------------------
// Phrasebook: exact-match sentences first. Only the Sylheti example below
// was verified in an earlier live check; the rest are Standard prompt
// sentences whose dialect rendering comes from the rule engine (beta).
// ---------------------------------------------------------------------------
export interface PhraseEntry {
  id: string;
  domain: string;
  standard: string;
  note?: string;
}

export const PHRASEBOOK: PhraseEntry[] = [
  { id: "greet-1", domain: "Greetings", standard: "আসসালামু আলাইকুম, কেমন আছেন?" },
  { id: "greet-2", domain: "Greetings", standard: "শুভ সকাল, ভালো আছেন তো?" },
  { id: "greet-3", domain: "Greetings", standard: "ধন্যবাদ, আবার দেখা হবে।" },
  { id: "family-1", domain: "Family", standard: "আমি এখন বাড়ি যাচ্ছি, তুমি আমার সাথে যাবে?" },
  { id: "family-2", domain: "Family", standard: "মা, ভাত খাচ্ছি, পরে কথা বলব।" },
  { id: "family-3", domain: "Family", standard: "আমার ভাই স্কুল যাচ্ছি।" },
  { id: "food-1", domain: "Food", standard: "আজ ভাত আর মাছ খাব।" },
  { id: "food-2", domain: "Food", standard: "পানি খাব, খুব গরম লাগছে।" },
  { id: "food-3", domain: "Food", standard: "বাজারে যাচ্ছি, টাকা লাগবে।" },
  { id: "work-1", domain: "Work", standard: "আমি কাজ করছি, পরে কথা বলব।" },
  { id: "work-2", domain: "Work", standard: "আজ কাজ আছে, কাল যাব।" },
  { id: "health-1", domain: "Health", standard: "আমার ঠান্ডা লেগেছে, ভালো লাগছে না।" },
  { id: "health-2", domain: "Health", standard: "ডাক্তারের কাছে যাচ্ছি।" },
  { id: "transport-1", domain: "Transport", standard: "বাজার কোথায়? রাস্তা কোন দিকে?" },
  { id: "transport-2", domain: "Transport", standard: "গাড়ি এখন আসবে।" },
  { id: "school-1", domain: "School", standard: "আমি স্কুল যাচ্ছি।" },
  { id: "school-2", domain: "School", standard: "আজ স্কুল বন্ধ।" },
  { id: "money-1", domain: "Money", standard: "টাকা কোথায়? বাজারে যাব।" },
  { id: "weather-1", domain: "Weather", standard: "আজ বৃষ্টি হচ্ছে, ঠান্ডা লাগছে।" },
  { id: "weather-2", domain: "Weather", standard: "আজ খুব গরম।" },
  { id: "festival-1", domain: "Festivals", standard: "ঈদ মোবারক, ভালো থাকবেন।" },
  { id: "festival-2", domain: "Festivals", standard: "শুভ নববর্ষ, সবাই ভালো থাকুক।" },
];

// Verified example: Standard -> Sylheti, checked live in an earlier build.
// "আমি এখন বাড়ি যাচ্ছি, তুমি আমার সাথে যাবে?" -> Sylheti
export const VERIFIED_EXAMPLES: { from: DialectCode; to: DialectCode; input: string; output: string }[] = [
  { from: "standard", to: "sylhet", input: "আমি এখন বাড়ি যাচ্ছি, তুমি আমার সাথে যাবে?", output: "আমি এখন বাড়িত যাইরাম, তুমি আমার লগে যাইবায় নি?" },
];

export const ATTESTED_WORD_PAIRS: { standard: string; dialect: string; dialectName: string; source: string }[] = [
  { standard: "আমি", dialect: "মুই", dialectName: "Mymensingh / Rangpur", source: "Dwadash / Saptak — direct dialect→dialect example" },
  { standard: "বাড়ি", dialect: "ঘর", dialectName: "Mymensingh / Rangpur", source: "Dwadash / Saptak — direct dialect→dialect example" },
  { standard: "করছি", dialect: "কইরদ্দাম", dialectName: "Sylheti", source: "Dwadash error analysis — Sylheti form of করছি" },
];

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------
export type ScriptKind = "bengali" | "roman" | "mixed" | "unknown";

export function detectScript(text: string): ScriptKind {
  const hasBengali = /[\u0980-\u09FF]/.test(text);
  const hasLatin = /[A-Za-z]/.test(text);
  if (hasBengali && hasLatin) return "mixed";
  if (hasBengali) return "bengali";
  if (hasLatin) return "roman";
  return "unknown";
}

export interface TranslationResult {
  output: string;
  bridge: string | null; // Standard Bangla intermediate, for dialect->dialect
  changed: { from: string; to: string }[];
  unchangedCount: number;
  totalWords: number;
  confidence: "high" | "medium" | "low";
  confidenceNote: string;
  engine: "phrasebook" | "rule";
  script: ScriptKind;
}

function splitTokens(text: string): string[] {
  return text.split(/(\s+|[।,.!?؟;:'"()\-])/).filter((t) => t.length > 0);
}

function translateBengaliWord(word: string, from: DialectCode, to: DialectCode): string {
  if (from === to) return word;
  // Step 1: normalise to Standard.
  let std = word;
  if (from !== "standard") {
    std = DIALECT_TO_STANDARD[from]?.[word] ?? word;
  }
  // Step 2: Standard -> target.
  if (to === "standard") return std;
  return STANDARD_TO[to]?.[std] ?? std;
}

function translateRomanWord(word: string, from: DialectCode, to: DialectCode): string {
  const lower = word.toLowerCase();
  if (from === to) return word;
  let stdRoman = lower;
  if (from !== "standard") {
    // Roman dialect word -> Bengali standard word, then keep as Roman standard? 
    // For the bridge we show the Bengali standard word.
    const bengaliStd = ROMAN_TO_STANDARD[from]?.[lower];
    if (bengaliStd) return bengaliStd; // bridge handled by caller for Roman; keep simple
    stdRoman = lower;
  }
  if (to === "standard") return stdRoman;
  return ROMAN_STANDARD_TO[to]?.[stdRoman] ?? stdRoman;
}

export function translateText(input: string, from: DialectCode, to: DialectCode): TranslationResult {
  const text = input.trim();
  const script = detectScript(text);

  // 1. Verified examples / phrasebook exact match (Bengali script).
  const verified = VERIFIED_EXAMPLES.find((e) => e.from === from && e.to === to && e.input === text);
  if (verified) {
    return {
      output: verified.output,
      bridge: from !== "standard" && to !== "standard" ? text : null,
      changed: [{ from: text, to: verified.output }],
      unchangedCount: 0,
      totalWords: text.split(/\s+/).length,
      confidence: "high",
      confidenceNote: "Exact verified example — checked against a live translation before.",
      engine: "phrasebook",
      script,
    };
  }
  const phrase = PHRASEBOOK.find((p) => p.standard === text && from === "standard");
  if (phrase && to !== "standard") {
    // Fall through to rule translation, but mark as phrasebook prompt.
    // (No pre-filled dialect rendering is invented for prompt sentences.)
  }

  if (!text) {
    return { output: "", bridge: null, changed: [], unchangedCount: 0, totalWords: 0, confidence: "low", confidenceNote: "Type something to translate.", engine: "rule", script };
  }

  // 2. Rule translation, word by word, via Standard pivot.
  const tokens = splitTokens(text);
  const changed: { from: string; to: string }[] = [];
  let unchangedCount = 0;
  let totalWords = 0;

  const outTokens = tokens.map((tok) => {
    if (/^\s+$/.test(tok) || /^[।,.!?;:'"()\-]+$/.test(tok)) return tok;
    totalWords += 1;
    let out: string;
    if (script === "roman" || script === "mixed") {
      // Roman words: map through Roman tables; Bengali tokens pass through the Bengali path.
      if (/[A-Za-z]/.test(tok)) {
        const lower = tok.toLowerCase();
        if (from !== "standard" && to === "standard") {
          const bengali = ROMAN_TO_STANDARD[from][lower];
          out = bengali ? romanToBengaliRoman(bengali) : tok;
        } else if (from === "standard" && to !== "standard") {
          out = ROMAN_STANDARD_TO[to][lower] ?? tok;
        } else if (from !== "standard" && to !== "standard") {
          const stdRoman = romanDialectToStandardRoman(lower, from);
          out = ROMAN_STANDARD_TO[to][stdRoman] ?? stdRoman;
        } else {
          out = tok;
        }
      } else {
        out = translateBengaliWord(tok, from, to);
      }
    } else {
      out = translateBengaliWord(tok, from, to);
    }
    if (out !== tok) changed.push({ from: tok, to: out });
    else unchangedCount += 1;
    return out;
  });

  // Bridge (Standard) for dialect -> dialect.
  let bridge: string | null = null;
  if (from !== "standard" && to !== "standard") {
    bridge = tokens.map((tok) => {
      if (/^\s+$/.test(tok) || /^[।,.!?;:'"()\-]+$/.test(tok)) return tok;
      if (/[A-Za-z]/.test(tok)) return romanDialectToStandardRoman(tok.toLowerCase(), from);
      return translateBengaliWord(tok, from, "standard");
    }).join("");
  }

  const coverage = totalWords === 0 ? 0 : changed.length / totalWords;
  const hard = to === "chittagong" || to === "sylhet" || from === "chittagong" || from === "sylhet";
  const reverse = from === "standard" && to !== "standard";
  let confidence: "high" | "medium" | "low" = "medium";
  let confidenceNote = "";
  if (coverage >= 0.5 && !hard && !reverse) { confidence = "medium"; confidenceNote = "Rule engine: most words were mapped. This is a beta result — check it before sharing."; }
  else if (coverage >= 0.5 && hard) { confidence = "low"; confidenceNote = "Rule engine: words were mapped, but Chittagonian and Sylheti are near-separate languages — expect errors. Please suggest a correction."; }
  else if (reverse) { confidence = "low"; confidenceNote = "Standard → dialect is the hardest direction in the research (about 10–12 BLEU worse). Treat this as a draft."; }
  else { confidence = "low"; confidenceNote = "Rule engine: only a few words were mapped. Unchanged words were kept as-is — the sentence may be incomplete."; }
  if (script === "roman") confidenceNote += " Roman input is the hardest mode in the research; Bengali script works better.";

  return { output: outTokens.join(""), bridge, changed, unchangedCount, totalWords, confidence, confidenceNote, engine: "rule", script };
}

function romanToBengaliRoman(bengali: string): string {
  // Minimal Roman rendering of a Bengali standard word, for Roman->Standard display.
  const map: Record<string, string> = { "আমি": "ami", "তুমি": "tumi", "বাড়ি": "bari", "যাচ্ছি": "jacchhi", "করছি": "korchhi", "খাচ্ছি": "khachchhi", "ভালো": "bhalo", "কেমন": "kemon", "কোথায়": "kothay", "পানি": "pani", "ভাত": "bhat", "মাছ": "machh" };
  return map[bengali] ?? bengali;
}

function romanDialectToStandardRoman(word: string, from: DialectCode): string {
  if (from === "standard") return word;
  const bengali = ROMAN_TO_STANDARD[from]?.[word];
  return bengali ? romanToBengaliRoman(bengali) : word;
}

export const PHRASEBOOK_DOMAINS = [...new Set(PHRASEBOOK.map((p) => p.domain))];
