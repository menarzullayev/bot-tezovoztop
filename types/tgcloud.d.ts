// Types for the platform modules ('sdk', 'sdk/db') that exist only inside Telegram Serverless.
// Only the surface this bot uses; full reference: docs/tgcloud-sdk.md. Not deployed.

interface TgUser {
  id?: number;
  first_name?: string;
  language_code?: string;
}

interface TgMessage {
  message_id: number;
  chat: { id: number };
  from?: TgUser;
  text?: string;
}

interface TgCallbackQuery {
  id: string;
  data?: string;
  from?: TgUser;
  // The bot only attaches buttons to its own chat messages, never to inline ones.
  message: TgMessage;
}

interface ProbeResult {
  kind: string;
  ok: boolean;
  ms: number;
  detail: unknown;
}

declare module "sdk/db" {
  export interface Column {
    primaryKey(options?: { autoIncrement?: boolean }): Column;
    notNull(): Column;
    default(value: unknown): Column;
  }
  export interface Sql {
    readonly queryChunks?: unknown;
  }
  export function table<C extends Record<string, Column>>(
    name: string,
    columns: C,
    extra?: (t: C) => unknown[],
  ): C;
  export function text(name?: string): Column;
  export function integer(name?: string, options?: { mode: "timestamp" }): Column;
  export function boolean(name?: string): Column;
  export function json(name?: string): Column;
  export function index(name: string): { on(...columns: (Column | undefined)[]): unknown };
  export function sql(strings: TemplateStringsArray, ...values: unknown[]): Sql;
  export function eq(column: Column | undefined, value: unknown): Sql;
  export function desc(column: Column | undefined): Sql;
}

declare module "sdk" {
  import type { Column, Sql } from "sdk/db";

  type Row = Record<string, unknown>;
  type Table = Record<string, Column>;

  interface Insert extends PromiseLike<unknown> {
    onConflictDoNothing(options: { target: Column | undefined }): Insert;
    onConflictDoUpdate(options: { target: Column | undefined; set: Row }): Insert;
  }
  interface Select {
    where(condition: Sql): Select;
    groupBy(column: Column | undefined): Select;
    orderBy(order: Sql): Select;
    limit(count: number): Select;
    get(): Promise<Row | null>;
    all(): Promise<Row[]>;
  }

  export const db: {
    insert(table: Table): { values(values: object): Insert };
    select(projection?: Record<string, Column | Sql | undefined>): {
      from(table: Table): Select;
    };
    $count(table: Table): Promise<number>;
    run(query: string): Promise<unknown>;
    all(query: string): Promise<Row[]>;
  };

  export const api: {
    getMe(): Promise<{ id: number; username?: string }>;
    sendMessage(params: Row): Promise<unknown>;
    editMessageText(params: Row): Promise<unknown>;
    answerCallbackQuery(params: Row): Promise<unknown>;
  };

  export function fetch(
    url: string,
    options?: { method: "POST"; body: string },
  ): Promise<{ status: number; text(): Promise<string> }>;
}
