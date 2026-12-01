import {describe,it,expect} from 'vitest'; import {deriveStatus,independentCorroboration} from '@/lib/evidence'; import {contentHash,isDuplicate,diffSummary,normalizeUrl} from '@/lib/hash';
describe('evidence rules',()=>{ it('repetition is not corroboration',()=>{ const r=[{publisher:'A',contentHash:'x'},{publisher:'A',contentHash:'x'}]; expect(independentCorroboration(r)).toBe(1); expect(deriveStatus(r)).toBe('DOCUMENTED'); });
 it('distinct publishers+hashes corroborate',()=>{ expect(deriveStatus([{publisher:'A',contentHash:'x'},{publisher:'B',contentHash:'y'}])).toBe('CORROBORATED'); });
 it('hash is stable sha256',()=>{ expect(contentHash('hello')).toBe(contentHash('hello')); expect(contentHash('hello')).toHaveLength(64); });
 it('dedup by url normalization and hash',()=>{ expect(normalizeUrl('https://a.gov/x?utm_source=y#z')).toBe('https://a.gov/x'); expect(isDuplicate({canonicalUrl:'https://a.gov/x',contentHash:'1'},{canonicalUrl:'https://a.gov/x?utm_source=q',contentHash:'2'})).toBe(true); });
 it('diff summary',()=>{ expect(diffSummary('a b','a b')).toContain('No content'); expect(diffSummary('a b','a c d')).toContain('Changed'); }); });
