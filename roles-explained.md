# Roles and Permissions

## Big Picture

- Two layers of authority exist: a global superadmin flag on the user record, and project-scoped permission rows. There are no legacy shared "roles" anymore; combinations of flags are applied per project.
- Role presets are reusable templates for those flag combinations; assigning access still writes a permission row for a specific user+project pair.
- All admin APIs are superadmin-only. Project APIs rely on per-project permission checks and allow superadmins to bypass those checks.

## Data Model

- Users: `isSuperadmin` (global bypass) lives on the user row in [src/models/user.model.ts](src/models/user.model.ts). Superadmins do not need project rows and can call every endpoint.
- Permissions: one row per `(userId, projectId)` in [src/models/permission.model.ts](src/models/permission.model.ts). Flags:
  - `isAdmin`: full project access; short-circuits other checks.
  - `canManage`: can perform manage-level work and also acts as a fallback for read/create/update/delete checks.
  - `isRead`, `isCreate`, `isUpdate`, `isDelete`: granular gates for each operation.
  - `isRouteGuardEnabled`: currently unused; reserved for future route-level toggles.
- Role presets: stored flag bundles in [src/models/role-preset.model.ts](src/models/role-preset.model.ts); created/maintained through superadmin endpoints and used as defaults when writing permission rows.

## Enforcement Flow

- Authentication: `authenticate(requiredRole?)` in [src/middleware/auth.middleware.ts](src/middleware/auth.middleware.ts) parses JWTs and blocks unless the token is valid. When `requiredRole` is set (the admin routes pass `"superadmin"`), only tokens with `isSuperadmin=true` proceed.
- Admin surface: routes under `/api/admin` in [src/routes/admin.route.ts](src/routes/admin.route.ts) all use `authenticate('superadmin')`, so only superadmins can create users, projects, role presets, or permission rows.
- Project surface: template endpoints call `assertPermission` in [src/services/authorization.service.ts](src/services/authorization.service.ts). Flow: superadmin bypass → require `projectId` → load permission row → evaluate the relevant flag (`isAdmin`, then per-verb flag or `canManage`). Missing rows or false flags result in `403`.
- Project listing: `listUserProjectsHandler` in [src/controllers/user-project.controller.ts](src/controllers/user-project.controller.ts) returns projects the caller can reach. Superadmins see all projects with all permission rows; non-superadmins only see projects where they have a permission row, and only their own flags are returned.

## Working With Permissions (superadmin-only)

1. Create role presets (optional): `POST /api/admin/role-presets` with any subset of flags; list via `GET /api/admin/role-presets`; delete via `DELETE /api/admin/role-presets/:rolePresetId`. Service logic lives in [src/services/role-preset.service.ts](src/services/role-preset.service.ts).
2. Grant a user access to a project: `POST /api/admin/permissions` (validated in [src/validators/admin.validator.ts](src/validators/admin.validator.ts)). You must provide `userId` (UUID from user row) and `projectId` (UUID from project row) plus either:
   - `rolePresetId` to copy its flags, or
   - one or more explicit flags (`isAdmin`, `canManage`, `isRead`, `isCreate`, `isUpdate`, `isDelete`).
     The write happens in [src/services/admin.service.ts](src/services/admin.service.ts) and stores a permission row for that user+project.
3. Inspect what is in place: `GET /api/admin/permissions` shows all permission rows; `GET /api/projects` (non-admin route) shows the caller the projects they can reach.

## Interpreting the Flags

- Superadmin: global bypass for everything (no project row required).
- isAdmin: full project control; always passes `assertPermission` regardless of verb.
- canManage: intended for manage-level actions; also passes read/create/update/delete checks in the current matrix.
- Verb flags: gate the corresponding CRUD call when neither `isAdmin` nor `canManage` is true.
- Manage verb: supported by `assertPermission` but not currently used by controllers; reserve it for future administrative project actions.

## Behavioral Notes

- Legacy shared roles were removed; assignment is always per user+project. Any code paths still named "role" refer to role presets (flag bundles), not to an entity that grants access by itself. This is reflected in [src/services/admin.service.ts](src/services/admin.service.ts) where the old role functions now return `410`.
- If you remove a user's last permission row for a project, they lose access immediately. Token refresh is not required because permissions are fetched on each request.
- When debugging access issues, confirm a permission row exists for the `(userId, projectId)` pair and that the expected flags are set; superadmin bypass is logged explicitly in [src/services/authorization.service.ts](src/services/authorization.service.ts).

## Permission Matrix (assertPermission)

| permissionKey | Grants pass if...                                                             |
| ------------- | ----------------------------------------------------------------------------- |
| read          | superadmin bypass, or `isAdmin`, or `canManage`, or `isRead`                  |
| create        | superadmin bypass, or `isAdmin`, or `canManage`, or `isCreate`                |
| update        | superadmin bypass, or `isAdmin`, or `canManage`, or `isUpdate`                |
| delete        | superadmin bypass, or `isAdmin`, or `canManage`, or `isDelete`                |
| manage        | superadmin bypass, or `isAdmin`, or `canManage` (not used by controllers yet) |

## API Examples (superadmin-only unless noted)

- Create role preset (bundle flags):

```http
POST /api/admin/role-presets
Authorization: Bearer <superadmin token>
Content-Type: application/json

{
  "name": "Manager",
  "description": "Full CRUD",
  "canManage": true,
  "isRead": true,
  "isCreate": true,
  "isUpdate": true,
  "isDelete": true
}
```

- Grant project access using a preset:

```http
POST /api/admin/permissions
Authorization: Bearer <superadmin token>
Content-Type: application/json

{
  "userId": "<user uuid>",
  "projectId": "<project uuid>",
  "rolePresetId": "<preset uuid>"
}
```

Sample response:

```json
{
  "id": "uuid",
  "permissionId": "perm-uuid",
  "userId": "<user uuid>",
  "projectId": "<project uuid>",
  "isAdmin": false,
  "canManage": true,
  "isRead": true,
  "isCreate": true,
  "isUpdate": true,
  "isDelete": true
}
```

- Grant project access with explicit flags (no preset):

```http
POST /api/admin/permissions
Authorization: Bearer <superadmin token>
Content-Type: application/json

{
  "userId": "<user uuid>",
  "projectId": "<project uuid>",
  "isRead": true,
  "isCreate": true
}
```

Sample response:

```json
{
  "id": "uuid",
  "permissionId": "perm-uuid",
  "userId": "<user uuid>",
  "projectId": "<project uuid>",
  "isAdmin": false,
  "canManage": false,
  "isRead": true,
  "isCreate": true,
  "isUpdate": false,
  "isDelete": false
}
```

- List all permissions (audit):

```http
GET /api/admin/permissions
Authorization: Bearer <superadmin token>
```

Sample response (truncated):

```json
{
  "permissions": [
    {
      "id": "uuid",
      "permissionId": "perm-uuid",
      "userId": "<user uuid>",
      "projectId": "<project uuid>",
      "projectName": "test1",
      "isAdmin": false,
      "canManage": true,
      "isRead": true,
      "isCreate": true,
      "isUpdate": true,
      "isDelete": true
    }
  ]
}
```

- List role presets:

```http
GET /api/admin/role-presets
Authorization: Bearer <superadmin token>
```

Sample response:

```json
{
  "rolePresets": [
    {
      "id": "uuid",
      "name": "Manager",
      "description": "Full CRUD",
      "isAdmin": false,
      "canManage": true,
      "isRead": true,
      "isCreate": true,
      "isUpdate": true,
      "isDelete": true
    }
  ]
}
```

- What a normal user sees (not superadmin):

```http
GET /api/projects
Authorization: Bearer <user token>
```

Returns only projects where that user has a permission row; payload includes their flags for each project. Superadmins see all projects with all permission rows.

Sample response:

```json
{
  "projects": [
    {
      "id": "uuid",
      "projectId": "<project uuid>",
      "projectName": "test1",
      "projectDescription": null,
      "isActive": true,
      "projectPermissions": [
        {
          "userId": "<user uuid>",
          "projectId": "<project uuid>",
          "isAdmin": false,
          "canManage": false,
          "isRead": true,
          "isCreate": true,
          "isUpdate": false,
          "isDelete": false
        }
      ]
    }
  ]
}
```
