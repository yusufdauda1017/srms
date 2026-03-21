-- Add subscription date fields to Institution
ALTER TABLE institutions ADD COLUMN subscription_start_date TIMESTAMP(3);
ALTER TABLE institutions ADD COLUMN subscription_end_date TIMESTAMP(3);
ALTER TABLE institutions ADD COLUMN subscription_status VARCHAR(255) NOT NULL DEFAULT 'active';
