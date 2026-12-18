# Supabase

This directory will contain versioned SQL migrations and Supabase configuration.

Before applying migrations:

1. Confirm the target Supabase project.
2. Review each migration and its rollback implications.
3. Enable RLS for all tables exposed to clients.
4. Keep service-role credentials out of the repository and browser.
5. Test authorization with separate user roles.

Do not add production secrets or real personal/emergency location data to this repository.
