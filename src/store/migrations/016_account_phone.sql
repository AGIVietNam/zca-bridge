-- Phone number of the personal Zalo account, digits only as returned by Zalo.
-- Nullable: OA rows, not-yet-logged-in rows and accounts that hide it stay NULL.
ALTER TABLE zalo_accounts
  ADD COLUMN IF NOT EXISTS phone TEXT;
