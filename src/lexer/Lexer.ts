import { Token } from '../types';

export class Lexer {
  private query: string;
  private cursor: number = 0;

  constructor(query: string) {
    this.query = query;
  }

  public tokenize(): Token[] {
    const tokens: Token[] = [];
    
    // Padrões de Regex para cada tipo de Token
    const patterns = [
      { type: 'KEYWORD', regex: /^(SELECT|FROM|WHERE|LIMIT|ORDER|BY|ASC|DESC|AND|OR|USING|UNION|SUM|AVG|COUNT|GROUP)\b/i },
      { type: 'OPERATOR', regex: /^(>=|<=|!=|<>|>|<|=)/ },
      { type: 'LPAREN', regex: /^\(/ },
      { type: 'RPAREN', regex: /^\)/ },
      { type: 'NUMBER', regex: /^-?\d+(\.\d+)?/ },
      { type: 'STRING', regex: /^'([^']*)'/ },
      { type: 'COMMA', regex: /^,/ },
      { type: 'IDENTIFIER', regex: /^[a-zA-Z0-9_\.]+/ },
      { type: 'SPACE', regex: /^\s+/ }
    ];
    // No loop while do Lexer.ts
    while (this.cursor < this.query.length) {
    let matched = false;
    const substring = this.query.slice(this.cursor);

    for (const p of patterns) {
        const match = substring.match(p.regex);
        if (match) {
        if (p.type !== 'SPACE') {
            tokens.push({
            type: p.type,
            value: match[0],
            content: match[1] || match[0]
            });
        }
        this.cursor += match[0].length;
        matched = true;
        break;
        }
    }

    // Se nada deu match, precisamos lançar um erro para não entrar em loop infinito
    if (!matched) {
        const char = this.query[this.cursor];
        throw new Error(`Lexer Error: Unknown character "${char}" at position ${this.cursor}`);
    }
    }

    return tokens;
  }
}