-- Appointment.date and .time stay text ("YYYY-MM-DD" and a slot label
-- like "9:00 AM", both in the clinic's local time) rather than becoming a timestamp column: every
-- booking rule, the two unique slot indexes and the admin/patient views
-- treat them as clinic-local wall-clock values, and a timestamptz would
-- reintroduce exactly the timezone bugs the string format avoids. What the
-- strings lacked was a guarantee that they are well-formed, so a bug in any
-- code path (route, chatbot tool, admin edit) could store "2026-2-3" or
-- "09:00" and silently break slot clashes, sorting (which goes through the
-- timeSlots list in lib/appointments.ts) and reminders. These
-- checks make the database itself refuse that.
--
-- NOT VALID: enforced for every new or updated row, without scanning the
-- existing ones. A single malformed legacy row would otherwise fail this
-- migration, and with it the production deploy (migrations run on deploy).
-- Run the VALIDATE statements at the bottom by hand once you've confirmed
-- the existing data is clean.

ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_date_format"
  CHECK ("date" ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$') NOT VALID;

ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_time_format"
  CHECK ("time" ~ '^([1-9]|1[0-2]):[0-5]\d (AM|PM)$') NOT VALID;

ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_depositStatus_value"
  CHECK ("depositStatus" IN ('pending', 'paid', 'refunded')) NOT VALID;

-- To validate existing rows later:
--   SELECT id, "date", "time", "depositStatus" FROM "Appointment"
--   WHERE "date" !~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
--      OR "time" !~ '^([1-9]|1[0-2]):[0-5]\d (AM|PM)$'
--      OR "depositStatus" NOT IN ('pending', 'paid', 'refunded');
--   -- if that returns nothing:
--   ALTER TABLE "Appointment" VALIDATE CONSTRAINT "Appointment_date_format";
--   ALTER TABLE "Appointment" VALIDATE CONSTRAINT "Appointment_time_format";
--   ALTER TABLE "Appointment" VALIDATE CONSTRAINT "Appointment_depositStatus_value";
