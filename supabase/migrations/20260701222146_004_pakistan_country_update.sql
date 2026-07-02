-- Update default country from India to Pakistan
ALTER TABLE addresses ALTER COLUMN country SET DEFAULT 'Pakistan';

-- Update any existing addresses that have India as country to Pakistan
UPDATE addresses SET country = 'Pakistan' WHERE country = 'India';
