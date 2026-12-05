'use strict';
// Small CSV reader. It follows the rules of a common CSV reader:
// quotes only at the start of a field, "" inside quotes, a blank line is an empty record.

function parseCsv(text) {
  const records = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let atFieldStart = true;
  let pending = false; // true when the current record has any content or a line end is due
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"' && atFieldStart) {
      inQuotes = true;
      atFieldStart = false;
      pending = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
      atFieldStart = true;
      pending = true;
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      if (pending || field !== '') row.push(field);
      records.push(row);
      row = [];
      field = '';
      atFieldStart = true;
      pending = false;
    } else {
      field += ch;
      atFieldStart = false;
      pending = true;
    }
  }
  if (pending || field !== '') {
    row.push(field);
    records.push(row);
  }
  return records;
}

module.exports = { parseCsv };
