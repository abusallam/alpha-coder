import { PGlite } from '@electric-sql/pglite';

// Initialize a persistent database instance.
// The data will be stored in IndexedDB, making it available across sessions.
const db = new PGlite('indexeddb://bolt-agent-database');

/**
 * The DatabaseToolkit provides tools for the agent to interact with the
 * in-browser PostgreSQL database.
 */
export const DatabaseToolkit = {
  /**
   * Executes a given SQL query against the in-browser database.
   * @param query The SQL query string to execute.
   * @returns The result of the query.
   */
  async runSqlQuery(query: string): Promise<any> {
    try {
      console.log(`Executing SQL query: ${query}`);
      const result = await db.query(query);
      return result;
    } catch (error: any) {
      console.error(`Error executing SQL query: ${error.message}`);
      return { error: error.message };
    }
  },

  /**
   * Retrieves the schema of all tables in the database.
   * This gives the agent context about the database structure.
   * @returns A string describing the database schema.
   */
  async getSchema(): Promise<string> {
    try {
      const tables = await db.query<{ tablename: string }>(`
        SELECT tablename
        FROM pg_catalog.pg_tables
        WHERE schemaname != 'pg_catalog' AND schemaname != 'information_schema';
      `);

      if (tables.rows.length === 0) {
        return 'The database is currently empty.';
      }

      let schema = 'Database Schema:\n\n';
      for (const table of tables.rows) {
        const tableName = table.tablename;
        const columns = await db.query<{ column_name: string, data_type: string }>(`
          SELECT column_name, data_type
          FROM information_schema.columns
          WHERE table_name = '${tableName}';
        `);
        schema += `Table: ${tableName}\n`;
        columns.rows.forEach((col) => {
          schema += `  - ${col.column_name}: ${col.data_type}\n`;
        });
        schema += '\n';
      }
      return schema;

    } catch (error: any) {
      console.error(`Error retrieving schema: ${error.message}`);
      return `Error retrieving schema: ${error.message}`;
    }
  },
};
