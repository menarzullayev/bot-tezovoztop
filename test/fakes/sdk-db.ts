// Stand-in for the platform `sdk/db` schema DSL and operators.
const column = {
  primaryKey: () => column,
  notNull: () => column,
  default: () => column,
};

export const table = (
  _name: string,
  columns: Record<string, unknown>,
  extra?: (t: Record<string, unknown>) => unknown,
) => {
  extra?.(columns);
  return columns;
};
export const text = () => column;
export const integer = () => column;
export const boolean = () => column;
export const json = () => column;
export const index = () => ({ on: () => ({}) });
export const sql = (strings: TemplateStringsArray) => ({ text: strings.join("?") });
export const eq = () => ({});
export const desc = () => ({});
