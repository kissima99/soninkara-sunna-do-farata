import { useNavigate } from "react-router-dom";
import { RequireAuth } from "@/components/RequireAuth";
import { WelcomeScreen } from "@/components/onboarding/WelcomeScreen";
import { useMe } from "@/hooks/use-me";

function WelcomeContent() {
  const navigate = useNavigate();
  const me = useMe();
  const firstName = me.data?.profile?.first_name ?? "cher membre";

  return (
    <WelcomeScreen
      firstName={firstName}
      onContinue={() => navigate("/", { replace: true })}
    />
  );
}

export default function Welcome() {
  return (
    <RequireAuth>
      <WelcomeContent />
    </RequireAuth>
  );
}
