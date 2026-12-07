/**
 * @param {TgUser} from
 * @returns {Visitor}
 */
export function newVisitor(from) {
  return { tgId: from.id ?? 0, name: from.first_name ?? "noma'lum", runs: 0 };
}
