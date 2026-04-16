# tiny-query
A lightweight SQL engine for data arrays and Google Sheets. Supports destructuring, joins, aggregations, and unions. Some query for any table.

# TinyQuery 🚀
> **Some query for any table**

**TinyQuery** is an ultra-lightweight, agnostic SQL engine written in **TypeScript**. It was designed to execute complex queries directly on data arrays, making it the perfect solution for Google Sheets (Apps Script), Node.js automations, or front-end data transformations.

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![TypeScript](https://img.shields.io/badge/language-TypeScript-blue.svg)
![Build: Alpha](https://img.shields.io/badge/build-alpha-red.svg)

---

## ✨ Why TinyQuery?

TinyQuery bridges the gap between manual array manipulation and heavy databases. If you have data in tables but don't want the complexity of a SQL Server or the limitations of native spreadsheet filters, TinyQuery is for you.

* **Zero Dependencies:** Pure, lightweight, and fast code.
* **Native Destructuring:** Map anonymous columns instantly using `USING [ alias(cols) ]`.
* **Familiar Syntax:** Supports `SELECT`, `WHERE`, `GROUP BY`, `ORDER BY`, `LIMIT`, and `UNION`.
* **Agnostic:** Works with Arrays of Arrays, Arrays of Objects, and Spreadsheet Ranges.
* **Type-Safe:** Built with TypeScript to ensure data integrity.

---

## 💻 Usage Example (Google Sheets / JS)

```javascript
// Data from different tabs or sources
const customers = [['id', 'name'], [1, 'Alice'], [2, 'Bob']];
const donations = [[1, 'PIX', 100], [1, 'Card', 50], [2, 'PIX', 200]];

const query = `
  USING [ c(id, name), d(cid, type, amount) ]
  SELECT c.name, SUM(d.amount)
  WHERE d.type = 'PIX'
  GROUP BY c.name
  ORDER BY SUM(d.amount) DESC
`;

const result = TinyQuery(customers, donations, query);
// Output: [ ['name', 'SUM(amount)'], ['Bob', 200], ['Alice', 100] ]