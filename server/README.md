# DairyDay server setup

Set `ADMIN_EMAIL` in the server environment to the email address that should own the first administrator account. Register that address through the normal sign-up flow and verify its email; it will receive the admin role. Public sign-ups are always created as staff accounts.

The admin dashboard provides built-in Admin, Manager, and Staff roles, plus custom role creation, permission editing, and team role assignment. Admin endpoints require a verified account and validate the current role from MongoDB on every request.
