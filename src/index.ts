// src/index.ts
import { Lexer } from './lexer/Lexer';
import { Parser } from './parser/Parser';
import { Interpreter, OutputFormat } from './interpreter/Interpreter';
import { TableRow } from './types';

/**
 * Motor Principal: Retorna sempre Array de Arrays (Padrão Sheets)
 */
export function TinyQuery(query: string, ...intervals: any[][][]): any[][] {
  try {
    const tokens = new Lexer(query).tokenize();
    const ast = new Parser(tokens).parse();

    const tables: Record<string, TableRow[]> = {};
    intervals.forEach((grid, index) => {
      if (!grid || grid.length === 0) return;
      const headers = grid[0];
      const dataRows = grid.slice(1);

      tables[index === 0 ? "p" : `p${index}`] = dataRows.map(row => {
        const obj: TableRow = {};
        headers.forEach((header, i) => obj[header] = row[i] ?? null);
        return obj;
      });
    });

    const interpreter = new Interpreter(ast, tables);
    return interpreter.execute('ARRAY'); // Sempre retorna matriz
  } catch (error: any) {
    return [["Error"], [error.message]];
  }
}

/**
 * Wrapper para desenvolvedores: Facilita a vida no JS/TS
 */
export function TinyQueryJs(query: string, format: 'JSON' | 'OBJECTS', ...intervals: any[][][]): any {
  const matrix = TinyQuery(query, ...intervals);
  
  if (matrix.length === 0 || matrix[0][0] === "Error") return matrix;

  const headers = matrix[0];
  const data = matrix.slice(1);

  const results = data.map(row => {
    const obj: any = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });

  return format === 'JSON' ? JSON.stringify(results) : results;
}