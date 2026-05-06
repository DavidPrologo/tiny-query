export class DateHelper {
  public static parse(val: any): Date | null {
    if (val instanceof Date) return val;
    if (!val) return null;
    
    const strVal = String(val).trim();
    
    // Suporte a DD/MM/YYYY
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(strVal)) {
      const [d, m, y] = strVal.split('/');
      return new Date(Number(y), Number(m) - 1, Number(d), 0, 0, 0);
    }
    
    // Suporte a YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(strVal)) {
      const [y, m, d] = strVal.split('-');
      return new Date(Number(y), Number(m) - 1, Number(d), 0, 0, 0);
    }
    
    const d = new Date(strVal);
    return isNaN(d.getTime()) ? null : d;
  }

  public static getTime(val: any): number {
    const d = this.parse(val);
    // Se não for uma data válida, retornamos 0 para não quebrar a comparação numérica
    return d ? d.getTime() : 0;
  }
  public static isDate(val: any): boolean {
  if (val instanceof Date) return true;
  if (typeof val !== 'string') return false;
  
  // Verifica se a string segue o padrão YYYY-MM-DD ou DD/MM/YYYY
  const isISO = /^\d{4}-\d{2}-\d{2}/.test(val);
  const isBR = /^\d{2}\/\d{2}\/\d{4}/.test(val);
  
  return isISO || isBR;
}
}