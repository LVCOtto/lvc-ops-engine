export function buildMissingPartNumbersCaseId({
  jobNumber,
  equipmentId,
  equipmentSequence,
  importBatchId,
}: {
  jobNumber: string;
  equipmentId?: string;
  equipmentSequence?: string;
  importBatchId: string;
}): string {
  const equipment = equipmentId || equipmentSequence || "NOEQ";
  const raw = `MPN-${jobNumber}-${equipment}-${importBatchId}`;
  return raw.replace(/\s+/g, "-").toUpperCase();
}