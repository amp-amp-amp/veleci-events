-- Optional, separate consent to further communication (invitations and updates), with its exact wording.
ALTER TABLE registrations ADD COLUMN marketing_consent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE registrations ADD COLUMN marketing_consent_text TEXT;
