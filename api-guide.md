# API Guide

Base URL: `/api`

Route families:

- `/auth/*` — authentication and token rotation.
- `/admin/*` — superadmin-only management.
- `/` — authenticated user features (projects, project-scoped templates).

## Conventions

- Authorization: `Authorization: Bearer <accessToken>` on all protected routes. Tokens come from the auth endpoints. Superadmin-only routes additionally require the user flag `isSuperadmin=true`.
- Content type: `application/json` for request and response bodies.
- Common responses:
  - `401` missing/invalid token; `403` forbidden; `404` not found; `400` validation errors; `500` unexpected.
  - Error body shape: `{ "message": string }`.

## Auth Flow

Use these to obtain and rotate tokens. Endpoint paths are relative to `/api/auth`.

### POST /auth/login

- When: user signs in with email/password.
- Body: `{ "email": string, "password": string }` (password min 7 chars).
- Success 200: `{ accessToken, refreshToken, expiresIn, refreshExpiresIn, isSuperadmin, user }` where `user` includes `id, email, firstName, lastName, isSuperadmin, roles`.

### POST /auth/refresh

- When: access token is expired/expiring; you still have a valid refresh token.
- Body: `{ "refreshToken": string }`.
- Success 200: same shape as login, with a new access and refresh token.

### POST /auth/change-password

- When: authenticated user changes their own password.
- Auth: Bearer access token.
- Body: `{ "currentPassword": string, "newPassword": string }` (new min 8 chars).
- Success 200: new token bundle `{ accessToken, refreshToken, ... }`.

### POST /auth/logout

- When: revoke all refresh tokens for the authenticated user (log out everywhere).
- Auth: Bearer access token.
- Body: `{ "refreshToken": string }` (the refresh token being revoked).
- Success 204: empty body.

## Projects (current user)

### GET /projects

- When: fetch projects the authenticated user can access; includes permission flags per project.
- Auth: Bearer access token.
- Success 200: `{ "projects": [{ id, projectId, projectName, projectDescription, isActive, projectPermissions: [{ userId, projectId, isAdmin, canManage, isRead, isCreate, isUpdate, isDelete }] }] }`.

## Admin (superadmin only)

Prefix: `/api/admin`. These require `isSuperadmin` in the token. Use for platform-wide management.

### Users

- POST /admin/users — create a user. Body: `{ email, password, firstName?, lastName? }`. Success 201: created user object.
- GET /admin/users — list users. Success 200: `{ "users": [...] }`.
- GET /admin/users/:userId — fetch one user. Success 200: user object.
- PATCH /admin/users/:userId — update names/active flag. Body: `{ firstName?, lastName?, isActive? }`. Success 200: updated user.
- DELETE /admin/users/:userId — soft-delete user. Success 204: empty.

### Projects

- POST /admin/projects — create a project. Body: `{ name, description?, isActive? }`. Success 201: project object.
- GET /admin/projects — list projects. Success 200: `{ "projects": [...] }`.
- GET /admin/projects/:projectId — fetch project by UUID. Success 200: project object.
- DELETE /admin/projects/:projectId — remove project. Success 204: empty.

### Permissions

- POST /admin/permissions — upsert a user-to-project permission record. Body: `{ userId, projectId, isAdmin?, canManage?, isRead?, isCreate?, isUpdate?, isDelete? }`. Success 201: permission object.
- GET /admin/permissions — list all permission records. Success 200:
  - `{ "permissions": [{ id, permissionId, userId, userEmail, userFirstName, userLastName, projectId, projectName, isAdmin, canManage, isRead, isCreate, isUpdate, isDelete }] }`.

### Form choice helpers

- GET /admin/form-choices/users?query=&limit= — search users for dropdowns. Success 200: `{ "users": [...] }`.
- GET /admin/form-choices/projects?query=&limit= — search projects for dropdowns. Success 200: `{ "projects": [...] }`.

## Project Templates (per-project permissions)

Prefix: `/api/projects/:projectId`. Auth: Bearer access token. The user must hold the relevant permission on the project (`read`, `create`, `update`, `delete`).

### Field Templates

- POST /projects/:projectId/field-templates — create. Body: `{ name, type, description?, required?, isActive?, isGlobal?, systemKey?, constraints?, validationRules?, defaultValue?, options?: [{ label, value, order?, isActive?, meta? }] }`. Success 201: field template object with generated `id`/`fieldTemplateId` and `options`.
- GET /projects/:projectId/field-templates — list. Success 200: `{ "fieldTemplates": [...] }`.
- GET /projects/:projectId/field-templates/:fieldTemplateId — fetch one. Success 200: field template object.
- PATCH /projects/:projectId/field-templates/:fieldTemplateId — partial update; same fields as create, all optional. Success 200: updated template.
- DELETE /projects/:projectId/field-templates/:fieldTemplateId — remove. Success 204: empty.

### Field Options (for a field template)

- POST /projects/:projectId/field-templates/:fieldTemplateId/options — add option. Body: `{ label, value, order?, isActive?, meta? }`. Success 201: field option object.
- PATCH /projects/:projectId/field-templates/:fieldTemplateId/options/:optionId — update option. Body: same fields, all optional. Success 200: updated option.
- DELETE /projects/:projectId/field-templates/:fieldTemplateId/options/:optionId — remove option. Success 204: empty.

### Case Templates

- POST /projects/:projectId/case-templates — create. Body: `{ name, isGlobal?, systemKey?, description?, version?, isActive?, fields: [{ fieldTemplateId, order, fieldTemplateVersion?, required?, labelOverride?, defaultOverride? }] }` (fields array required).
- GET /projects/:projectId/case-templates — list. Success 200: `{ "caseTemplates": [...] }`.
- GET /projects/:projectId/case-templates/:caseTemplateId — fetch one. Success 200: case template with fields.
- PATCH /projects/:projectId/case-templates/:caseTemplateId — partial update of top-level fields. Success 200: updated template.
- PUT /projects/:projectId/case-templates/:caseTemplateId/fields — replace field list. Body: `{ fields: [...] }` using the same field shape as creation. Success 200: updated template.
- DELETE /projects/:projectId/case-templates/:caseTemplateId — remove. Success 204: empty.

## Health Check

- GET /health (no auth). Success 200: `{ status, message, timestamp, environment }`.

## Testing Typical Flows

1. Login to get tokens.
2. Call `/projects` to see accessible projects.
3. Superadmin: create a project, grant permissions with `/admin/permissions` to a user.
4. With project permissions, create field templates, options, then create a case template referencing those fields.
5. Rotate tokens using `/auth/refresh`; revoke with `/auth/logout`.
