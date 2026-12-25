/**
 * Deterministic Binary Coder ID generator.
 *   1st user -> "coder@00001"
 *   2nd user -> "coder@00010"
 *   3rd user -> "coder@00011"
 *   4th user -> "coder@00100"
 */

export function formatBinaryCoderId(sequenceNumber: number): string {
  const safe = Math.max(1, Math.floor(sequenceNumber));
  const binary = safe.toString(2).padStart(5, "0");
  return `coder@${binary}`;
}
