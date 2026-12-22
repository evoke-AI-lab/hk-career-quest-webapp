// A list of records, written column by column with every repeated value stored once. The careers repeat a lot (8 pay
// groups, 17 industries, 86 study paths), so this makes the files small and quick to read. Plain JSON comes out.

export type Packed =
  | { v: unknown[] } // the values as they are
  | { t: Packed; i: number[] } // a table of the different values, and which of them each record has
  | { k: string[]; c: (Packed | Like)[] } // objects with the same keys: one column for each key
  | { n: number[] | number; a: Packed }; // lists: their lengths (one number if all are equal), and all items in a row

/** A column that is mostly the same as an earlier one: the number of that one, and the rows that differ. */
type Like = { as: number; but: [row: number, value: unknown][] };

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function pack(values: unknown[]): Packed {
  if (values.length === 0) return { v: [] };

  const table = new Map<string, number>();
  const at = values.map((v) => {
    const key = JSON.stringify(v);
    if (!table.has(key)) table.set(key, table.size);
    return table.get(key)!;
  });
  const isShort = (v: unknown) => typeof v === "number" || typeof v === "boolean" || v === null;
  if (!values.every(isShort) && table.size <= values.length / 2) {
    return { t: pack([...table.keys()].map((key) => JSON.parse(key) as unknown)), i: at };
  }

  if (values.every(isRecord)) {
    const keys = Object.keys(values[0]);
    if (keys.length > 0 && values.every((v) => Object.keys(v).join("\n") === keys.join("\n"))) {
      const columns = keys.map((key) => values.map((v) => v[key]));
      return { k: keys, c: columns.map((column, n) => likeAnEarlierOne(column, columns.slice(0, n)) ?? pack(column)) };
    }
  }

  if (values.every((v) => Array.isArray(v))) {
    const lengths = values.map((v) => v.length);
    const same = lengths[0] > 0 && lengths.every((n) => n === lengths[0]);
    return { n: same ? lengths[0] : lengths, a: pack(values.flat(1)) };
  }

  return { v: values };
}

function likeAnEarlierOne(column: unknown[], earlier: unknown[][]): Like | null {
  if (typeof column[0] !== "string") return null;
  for (const [as, other] of earlier.entries()) {
    const but = column.flatMap((value, row): Like["but"] => (value === other[row] ? [] : [[row, value]]));
    if (but.length < column.length / 2) return { as, but };
  }
  return null;
}

/** The values `pack` was given. Equal values may come back as one shared object: read them, do not change them. */
export function unpack(packed: Packed): unknown[] {
  if ("v" in packed) return packed.v;
  if ("t" in packed) {
    const table = unpack(packed.t);
    return packed.i.map((n) => table[n]);
  }
  if ("k" in packed) {
    const columns: unknown[][] = [];
    for (const column of packed.c) {
      if ("as" in column) {
        const different = new Map(column.but);
        columns.push(columns[column.as].map((value, row) => (different.has(row) ? different.get(row) : value)));
      } else columns.push(unpack(column));
    }
    return columns[0].map((_, row) => Object.fromEntries(packed.k.map((key, n) => [key, columns[n][row]])));
  }
  const items = unpack(packed.a);
  const { n } = packed;
  const lengths = typeof n === "number" ? new Array<number>(items.length / n).fill(n) : n;
  let from = 0;
  return lengths.map((length) => items.slice(from, (from += length)));
}
