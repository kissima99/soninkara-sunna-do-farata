import { Navigate } from "react-router-dom";
import { useAuthSession } from "@/lib/auth-client";
import { useMe } from "@/hooks/use-me";
import { FullScreenLoader } from "@/components/FullScreenLoader";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const session = useAuthSession();
  const me = useMe();

  if (session.isPending) {
    return <FullScreenLoader />;
  }

  if (!session.data?.user) {
    return <Navigate to="/onboarding" replace />;
  }

  if (me.isLoading) {
    return <FullScreenLoader label="Préparation de votre espace..." />;
  }

  if (!me.data?.profile?.onboarding_completed) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
