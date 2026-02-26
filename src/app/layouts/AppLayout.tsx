import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/shared/ui/Button";
import { http } from "@/shared/api/http";

export const AppLayout = () => {
  const { logout, user, refreshToken } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await http.post("/auth/logout", { refreshToken });
      }
    } catch (error) {
      console.error("Logout API failed", error);
    } finally {
      logout();
      navigate("/auth/login");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-200 h-16 flex items-center">
          <h1 className="text-xl font-bold text-gray-800">QA Dashboard</h1>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {user?.isSuperadmin && (
            <>
              <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Platform Admin
              </p>
              <NavLink
                to="/super-admin/users"
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-md text-sm font-medium ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 hover:bg-gray-50"
                  }`
                }
              >
                Users
              </NavLink>
              <NavLink
                to="/super-admin/projects"
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-md text-sm font-medium ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 hover:bg-gray-50"
                  }`
                }
              >
                Projects
              </NavLink>
              <NavLink
                to="/super-admin/roles"
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-md text-sm font-medium ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 hover:bg-gray-50"
                  }`
                }
              >
                Permissions
              </NavLink>
            </>
          )}

          <div className="mt-6">
            <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              My Projects
            </p>
            <NavLink
              to="/projects"
              className={({ isActive }) =>
                `block px-4 py-2 rounded-md text-sm font-medium ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700 hover:bg-gray-50"
                }`
              }
            >
              View All Projects
            </NavLink>
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-end px-8 shrink-0">
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500">
                {user?.isSuperadmin ? "Superadmin" : user?.roles?.[0] || "User"}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold border border-blue-200 shadow-sm">
              {user?.firstName?.[0] || "U"}
              {user?.lastName?.[0] || ""}
            </div>
            <div className="h-8 w-[1px] bg-gray-200 mx-2"></div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </header>

        <main className="flex-1 p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
