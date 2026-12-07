-- The confirmed KSh 3,500 price on this offer buys four tablets.
-- Checkout and stock already count tablets, so store the individual price.
UPDATE listings AS l
SET price_kes = 875, min_order_qty = 4, updated_at = CURRENT_TIMESTAMP
FROM organizations AS o
WHERE o.id = l.org_id AND o.slug = 'care-bora-pharmacy'
  AND l.id = '6e57e1d1-baa6-4183-89ba-ee236da194af'
  AND l.drug_id = '2403d116-6511-4386-9b91-dfcaaa1cd8f0'
  AND l.price_kes = 3500 AND l.min_order_qty = 1;
