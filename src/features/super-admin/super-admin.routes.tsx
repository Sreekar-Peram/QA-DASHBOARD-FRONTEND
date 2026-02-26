import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { SuperAdminLayout } from "./layouts/SuperAdminLayout";
import { UsersPage } from "./pages/UsersPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { RolesPage } from "./pages/RolesPage";

export const superAdminRoutes: RouteObject[] = [
  {
    path: "super-admin",
    element: <SuperAdminLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="users" replace />,
      },
      {
        path: "users",
        element: <UsersPage />,
      },
      {
        path: "projects",
        element: <ProjectsPage />,
      },
      {
        path: "roles",
        element: <RolesPage />,
      },
    ],
  },
];
