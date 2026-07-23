/**
 * Column types that differ between PostgreSQL (production) and SQLite (local dev).
 * The casts keep TypeORM's decorator typings happy while the runtime value follows DB_TYPE.
 */
const isSqlite = process.env.DB_TYPE === 'sqlite';

export const TIMESTAMP = (isSqlite ? 'datetime' : 'timestamp') as 'timestamp';
export const ENUM = (isSqlite ? 'simple-enum' : 'enum') as 'enum';

/**
 * PostgreSQL returns DECIMAL as a string to preserve precision, SQLite as a number.
 * Without this the API would emit "0.00" on one database and 0 on the other, and
 * clients calling .toFixed() on the result would crash. Always hand out numbers.
 */
export const decimalTransformer = {
  to: (value: number | null): number | null => value,
  from: (value: string | number | null): number | null =>
    value === null || value === undefined ? null : Number(value),
};
