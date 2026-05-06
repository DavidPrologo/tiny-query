import { AST, TableRow } from '../types';
import { DateHelper } from '../utils/DateHelper';
import { ExpressionEvaluator } from './ExpressionEvaluator';

export class Interpreter {
  private ast: AST;

  constructor(ast: AST) {
    this.ast = ast;
  }

  public execute(data: any[][]): any[][] {
    // 1. Extrair headers e converter dados para objetos (chave: valor)
    const headers = data[0];
    const rows = data.slice(1).map(row => {
      const obj: any = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });

    // 2. Filtragem (WHERE)
    let filteredData = this.applyWhere(rows);

    // 3. Agrupamento e Agregação (GROUP BY / SUM, etc)
    let processedData: any[];
    if (this.ast.groupBy || this.hasAggregation()) {
      processedData = this.applyAggregation(filteredData);
    } else {
      processedData = filteredData;
    }

    // 4. Ordenação (ORDER BY Multi-coluna)
    processedData = this.applyOrderBy(processedData);

    // 5. Limite (LIMIT)
    if (this.ast.limit !== undefined) {
      processedData = processedData.slice(0, this.ast.limit);
    }

    // 6. Projeção (SELECT) e retorno para formato de array de arrays
    return this.applyProjection(processedData);
  }

  private applyWhere(data: any[]): any[] {
    if (!this.ast.whereTokens || this.ast.whereTokens.length === 0) return data;

    const predicateFn = ExpressionEvaluator.createPredicate(this.ast.whereTokens);

    return data.filter(row => {
      try {
        // Passamos o DateHelper para que o predicado possa usá-lo internamente
        return predicateFn(row, DateHelper);
      } catch (err) {
        console.error("Erro ao avaliar linha:", err);
        return false;
      }
    });
  }

  private applyOrderBy(data: any[]): any[] {
    if (!this.ast.orderBy || this.ast.orderBy.length === 0) return data;

    return [...data].sort((a, b) => {
      for (const order of this.ast.orderBy!) {
        let valA = a[order.col];
        let valB = b[order.col];

        // Normalização para comparação (Datas vs Strings vs Números)
        if (DateHelper.isDate(valA)) valA = DateHelper.getTime(valA);
        if (DateHelper.isDate(valB)) valB = DateHelper.getTime(valB);

        if (valA === valB) continue; // Empate, tenta a próxima coluna do ORDER BY

        const modifier = order.direction === 'ASC' ? 1 : -1;
        return valA > valB ? modifier : -modifier;
      }
      return 0;
    });
  }

  private hasAggregation(): boolean {
    return this.ast.select.some(item => typeof item === 'object' && item.type === 'AGG');
  }

  private applyAggregation(data: any[]): any[] {
    const groups: { [key: string]: any } = {};
    const groupKey = this.ast.groupBy || '___SINGLE_GROUP___';

    data.forEach(row => {
      const key = row[groupKey] || 'all';
      if (!groups[key]) {
        groups[key] = { ...row };
        // Inicializa acumuladores para funções de agregação
        this.ast.select.forEach(item => {
          if (typeof item === 'object' && item.type === 'AGG') {
            const alias = item.alias || `${item.func}(${item.col})`;
            groups[key][alias] = item.func === 'COUNT' ? 0 : 0;
          }
        });
      }

      this.ast.select.forEach(item => {
        if (typeof item === 'object' && item.type === 'AGG') {
          const alias = item.alias || `${item.func}(${item.col})`;
          const val = Number(row[item.col]) || 0;
          
          if (item.func === 'SUM') groups[key][alias] += val;
          if (item.func === 'COUNT') groups[key][alias] += 1;
          if (item.func === 'MAX') groups[key][alias] = Math.max(groups[key][alias], val);
          if (item.func === 'MIN') groups[key][alias] = Math.min(groups[key][alias], val);
        }
      });
    });

    return Object.values(groups);
  }

  private applyProjection(data: any[]): any[][] {
    if (data.length === 0) {
      // Retorna apenas os nomes das colunas selecionadas se não houver dados
      return [this.getSelectedColumnNames()];
    }

    const projectedHeaders = this.getSelectedColumnNames();
    const result = data.map(row => {
      return this.ast.select.map(item => {
        if (typeof item === 'string') return row[item];
        if (item.type === 'COL') return row[item.name];
        if (item.type === 'AGG') return row[item.alias || `${item.func}(${item.col})`];
        return null;
      });
    });

    return [projectedHeaders, ...result];
  }

  private getSelectedColumnNames(): string[] {
    return this.ast.select.map(item => {
      if (typeof item === 'string') return item;
      if (item.type === 'COL') return item.alias || item.name;
      if (item.type === 'AGG') return item.alias || `${item.func}(${item.col})`;
      return '';
    });
  }
}