import { Pool } from "pg";

// La base applicative vit sur Supabase (chaîne de connexion Postgres).
// `SUPABASE_DB_URL` est prioritaire car l'intégration Neon de Dyad réinjecte
// `DATABASE_URL` avec l'URL de Neon, utilisée ici uniquement pour l'auth.
const connectionString =
  process.env.SUPABASE_DB_URL ?? process.env.DATABASE_URL ?? "";

const isLocal = /^postgres(ql)?:\/\/[^@]*@(localhost|127\.0\.0\.1)/.test(
  connectionString,
);

const pool = new Pool({
  connectionString,
  // Supabase impose TLS ; l'aperçu local (localhost) se connecte en clair.
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
  max: 1,
  idleTimeoutMillis: 10_000,
  allowExitOnIdle: true,
});

export type Row = Record<string, unknown>;

type Sql = {
  (strings: TemplateStringsArray, ...values: unknown[]): Promise<Row[]>;
  query: (text: string, params?: unknown[]) => Promise<Row[]>;
};

function buildQuery(strings: TemplateStringsArray, values: unknown[]) {
  let text = "";
  const params: unknown[] = [];

  strings.forEach((chunk, index) => {
    text += chunk;
    if (index < values.length) {
      params.push(values[index]);
      text += `$${params.length}`;
    }
  });

  return { text, params };
}

const sqlTag = async (
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<Row[]> => {
  const { text, params } = buildQuery(strings, values);
  const result = await pool.query(text, params);
  return result.rows;
};

// Même API que le driver Neon (`sql\`…\`` et `sql.query(text, params)`) pour
// que les routes serveur restent inchangées.
export const sql = Object.assign(sqlTag, {
  query: async (text: string, params: unknown[] = []): Promise<Row[]> => {
    const result = await pool.query(text, params);
    return result.rows;
  },
}) as unknown as Sql;
