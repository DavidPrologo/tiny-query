// src/types/index.ts

export type RowValue = string | number | boolean | Date | null;
export type TableRow = Record<string, RowValue>;
export type AggFunc = 'SUM' | 'AVG' | 'COUNT' | 'MIN' | 'MAX';

export interface Token {
  type: string;
  value: string;
  content?: string;
}

export interface Aggregation {
  type: 'AGG';
  func: AggFunc;
  col: string;
  alias?: string;
}

export interface ColumnWithAlias {
  type: 'COL';
  name: string;
  alias?: string;
}

// O segredo está aqui: o select pode ser qualquer um desses três
export type SelectItem = string | Aggregation | ColumnWithAlias;

export interface AST {
  select: SelectItem[];
  from?: string;
  whereTokens: any[]; // ou o tipo de Token que você definiu
  groupBy?: string;
  orderBy?: { col: string, direction: 'ASC' | 'DESC' }[]; // Agora é um array
  limit?: number;
  
}