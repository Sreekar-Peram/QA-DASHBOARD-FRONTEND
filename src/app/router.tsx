import { createBrowserRouter, redirect } from "react-router-dom";
import { AppLayout } from "@/app/layouts/AppLayout";
import {
  authLoader,
  guestLoader,
  superAdminLoader,
} from "@/app/guards/authLoader";
import { authRoutes } from "@/features/auth/auth.routes";
import { superAdminRoutes } from "@/features/super-admin/super-admin.routes";
import { projectsRoutes } from "@/features/projects/projects.routes";
import { useAuthStore } from "@/store/useAuthStore";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    loader: authLoader,
    children: [
      {
        index: true,
        loader: () => {
          const { user } = useAuthStore.getState();
          if (user?.isSuperadmin) {
            return redirect("/super-admin/users");
          }
          return redirect("/projects");
        },
      },
      ...projectsRoutes,
      {
        loader: superAdminLoader,
        children: [...superAdminRoutes],
      },
    ],
  },
  {
    path: "/auth",
    loader: guestLoader,
    children: [...authRoutes],
  },
  {
    path: "*",
    element: (
      <div className="p-8 text-center text-red-500 font-bold">
        404 - Page Not Found
      </div>
    ),
  },
]);
