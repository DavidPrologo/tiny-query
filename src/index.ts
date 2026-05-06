import { Lexer } from './lexer/Lexer';
import { Parser } from './parser/Parser';
import { Interpreter } from './interpreter/Interpreter';

/**
 * TinyQuery - O motor de busca para Arrays e Google Sheets
 * @param query String SQL-like (ex: SELECT * WHERE valor > 100)
 * @param data Array de arrays (matriz do Sheets)
 * @returns Matriz processada com headers
 */
export function TinyQuery(query: string, data: any[][]): any[][] {
  try {
    // 1. Análise Léxica: Transforma a string em tokens
    const lexer = new Lexer(query);
    const tokens = lexer.tokenize();

    // 2. Análise Sintática: Transforma tokens em uma Árvore de Sintaxe Abstrata (AST)
    const parser = new Parser(tokens);
    const ast = parser.parse();

    // Debug opcional para acompanhar a lógica no terminal
    // console.log("DEBUG AST:", JSON.stringify(ast, null, 2));

    // 3. Execução: Processa os dados com base na AST
    const interpreter = new Interpreter(ast);
    const result = interpreter.execute(data);

    return result;
  } catch (error: any) {
    console.error("TinyQuery Execution Error:");
    // Retorna uma matriz com o erro para que o console.table no index.ts mostre o problema
    return [
      ["Error"],
      [error.message || "Unknown error occurred"]
    ];
  }
}

// Caso você esteja usando em um ambiente sem módulos (Node direto):
export default TinyQuery;


const mockDados = [
  ["id", "cliente", "vencimento", "valor"],
  [1, "Oficina do João", "2026-04-10", 1500.00],
  [2, "Padaria Silva", "2026-04-15", 800.50],
  [3, "Mercado Central", "2026-04-15", 230.00],
  [3, "Mercado Central", "2026-04-08", 2350.00],
  [3, "Mercado Central", "2026-04-10", 6300.00],
  [3, "Mercado Central", "2026-04-05", 4300.00],
];

const sql = "SELECT cliente, valor, vencimento "+
            "WHERE vencimento > DATE '2026-04-01' "+
            "ORDER BY vencimento ASC, valor ASC ";

const output = TinyQuery(sql, mockDados);
console.table(output);
console.log("Output:", output);