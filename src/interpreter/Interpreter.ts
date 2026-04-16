// src/interpreter/Interpreter.ts
import { AST, TableRow } from '../types';

export type OutputFormat = 'ARRAY' | 'JSON' | 'OBJECTS';

export class Interpreter {
  private ast: AST;
  private tables: Record<string, TableRow[]>;

  constructor(ast: AST, tables: Record<string, TableRow[]>) {
    this.ast = ast;
    this.tables = tables;
  }

  // Adicionamos o parâmetro 'format' com 'ARRAY' como padrão
  public execute(format: OutputFormat = 'ARRAY'): any {
    const targetAlias = this.ast.from || Object.keys(this.tables)[0];
    let data = this.tables[targetAlias];

    if (!data) throw new Error(`Table '${targetAlias}' not found.`);

    // 1. WHERE
    if (this.ast.whereTokens.length > 0) {
      data = this.applyWhere(data);
    }// 3. TODO: Aplicar Group By & Aggregations
    
    // 4. TODO: Aplicar Order By

    // 2. LIMIT (Aplicamos nos dados brutos antes de formatar para performance)
    if (this.ast.limit !== undefined) {
      data = data.slice(0, this.ast.limit);
    }

    // 3. Formatação de Saída
    return this.formatOutput(data, format);
  }

  private applyWhere(data: TableRow[]): TableRow[] {
    return data; // Por enquanto pass-through
  }

  private formatOutput(data: TableRow[], format: OutputFormat): any {
    // Definimos as colunas que o usuário quer
    const columns = this.ast.select.map(s => typeof s === 'string' ? s : `${s.func}(${s.col})`);

    // Opção 1: Array de Objetos ou String JSON
    if (format === 'OBJECTS' || format === 'JSON') {
      const results = data.map(row => {
        const obj: any = {};
        this.ast.select.forEach(s => {
          if (typeof s === 'string') {
            obj[s] = row[s] !== undefined ? row[s] : null;
          } else {
            obj[`${s.func}(${s.col})`] = "AGG_PENDING";
          }
        });
        return obj;
      });

      return format === 'JSON' ? JSON.stringify(results) : results;
    }

    // Opção 2: Formato padrão (Matriz para Google Sheets)
    const rows = data.map(row => {
      return this.ast.select.map(s => {
        if (typeof s === 'string') return row[s] !== undefined ? row[s] : null;
        return "AGG_PENDING";
      });
    });

    return [columns, ...rows];
  }
}