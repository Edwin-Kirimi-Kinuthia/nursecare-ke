-- Reviewed against Kenyan retail offers on 2026-12-07. See prisma/pricing/2026-12-07-house-pharmacy-review.csv.
-- Preserve other pharmacies and any independently edited product, price or minimum.
BEGIN;

WITH reviewed(listing_id, drug_id, form, strength, old_price, old_minimum, new_price, new_minimum) AS (VALUES
  ('f2d7cf2f-7365-4e9a-b795-052fc645b8cb'::uuid, '201ada3b-048b-4cf0-900a-35e84328c8f5'::uuid, 'Tablet', '2.5/60 mg', 200, 2, 121, 10),
  ('339f6d99-cce1-4e11-8096-46cffc6bbd72'::uuid, '0b9ad5cb-cf4a-44f2-8e1d-8a434c5f1856'::uuid, 'effervescent tablet', NULL, 100, 2, 85, 10),
  ('701fb5c9-e0cc-4ac2-9157-ae99d6550efe'::uuid, '4237ccd8-ccf6-4f34-92ad-c3f34d300b91'::uuid, 'tablet', '120mg', 100, 2, 100, 10),
  ('815dca2d-0627-4880-8339-5bce09d014b2'::uuid, '9a20a9cd-a4ad-41df-ab00-0d3c9df219da'::uuid, 'syrup', '200ml', 400, 1, 390, 1),
  ('2db18b3c-6c14-49a0-98d7-5e8642958ebb'::uuid, 'ac6b9667-a038-444c-a60d-9f9a9bca22b9'::uuid, 'syrup', '100ml', 1000, 1, 900, 1),
  ('ffd837b3-18f6-4ec1-beef-a923d587d379'::uuid, '34d247b2-cd05-4a20-81f5-1ebbf43b3cb9'::uuid, 'solution', '125ml', 700, 1, 610, 1),
  ('0ccbaca7-632e-4ba7-a744-62cdcd11a7bc'::uuid, '1c9106db-a235-4126-8af6-9e950f3455a7'::uuid, 'tablet', '400mg', 10, 10, 8, 10),
  ('42f4ca7b-8c46-4a9b-9183-0a8417fb232f'::uuid, 'ced3124a-374e-4202-8b59-a1ce81d32d19'::uuid, 'tablet', '30''S', 30, 4, 30, 10),
  ('9e1ff8e1-cfe1-4e9a-9639-e0a3a0be41cc'::uuid, 'cb718dbc-093f-4239-b52e-18534c17fe74'::uuid, 'tablet', '4mg', 10, 10, 4, 10),
  ('a6767fce-ae58-4ad9-9efe-a75bfc706649'::uuid, 'b9225a70-fd30-4b2c-a2e4-dbbbf609b53a'::uuid, 'tablet', '10mg 10''S', 100, 2, 72, 10),
  ('c4332585-7f18-42d1-abbf-f22dc0b6ac75'::uuid, 'dc0b5449-0a61-4398-84f8-9083ed40bb77'::uuid, 'capsule', '12''S', 20, 1, 14, 10),
  ('fff512c3-a0b5-46ee-a4e2-26015577b96f'::uuid, 'fe26ee41-2bce-4d33-83da-ce81169384c0'::uuid, 'cream', '35g', 500, 1, 450, 1),
  ('6dc9b46a-c2ca-4aca-8053-b8c5e65941cf'::uuid, '1809b1d1-fa04-40a6-afc1-b328b2a1ffb7'::uuid, 'gel', '50g', 1000, 1, 945, 1),
  ('6d1cb8dc-ff2a-40cf-a153-150c8141eec8'::uuid, 'eac8763c-0fad-450b-8d66-bbfbb62757f9'::uuid, 'lozenge', '0.25mg 20''S', 25, 1, 25, 10),
  ('bb601c63-751d-4bd1-88a1-1dc9b9b418ec'::uuid, '246aadd4-e7fb-4349-92e6-91f6ec838133'::uuid, 'soluble tablet', '500mg 16''S', 95, 2, 95, 10),
  ('09c28f1a-d302-45f9-af34-fb00a6d7e451'::uuid, '42ef21a4-0424-4c8f-8d13-02212742837f'::uuid, 'tablet', '5mg 30''S', 25, 4, 25, 10),
  ('6579cfaf-f2ab-4654-9688-a83bb82b73c9'::uuid, '5bb050be-7259-4a04-8755-f27e2226a506'::uuid, 'tablet', '20mg', 50, 2, 50, 10),
  ('d291ab10-7113-49dd-ae8a-cef59a46b792'::uuid, '7cd1471c-815e-4276-a80c-532717bbc757'::uuid, 'tablet', '200mg 100''S', 10, 10, 2, 10),
  ('88d2588c-b32d-455a-9189-42c9e52baa4b'::uuid, 'b0eabe34-8d78-4ddc-9572-5c2e2da7beef'::uuid, 'tablet', '12''S', 15, 4, 15, 10),
  ('770a8072-dbd9-434a-b8db-e71a0ed6e63f'::uuid, '17098a68-1c6a-481f-91d7-762f0fb75209'::uuid, 'tablet', '5mg 28''S', 10, 10, 9, 10),
  ('82de2dee-f653-453c-bc1a-ff650130865e'::uuid, '976d4d69-102f-42fd-9129-a7681393ab75'::uuid, 'suspension', '200ml', 1000, 1, 952, 1),
  ('09794268-0df9-4cd9-b358-a7149f6acfdf'::uuid, 'd33a8a83-6800-435a-9c36-18bfa1aa26b8'::uuid, 'capsule', '2mg 6''S', 60, 1, 142, 10),
  ('43377706-7adb-495b-8289-ad6d83745091'::uuid, '1e0ee36a-cbdc-45cc-8ac4-54035940fb59'::uuid, 'lozenge', NULL, 20, 1, 20, 10),
  ('2522bc3a-59d6-415c-b635-014829397cb7'::uuid, 'f63283d9-d6b9-487b-ac5d-abc8dccd0b69'::uuid, 'capsule', '2mg 6''S', 10, 1, 9, 10),
  ('0123c7ae-6132-4480-8a50-2969d8feed68'::uuid, '726fd415-6db6-4399-8844-937a458f6e4e'::uuid, 'tablet', '10mg 100''S', 100, 2, 6, 10),
  ('c180b030-e2f1-41a9-84f0-4d4c3b512db2'::uuid, 'f0969d08-9ec9-47ad-a2e7-167310935bef'::uuid, 'suspension', '250ml', 1300, 1, 838, 1),
  ('c15812b5-31e0-43cd-b3df-d7c362c1be73'::uuid, '1338467f-9634-40a9-9535-c7d875fc5c6f'::uuid, 'tablet', '500mg 100''S', 10, 10, 8, 10),
  ('da264a76-455e-484c-ad88-345575fd025f'::uuid, '9b98149f-021b-470d-9235-c290aac13616'::uuid, 'tablet', '100mg 6''S', 100, 2, 100, 10),
  ('681de6c4-dfa7-4538-b8ac-069fef0fd37b'::uuid, 'bca49d07-a1cd-48bf-bf8c-fa58141d0c89'::uuid, 'tablet', '500mg', 30, 4, 30, 10),
  ('74db22ae-b3b4-476a-9161-ed17abe647f9'::uuid, '2de12965-8750-4c9f-ab50-e836da250ece'::uuid, 'Tablets', '10mg 28''S', 30, 4, 30, 10),
  ('34683b30-cb1d-4cbe-a031-b918b62c7573'::uuid, '248a6516-6095-4aae-8b81-1a5739e5fcf6'::uuid, 'capsule', '20mg', 10, 1, 10, 10),
  ('9deaf48c-7e70-454b-b57b-a37f3fd2477f'::uuid, '12a2298a-95f3-4bf5-953d-241d7de55a71'::uuid, 'tablet', '500mg, 24S''', 80, 2, 55, 10),
  ('43ab78f1-5d14-4501-b752-e34ce0ef463a'::uuid, 'fb64ead8-996e-43f3-9621-a4c4e9c80b0d'::uuid, 'tablet', '500mg, 100S''', 10, 10, 7, 10),
  ('7a58b8b2-f7b6-4d2a-995f-2b6fc82574e7'::uuid, '29f00565-e3bd-4618-9400-38baf3499deb'::uuid, 'tablet', '24S''', 20, 4, 20, 10),
  ('636fff4e-8f33-442e-a3e3-9c86b1244e0b'::uuid, '4f41c8b7-c3aa-4890-a2c0-edd87f91d59a'::uuid, 'capsule', '30S''', 100, 1, 56, 10),
  ('f3cee8c4-0671-48d5-86b7-8bc1a8ca746b'::uuid, '7b6b2083-946e-4fc7-99f6-73b58abcc17d'::uuid, 'cream', '15 g', 650, 1, 499, 1),
  ('322a5b36-6cc3-4cd3-ad1d-e1482a41b3ab'::uuid, '9015f4d1-0305-4a2f-b223-49e237c9d81c'::uuid, 'tablet', '125 mg', 100, 2, 100, 10),
  ('a1f93411-6c00-4429-93fb-2846066cdb53'::uuid, '852dd80f-4a4b-462d-bd86-1e8384fe89e2'::uuid, 'tablet', 'PCM?Pseudoephedrine HCL 500/30mg', 100, 2, 100, 10),
  ('259b9b02-6177-4636-aacd-7906637c2f71'::uuid, '3782b200-f415-4dd8-a363-571e4119c275'::uuid, 'lozenge', '1.2mg/600 mg', 100, 1, 100, 10),
  ('6bfcfd88-8ef4-42e3-891c-8b71a959a7b8'::uuid, '0cf9f499-10b2-4095-97e8-d4007890ad38'::uuid, 'syrup', '100ml', 250, 1, 200, 1),
  ('e3b9b3cf-019b-4e45-898a-e9309f3d8429'::uuid, '44eb2826-e683-4db8-a1cb-41bc89b82d16'::uuid, 'tablet', '500mg; 1S''', 1250, 1, 950, 1),
  ('ddce417c-c5cb-4939-998c-932c68769be1'::uuid, 'd1e95d43-9d19-49d1-b883-2bda34c0063d'::uuid, 'tablet', '500mg; 100S''', 50, 2, 50, 10),
  ('615b3a10-9a1f-4bf2-9e73-9dd0305155a8'::uuid, '9583f56f-fc33-4e5b-972a-cd1ee4cef045'::uuid, 'tablet', '10mg', 100, 2, 100, 10)
)
UPDATE listings AS l
SET price_kes = r.new_price, min_order_qty = r.new_minimum, updated_at = CURRENT_TIMESTAMP
FROM reviewed AS r, organizations AS o, drugs AS d
WHERE l.id = r.listing_id AND l.drug_id = r.drug_id
  AND l.org_id = o.id AND o.slug = 'care-bora-pharmacy'
  AND d.id = l.drug_id
  AND d.form IS NOT DISTINCT FROM r.form
  AND d.strength IS NOT DISTINCT FROM r.strength
  AND l.price_kes = r.old_price AND l.min_order_qty = r.old_minimum
  AND (l.price_kes <> r.new_price OR l.min_order_qty <> r.new_minimum);

COMMIT;
