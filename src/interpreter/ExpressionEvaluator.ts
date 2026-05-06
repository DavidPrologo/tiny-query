import { DateHelper } from '../utils/DateHelper';
export class ExpressionEvaluator {
  public static createPredicate(tokens: any[]): (row: any, dh: any) => boolean {
    const parts: string[] = [];

    // Mapeamento de operadores SQL para JavaScript
    const operatorMap: { [key: string]: string } = {
      '=': '===',
      '<>': '!==',
      '!=': '!==',
      'AND': '&&',
      'OR': '||',
      'NOT': '!'
    };

    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      const valUpper = t.value?.toUpperCase();

      // 1. Lógica de DATA (DATE '...')
      if (valUpper === 'DATE' && tokens[i + 1]?.type === 'STRING') {
        const dateStr = tokens[i + 1].value.replace(/['"]/g, '');
        parts.push(DateHelper.getTime(dateStr).toString());
        i++; 
        continue;
      }

      // 2. Operadores e Lógica (Mapeando SQL -> JS)
      if (t.type === 'OPERATOR' || t.type === 'LOGIC') {
        parts.push(operatorMap[valUpper] || t.value);
        continue;
      }

      // 3. Colunas (IDENTIFIER)
      if (t.type === 'IDENTIFIER') {
        if (valUpper === 'DATE') continue;
        // O dh.getTime garante que se for data compare numericamente, 
        // se não for, ele tenta lidar com o valor bruto.
        parts.push(`dh.getTime(row['${t.value}'])`);
        continue;
      }

      // 4. Strings e Números
      if (t.type === 'STRING') {
        const cleanStr = t.value.replace(/['"]/g, '');
        parts.push(`'${cleanStr}'`);
      } else if (t.type === 'NUMBER' || t.type === 'DATE_LITERAL') {
        const val = t.type === 'DATE_LITERAL' ? DateHelper.getTime(t.value) : t.value;
        parts.push(val.toString());
      }
    }

    const expression = parts.filter(p => p !== '').join(' ');
    console.log("DEBUG - Expressão Final:", expression);

    try {
      return new Function('row', 'dh', `return ${expression};`) as any;
    } catch (e) {
      return () => false;
    }
  }
}