import { Token, AST, Aggregation } from '../types';

export class Parser {
  private tokens: Token[];
  private pos: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  public parse(): AST {
    const ast: AST = {
      select: [],
      whereTokens: []
    };

    while (this.pos < this.tokens.length) {
      const token = this.tokens[this.pos++];
      
      if (token.type === 'KEYWORD') {
        const cmd = token.value.toUpperCase();

        if (cmd === 'SELECT') {
          this.parseSelect(ast);
        } else if (cmd === 'FROM') {
          ast.from = this.tokens[this.pos++].value;
        } else if (cmd === 'WHERE') {
          this.parseWhere(ast);
        } else if (cmd === 'LIMIT') {
          ast.limit = parseInt(this.tokens[this.pos++].value);
        } else if (cmd === 'ORDER') {
          this.parseOrderBy(ast);
        } else if (cmd === 'GROUP') {
          this.parseGroupBy(ast);
        }
      }
    }
    return ast;
  }

  private parseSelect(ast: AST) {
    while (this.pos < this.tokens.length && this.tokens[this.pos].type !== 'KEYWORD') {
      const t = this.tokens[this.pos];
      
      if (t.type === 'IDENTIFIER' || t.value === '*') {
        // Checar se é uma função de agregação: SUM(col)
        if (['SUM', 'AVG', 'COUNT'].includes(t.value.toUpperCase()) && this.tokens[this.pos + 1]?.type === 'LPAREN') {
          const func = t.value.toUpperCase() as any;
          const col = this.tokens[this.pos + 2].value;
          ast.select.push({ type: 'AGG', func, col });
          this.pos += 4; // Pula: FUNC, (, COL, )
        } else {
          ast.select.push(t.value);
          this.pos++;
        }
      } else {
        this.pos++;
      }
    }
  }

  private parseWhere(ast: AST) {
    const stopKeywords = ['ORDER', 'LIMIT', 'UNION', 'GROUP', 'FROM'];
    while (this.pos < this.tokens.length) {
        const t = this.tokens[this.pos];
        
        // Se encontrarmos uma keyword de parada, NÃO avançamos o cursor e saímos do loop
        if (t.type === 'KEYWORD' && stopKeywords.includes(t.value.toUpperCase())) {
        break; 
        }
        ast.whereTokens.push(this.tokens[this.pos++]);
        }
    }

  private parseGroupBy(ast: AST) {
    if (this.tokens[this.pos]?.value.toUpperCase() === 'BY') this.pos++;
    ast.groupBy = this.tokens[this.pos++].value;
  }

  private parseOrderBy(ast: AST) {
    if (this.tokens[this.pos]?.value.toUpperCase() === 'BY') this.pos++;
    const col = this.tokens[this.pos++].value;
    let direction: 'ASC' | 'DESC' = 'ASC';
    if (this.tokens[this.pos] && ['ASC', 'DESC'].includes(this.tokens[this.pos].value.toUpperCase())) {
      direction = this.tokens[this.pos++].value.toUpperCase() as 'ASC' | 'DESC';
    }
    ast.orderBy = { col, direction };
  }
}