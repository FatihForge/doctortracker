const CONDITION_PALETTES = {
  rose: { bg: 'bg-[#fdeced]', text: 'text-[#9e1c2c]', dot: 'bg-[#d92d46]' },
  sky: { bg: 'bg-[#e8f2fe]', text: 'text-[#184fa0]', dot: 'bg-[#2b6ed4]' },
  emerald: { bg: 'bg-[#e5f5ec]', text: 'text-[#13603a]', dot: 'bg-[#1a8a52]' },
  amber: { bg: 'bg-[#fef3dc]', text: 'text-[#8c4f05]', dot: 'bg-[#d47a0a]' },
  violet: { bg: 'bg-[#f1ecfe]', text: 'text-[#5528a8]', dot: 'bg-[#7c4ce0]' },
  teal: { bg: 'bg-[#e3f4f2]', text: 'text-[#0b584e]', dot: 'bg-[#0f8274]' },
  indigo: { bg: 'bg-[#eceffe]', text: 'text-[#2e409e]', dot: 'bg-[#4f64d6]' },
  orange: { bg: 'bg-[#ffefe5]', text: 'text-[#9b370a]', dot: 'bg-[#de5c1c]' },
  pink: { bg: 'bg-[#fcebf4]', text: 'text-[#941e5b]', dot: 'bg-[#cc3b87]' },
  cyan: { bg: 'bg-[#e7f4f8]', text: 'text-[#14556b]', dot: 'bg-[#1f7f9e]' },
};

const PALETTE_LIST = Object.values(CONDITION_PALETTES);

const KEYWORD_RULES = [
  [/heart|cardiac|hypertens|blood pressure|angina|arrhythm|chest|coronary|cholesterol/i, 'rose'],
  [/migraine|stroke|epilep|seizure|vertigo|neuro|nerve|parkinson|headache|sciatica|dementia/i, 'violet'],
  [/asthma|copd|bronch|pneumon|sinus|cough|lung|breath|tb|tubercul/i, 'sky'],
  [/diabet|thyroid|hypothyroid|hyperthyroid|hormon|metabolic|gout/i, 'amber'],
  [/arthrit|fracture|knee|spine|back pain|joint|spond|bone|osteo|ligament|sprain/i, 'indigo'],
  [/eczema|psorias|acne|dermat|rash|skin|fungal|urticar|alopecia|scabies|vitiligo|allergy/i, 'cyan'],
  [/pregnan|gyne|pcos|pcod|anemia|anaemia|menstru|matern|pelvic|postnatal/i, 'pink'],
  [/fever|dengue|typhoid|infect|flu|viral|cold|malaria|tonsil|ear|throat/i, 'orange'],
  [/kidney|renal|liver|hepat|gastr|ulcer|gerd|acid|digest|bowel|stone|urine/i, 'teal'],
  [/wellness|checkup|routine|follow|vaccine|immun|growth|pediatr|child|nutrition/i, 'emerald'],
];

function hashCondition(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getConditionStyle(condition = '') {
  const normalized = String(condition).trim().toLowerCase();
  if (!normalized) return CONDITION_PALETTES.emerald;

  for (const [pattern, key] of KEYWORD_RULES) {
    if (pattern.test(normalized)) {
      return CONDITION_PALETTES[key];
    }
  }

  return PALETTE_LIST[hashCondition(normalized) % PALETTE_LIST.length];
}
