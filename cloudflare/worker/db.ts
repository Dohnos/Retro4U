/** The part of Cloudflare D1 used here. Replace with D1Database from @cloudflare/workers-types if that package is added. */
export interface Statement {
  bind(...values: unknown[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface Database {
  prepare(sql: string): Statement;
  /** Runs all statements in one transaction. Counts as a single query in the limits of D1. */
  batch(statements: Statement[]): Promise<{ results: unknown[] }[]>;
}
