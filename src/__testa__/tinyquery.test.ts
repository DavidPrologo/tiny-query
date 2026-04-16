// src/__tests__/tinyquery.test.ts
import { describe, it, expect } from 'vitest';
import { TinyQuery } from '../index';

describe('TinyQuery Engine - Basic SQL', () => {
  const mockData = [
    ["id", "name", "value"],
    [1, "Alice", 100],
    [2, "Bob", 200],
    [3, "Charlie", 300]
  ];

  it('should select specific columns from a table', () => {
    const query = "SELECT name, id FROM p";
    const result = TinyQuery(query, mockData);

    const expected = [
      ["name", "id"],
      ["Alice", 1],
      ["Bob", 2],
      ["Charlie", 3]
    ];

    expect(result).toEqual(expected);
  });

  it('should handle simple WHERE clauses (Mocked)', () => {
    // Por enquanto seu Interpreter ainda não filtra, 
    // mas este teste servirá para quando implementarmos
    const query = "SELECT name WHERE id = 1";
    const result = TinyQuery(query, mockData);
    
    // Este teste provavelmente vai falhar agora, o que é ótimo!
    // É o famoso TDD (Test Driven Development)
    expect(result.length).toBe(2); // Header + 1 linha
    expect(result[1][0]).toBe("Alice");
  });
});