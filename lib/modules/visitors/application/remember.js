import { newVisitor } from "lib/modules/visitors/domain/visitor";

/** @param {VisitorStore} visitors */
export function createRemember(visitors) {
  /** @param {TgUser} from */
  return async (from) => {
    await visitors.addIfNew(newVisitor(from));
  };
}
