# DairyDay server setup

Set `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` in `server/.env` for the separate superadmin sign-in at `/superadmin/login`. On server startup, the first account is created as verified with the admin role. The bootstrap does not change the password of an account that already exists. Use a password with at least 12 characters and replace the local default before deploying. Public sign-ups are always created as staff accounts.

The admin dashboard provides built-in Admin, Manager, and Staff roles, plus custom role creation, permission editing, and team role assignment. Admin endpoints require a verified account and validate the current role from MongoDB on every request.

The public site reads package pricing from `GET /api/public/plans` and farm summary figures from `GET /api/public/summary`. Default Starter, Professional, and Enterprise packages are inserted on first read. Dashboard subscription selection is available to administrators through `GET /api/farm/subscription` and `POST /api/farm/subscription`. Paid plan selections are stored as `pending_payment`; payment processing is not configured.
