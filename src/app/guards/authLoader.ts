import { redirect } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";

export const authLoader = () => {
  const { isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated) {
    return redirect("/auth/login");
  }
  return null;
};

export const superAdminLoader = () => {
  const { isAuthenticated, user } = useAuthStore.getState();
  if (!isAuthenticated) {
    return redirect("/auth/login");
  }
  if (!user?.isSuperadmin) {
    return redirect("/"); // Redirect to home if not superadmin
  }
  return null;
};

export const guestLoader = () => {
  const { isAuthenticated, user } = useAuthStore.getState();
  if (isAuthenticated) {
    if (user?.isSuperadmin) {
      return redirect("/super-admin/users");
    }
    return redirect("/"); // Or some other non-admin dashboard
  }
  return null;
};
