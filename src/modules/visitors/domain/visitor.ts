export function newVisitor(from: TgUser): Visitor {
  return { tgId: from.id ?? 0, name: from.first_name ?? "noma'lum", runs: 0 };
}
