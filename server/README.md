# DairyDay server setup

Set `ADMIN_EMAIL` in the server environment to the email address that should own the first administrator account. Register that address through the normal sign-up flow and verify its email; it will receive the admin role. Public sign-ups are always created as staff accounts.

The admin dashboard provides built-in Admin, Manager, and Staff roles, plus custom role creation, permission editing, and team role assignment. Admin endpoints require a verified account and validate the current role from MongoDB on every request.

The public site reads package pricing from `GET /api/public/plans` and farm summary figures from `GET /api/public/summary`. Default Starter, Professional, and Enterprise packages are inserted on first read. Dashboard subscription selection is available to administrators through `GET /api/farm/subscription` and `POST /api/farm/subscription`. Paid plan selections are stored as `pending_payment`; payment processing is not configured.
