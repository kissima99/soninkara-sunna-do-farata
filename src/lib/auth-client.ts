import { createAuthClient } from "@neondatabase/auth";
import { BetterAuthReactAdapter } from "@neondatabase/auth/react/adapters";

const baseURL =
  typeof window !== "undefined"
    ? `${window.location.origin}/api/auth`
    : "http://localhost/api/auth";

export const authClient = createAuthClient(baseURL, {
  adapter: BetterAuthReactAdapter(),
});

type SessionState = {
  data: {
    user: { id: string; name: string; email: string; emailVerified: boolean };
  } | null;
  isPending: boolean;
  /** Recharge la session côté client après une connexion / vérification. */
  refetch?: () => Promise<unknown>;
};

export const useAuthSession = (): SessionState =>
  (authClient.useSession as unknown as () => SessionState)();
