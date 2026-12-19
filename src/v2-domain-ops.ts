export interface TenderRuleSnapshot {
  readonly snapshotId: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly maxBidBondBps: number;
}

export interface TenderExtractInput {
  readonly tenderId: string;
  readonly budgetText: string;
  readonly bidBondText: string;
  readonly mandatoryClauses: readonly { id: string; text: string; starred: boolean }[];
}

export interface TenderExtractSummary {
  readonly tenderId: string;
  readonly budgetFormatted: string;
  readonly bidBondFormatted: string;
  readonly bidBondExceedsStatutoryCap: boolean;
  readonly disqualificationClauseIds: readonly string[];
}

export interface DomainResultV1<T> {
  readonly schemaVersion: 'DomainResult/v1';
  readonly domain: 'tender-extract';
  readonly pinnedSnapshotId: string;
  readonly data: T;
  readonly warnings: readonly string[];
}

function parseCents(raw: string): bigint {
  const clean = raw.trim().replace(/[,_\s¥$]/g, '');
  if (!/^\d+(\.\d+)?$/.test(clean)) throw new Error(`Invalid tender amount: ${raw}`);
  const [w, f = ''] = clean.split('.');
  return BigInt(w ?? '0') * 100n + BigInt(f.padEnd(2, '0').slice(0, 2));
}

function formatCents(v: bigint): string {
  return `${(v / 100n).toString()}.${(v % 100n).toString().padStart(2, '0')}`;
}

export function extractTenderEssentialsV2(
  input: TenderExtractInput,
  snapshot: TenderRuleSnapshot,
  asOfDate: string,
): DomainResultV1<TenderExtractSummary> {
  const warnings: string[] = [];
  if (asOfDate < snapshot.effectiveFrom || asOfDate > snapshot.effectiveTo) {
    warnings.push(`Tender rule snapshot ${snapshot.snapshotId} is outside effective period.`);
  }
  const budget = parseCents(input.budgetText);
  const bond = parseCents(input.bidBondText);
  const maxBond = (budget * BigInt(snapshot.maxBidBondBps)) / 10000n;
  const bidBondExceedsStatutoryCap = bond > maxBond;
  if (bidBondExceedsStatutoryCap) {
    warnings.push('Bid bond exceeds statutory maximum percentage of budget.');
  }
  const disqualificationClauseIds = input.mandatoryClauses
    .filter((c) => c.starred || /废标|无效投标|disqualif/i.test(c.text))
    .map((c) => c.id);

  return {
    schemaVersion: 'DomainResult/v1',
    domain: 'tender-extract',
    pinnedSnapshotId: snapshot.snapshotId,
    data: {
      tenderId: input.tenderId,
      budgetFormatted: formatCents(budget),
      bidBondFormatted: formatCents(bond),
      bidBondExceedsStatutoryCap,
      disqualificationClauseIds,
    },
    warnings,
  };
}
