// src/types/index.ts

export type RowValue = string | number | boolean | Date | null;
export type TableRow = Record<string, RowValue>;

export interface Token {
  type: string;
  value: string;
  content?: string;
}

export interface Aggregation {
  type: 'AGG';
  func: 'SUM' | 'AVG' | 'COUNT';
  col: string;
}

export interface AST {
  select: (string | Aggregation)[];
  from?: string;
  whereTokens: Token[];
  groupBy?: string;
  orderBy?: { col: string; direction: 'ASC' | 'DESC' };
  limit?: number;
}