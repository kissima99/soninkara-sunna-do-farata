import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const DIAG_DIR = join(process.cwd(), ".dyad");
const DIAG_PATH = join(DIAG_DIR, "server-diag.log");

/**
 * Journal de diagnostic temporaire : écrit les erreurs serveur dans un fichier
 * pour pouvoir les inspecter (les logs Nitro ne sont pas toujours capturés).
 */
export function logDiag(scope: string, data: unknown) {
  try {
    mkdirSync(DIAG_DIR, { recursive: true });
    let entry: Record<string, unknown>;
    if (data instanceof Error) {
      entry = {
        time: new Date().toISOString(),
        scope,
        name: data.name,
        message: data.message,
        stack: data.stack?.slice(0, 3000),
        cause:
          data.cause instanceof Error
            ? `${data.cause.name}: ${data.cause.message}`
            : data.cause
              ? String(data.cause)
              : undefined,
      };
    } else {
      entry = {
        time: new Date().toISOString(),
        scope,
        ...(typeof data === "object" && data !== null ? data : { value: String(data) }),
      };
    }
    appendFileSync(DIAG_PATH, `${JSON.stringify(entry)}\n`, "utf8");
  } catch {
    // Ne jamais faire échouer une requête à cause du diagnostic.
  }
}
