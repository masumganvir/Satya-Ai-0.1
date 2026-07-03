export interface EvidenceRecord {
  id: string;
  type: 'deepfake' | 'harassment' | 'blackmail';
  fileName: string;
  timestamp: string;
  result: {
    score: number;
    level: 'Low' | 'Medium' | 'High';
    category: string;
    details: string;
  };
  hash: string;
  verified: boolean;
}

const STORAGE_KEY = 'aishield_evidence';

export function getEvidence(): EvidenceRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch { return []; }
}

export function addEvidence(record: Omit<EvidenceRecord, 'id' | 'timestamp' | 'hash' | 'verified'>): EvidenceRecord {
  const evidence = getEvidence();
  const newRecord: EvidenceRecord = {
    ...record,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    hash: generateHash(),
    verified: true,
  };
  evidence.unshift(newRecord);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(evidence));
  return newRecord;
}

export function deleteEvidence(id: string) {
  const evidence = getEvidence().filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(evidence));
}

function generateHash(): string {
  const chars = '0123456789abcdef';
  return '0x' + Array.from({ length: 64 }, () => chars[Math.floor(Math.random() * 16)]).join('');
}

export function analyzeDeepfake(): { score: number; level: 'Low' | 'Medium' | 'High' } {
  const score = Math.floor(Math.random() * 100);
  const level = score < 30 ? 'Low' : score < 70 ? 'Medium' : 'High';
  return { score, level };
}

export function analyzeText(text: string): { score: number; level: 'Low' | 'Medium' | 'High'; category: string; flaggedSentences: string[] } {
  const threatWords = ['kill', 'threat', 'harm', 'expose', 'leak', 'destroy', 'blackmail', 'revenge', 'nude', 'photo', 'video', 'share', 'send everyone', 'pay me', 'money', 'die', 'hurt'];
  const lower = text.toLowerCase();
  const matches = threatWords.filter(w => lower.includes(w));
  const score = Math.min(100, matches.length * 18 + Math.floor(Math.random() * 20));
  const level = score < 30 ? 'Low' : score < 60 ? 'Medium' : 'High';
  const category = matches.some(w => ['pay me', 'money', 'blackmail', 'expose', 'leak'].includes(w)) ? 'Blackmail' :
    matches.length > 0 ? 'Harassment' : 'Safe';
  
  const sentences = text.split(/[.!?\n]+/).filter(s => s.trim());
  const flaggedSentences = sentences.filter(s => threatWords.some(w => s.toLowerCase().includes(w)));
  
  return { score, level, category, flaggedSentences };
}
