import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { homePathFor } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/authStore";

export default function NotFound() {
  const user = useAuthStore((s) => s.user);
  return (
    <main className="px-4">
      <EmptyState
        icon="🍽️"
        title="Page not found"
        description="That page isn't on the menu."
        action={
          <Button asChild>
            <Link to={homePathFor(user)}>Go home</Link>
          </Button>
        }
      />
    </main>
  );
}
