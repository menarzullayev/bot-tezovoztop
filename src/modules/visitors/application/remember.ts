import { newVisitor } from "lib/modules/visitors/domain/visitor";

export function createRemember(visitors: VisitorStore) {
  return async (from: TgUser) => {
    await visitors.addIfNew(newVisitor(from));
  };
}
