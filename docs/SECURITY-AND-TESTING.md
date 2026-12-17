# Security changes and manual test plan

## Implemented protections

- JWT bearer-token middleware loads the current user from MongoDB on every protected request.
- Role middleware restricts Admin, Officer and Citizen endpoints.
- Public registration always creates a Citizen; the submitted role is ignored.
- Citizen identity is taken from the verified JWT, never from a client-supplied citizen ID.
- Citizens can list and attach documents only to their own complaints.
- Officers see and update only complaints assigned to them.
- Admin-only routes manage users, departments, assignments and complaint deletion.
- Uploaded documents are limited to PDF/JPG/PNG and 5 MB. Document download checks complaint access.
- Password reset tokens are random, hashed in the database, expire after one hour and are cleared after use.
- Password changes invalidate tokens issued before the password change timestamp.
- User responses never include password or reset-token fields.

## Postman test sequence

Set `baseUrl` to `http://localhost:5000`.

1. `GET {{baseUrl}}/api/health` should return `status: ok`.
2. `POST {{baseUrl}}/api/auth/register` with `{ "name": "Citizen One", "email": "citizen@example.com", "password": "StrongPass123" }`. Save `token` as `citizenToken`.
3. Repeat registration with `"role": "admin"`. The returned account must still have `role: citizen`.
4. `POST {{baseUrl}}/api/complaints/create` with `Authorization: Bearer {{citizenToken}}` and `{ "title": "Street light not working", "description": "The street light near the park is not working." }`.
5. `GET {{baseUrl}}/api/complaints/citizen/me` with the citizen token should show only that citizen's complaints.
6. `GET {{baseUrl}}/api/admin/users` with the citizen token should return 403.
7. `GET {{baseUrl}}/api/complaints` with no token should return 401.
8. Promote a trusted test user to `admin` and a second test user to `officer` in your local MongoDB database. Log in as each and save their tokens.
9. As admin, `GET {{baseUrl}}/api/admin/users`; use `POST {{baseUrl}}/api/admin/officers` with `{ "name": "Officer One", "email": "officer@example.com", "password": "OfficerPass123" }` to provision an officer; then `PUT {{baseUrl}}/api/admin/assign/{{complaintId}}` with `{ "officerId": "{{officerId}}" }`.
10. As that officer, `GET {{baseUrl}}/api/complaints` should return only assigned complaints. Update its status with `PUT {{baseUrl}}/api/complaints/update/{{complaintId}}` and `{ "status": "In Progress" }`.
11. Try updating a complaint not assigned to that officer; it should return 403.
12. Upload a PDF/JPG/PNG no larger than 5 MB to `POST {{baseUrl}}/api/complaints/{{complaintId}}/upload` using form-data key `document`. Other types and oversized files should return 400.
13. Try downloading another citizen's document. It should return 403.
14. Change password with `POST {{baseUrl}}/api/auth/change-password` and `{ "oldPassword": "...", "newPassword": "AnotherStrongPass123" }`. The old token should no longer authorize protected requests; log in again.

For password-reset testing, configure SMTP or use the reset URL printed in the backend terminal while `NODE_ENV=development`.
