import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAppSelector } from "../../store/hook";
import { selectStatus } from "../../store/auth/authSelectors";

export default function RequireAuth({ children }: { children: ReactNode }) {
  // Redux
  const status = useAppSelector(selectStatus);

  if (status !== "authenticated") {
    return <Navigate to="/login" />;
  }
  return <>{children}</>;
}
