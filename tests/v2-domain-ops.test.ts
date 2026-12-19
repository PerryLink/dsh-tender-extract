import { describe, it, expect } from 'vitest';
import { extractTenderEssentialsV2 } from '../src/v2-domain-ops.js';

describe('dsh-tender-extract v2 domain ops', () => {
  it('flags bid bond exceeding statutory cap and extracts starred clauses', () => {
    const res = extractTenderEssentialsV2(
      {
        tenderId: 'RFP-2026-09',
        budgetText: '1,000,000.00',
        bidBondText: '30,000.00',
        mandatoryClauses: [
          { id: 'C1', text: 'ISO 9001 required', starred: true },
          { id: 'C2', text: 'Preferred local support', starred: false },
        ],
      },
      {
        snapshotId: 'tender-cn-2026',
        effectiveFrom: '2026-01-01',
        effectiveTo: '2026-12-31',
        maxBidBondBps: 200,
      },
      '2026-06-01',
    );
    expect(res.schemaVersion).toBe('DomainResult/v1');
    expect(res.data.bidBondExceedsStatutoryCap).toBe(true);
    expect(res.data.disqualificationClauseIds).toEqual(['C1']);
  });
});
