import { AST, SelectItem, AggFunc, Token } from '../types';

export class Parser {
  private tokens: Token[];
  private pos: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  public parse(): AST {
    const ast: AST = {
      select: [],
      whereTokens: [],
      groupBy: undefined,
      orderBy: undefined,
      limit: undefined,
      from: undefined
    };

    while (this.pos < this.tokens.length) {
      const token = this.tokens[this.pos];

      if (token.type === 'KEYWORD') {
        switch (token.value.toUpperCase()) {
          case 'SELECT':
            this.pos++;
            this.parseSelect(ast);
            break;
          case 'FROM':
            this.pos++;
            ast.from = this.tokens[this.pos++].value;
            break;
          case 'WHERE':
            this.pos++;
            this.parseWhere(ast);
            break;
          case 'GROUP':
            this.pos += 2; // Pula GROUP BY
            ast.groupBy = this.tokens[this.pos++].value;
            break;
          case 'ORDER':
            this.pos += 2; // Pula ORDER BY
            this.parseOrderBy(ast);
            break;
          case 'LIMIT':
            this.pos++;
            ast.limit = parseInt(this.tokens[this.pos++].value);
            break;
          default:
            this.pos++;
        }
      } else {
        this.pos++;
      }
    }

    return ast;
  }

  private parseSelect(ast: AST) {
    while (this.pos < this.tokens.length) {
      let currentSelect: SelectItem | null = null;
      const token = this.tokens[this.pos];

      // Para se encontrar outra cláusula SQL
      if (token.type === 'KEYWORD' && ['FROM', 'WHERE', 'GROUP', 'ORDER', 'LIMIT'].includes(token.value.toUpperCase())) break;

      // Caso Agregação: SUM(coluna)
      if (['SUM', 'AVG', 'COUNT', 'MIN', 'MAX'].includes(token.value.toUpperCase())) {
        const func = token.value.toUpperCase() as AggFunc;
        this.pos += 2; // Pula FUNC e (
        const col = this.tokens[this.pos++].value;
        this.pos++; // Pula )
        currentSelect = { type: 'AGG', func, col };
      } 
      // Caso Coluna Normal
      else if (token.type === 'IDENTIFIER') {
        currentSelect = token.value; // Pode ser apenas string inicialmente
        this.pos++;
      }

      // Verificação de Alias (AS)
      if (this.tokens[this.pos]?.value.toUpperCase() === 'AS') {
        this.pos++; // pula AS
        const aliasName = this.tokens[this.pos++].value;
        
        if (typeof currentSelect === 'string') {
          currentSelect = { type: 'COL', name: currentSelect, alias: aliasName };
        } else if (currentSelect && typeof currentSelect === 'object') {
          currentSelect.alias = aliasName;
        }
      }

      if (currentSelect) ast.select.push(currentSelect);
      if (this.tokens[this.pos]?.value === ',') this.pos++;
    }
  }

  private parseWhere(ast: AST) {
    while (this.pos < this.tokens.length) {
      const token = this.tokens[this.pos];

      // Para se encontrar outra cláusula
      if (token.type === 'KEYWORD' && ['GROUP', 'ORDER', 'LIMIT'].includes(token.value.toUpperCase())) break;

      // 1. LÓGICA DE DATA: DATE '2026-01-01'
      if (token.type === 'KEYWORD' && token.value.toUpperCase() === 'DATE') {
        this.pos++; // Pula DATE
        const nextToken = this.tokens[this.pos];
        if (nextToken && nextToken.type === 'STRING') {
          ast.whereTokens.push({ type: 'DATE_LITERAL', value: nextToken.value });
          this.pos++;
          continue;
        }
      }

      // 2. IDENTIFICADORES, OPERADORES, NÚMEROS E STRINGS
      if (['IDENTIFIER', 'OPERATOR', 'LOGIC', 'NUMBER', 'STRING'].includes(token.type)) {
        ast.whereTokens.push(token);
        this.pos++;
      } else {
        this.pos++;
      }
    }
  }
private parseOrderBy(ast: AST) {
  ast.orderBy = []; // Inicializa o array

  while (this.pos < this.tokens.length) {
    const token = this.tokens[this.pos];
    
    // Para se encontrar outra cláusula (LIMIT, etc)
    if (token.type === 'KEYWORD' && ['LIMIT'].includes(token.value.toUpperCase())) break;

    let colName = this.tokens[this.pos++].value;
    let direction: 'ASC' | 'DESC' = 'ASC';

    // Verifica se o próximo token é ASC ou DESC
    if (this.tokens[this.pos]?.type === 'KEYWORD') {
      const val = this.tokens[this.pos].value.toUpperCase();
      if (val === 'ASC' || val === 'DESC') {
        direction = val as 'ASC' | 'DESC';
        this.pos++;
      }
    }

    ast.orderBy.push({ col: colName, direction });

    // Se houver uma vírgula, continua lendo a próxima coluna
    if (this.tokens[this.pos]?.value === ',') {
      this.pos++;
    } else {
      break;
    }
  }
}
}