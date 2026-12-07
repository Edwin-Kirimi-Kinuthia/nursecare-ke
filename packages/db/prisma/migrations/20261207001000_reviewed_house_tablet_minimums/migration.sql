-- Reviewed house offers only. Keep independently edited prices and minimums.
UPDATE listings AS l
SET min_order_qty = reviewed.minimum, updated_at = CURRENT_TIMESTAMP
FROM organizations AS o, (VALUES
  ('f2d7cf2f-7365-4e9a-b795-052fc645b8cb'::uuid, 200, 2), -- Actifed Multi-Action
  ('14982964-7ccb-4cf0-86f5-e95d48081075'::uuid, 10, 10), -- Activated Charcoal Tablets
  ('339f6d99-cce1-4e11-8096-46cffc6bbd72'::uuid, 100, 2), -- Alka-Seltzer
  ('701fb5c9-e0cc-4ac2-9157-ae99d6550efe'::uuid, 100, 2), -- Allegra
  ('0ccbaca7-632e-4ba7-a744-62cdcd11a7bc'::uuid, 10, 10), -- Brufen
  ('42f4ca7b-8c46-4a9b-9183-0a8417fb232f'::uuid, 30, 4), -- Calcium + Vitamin D3
  ('7f8e9855-955f-4e1e-9cca-a93624cf4c74'::uuid, 5, 10), -- Cetirizine 10mg Tablets
  ('4aaa4058-66d1-4aa4-99d3-1cc8a6639923'::uuid, 10, 10), -- Cetrine
  ('9e1ff8e1-cfe1-4e9a-9639-e0a3a0be41cc'::uuid, 10, 10), -- Chlorpheniramine 4mg Tablets
  ('a6767fce-ae58-4ad9-9efe-a75bfc706649'::uuid, 100, 2), -- Claritin
  ('bb601c63-751d-4bd1-88a1-1dc9b9b418ec'::uuid, 95, 2), -- Disprin
  ('09c28f1a-d302-45f9-af34-fb00a6d7e451'::uuid, 25, 4), -- Dulcolax
  ('6579cfaf-f2ab-4654-9688-a83bb82b73c9'::uuid, 50, 2), -- Famotidine 20mg
  ('d291ab10-7113-49dd-ae8a-cef59a46b792'::uuid, 10, 10), -- Ferrous Sulphate 200mg
  ('88d2588c-b32d-455a-9189-42c9e52baa4b'::uuid, 15, 4), -- Fludrex
  ('770a8072-dbd9-434a-b8db-e71a0ed6e63f'::uuid, 10, 10), -- Folic Acid 5mg
  ('91a32a9b-3eb0-4e4e-bc45-ef07f84f40bb'::uuid, 10, 10), -- Ibuprofen 400mg Tablets
  ('0123c7ae-6132-4480-8a50-2969d8feed68'::uuid, 100, 2), -- Loratadine 10mg Tablets
  ('c15812b5-31e0-43cd-b3df-d7c362c1be73'::uuid, 10, 10), -- MaraMoja
  ('da264a76-455e-484c-ad88-345575fd025f'::uuid, 100, 2), -- Mebendazole 100mg
  ('681de6c4-dfa7-4538-b8ac-069fef0fd37b'::uuid, 30, 4), -- Mefenamic Acid 500mg
  ('74db22ae-b3b4-476a-9161-ed17abe647f9'::uuid, 30, 4), -- Montelukast
  ('9deaf48c-7e70-454b-b57b-a37f3fd2477f'::uuid, 80, 2), -- Panadol ActiFast
  ('43ab78f1-5d14-4501-b752-e34ce0ef463a'::uuid, 10, 10), -- Panadol Advance
  ('7a58b8b2-f7b6-4d2a-995f-2b6fc82574e7'::uuid, 20, 4), -- Panadol Cold & Flu
  ('59abeee8-bb13-4427-b9e0-8031fef811cb'::uuid, 10, 10), -- Panadol Extra
  ('8b96013e-6268-44cf-a217-e4116274c812'::uuid, 3, 10), -- Paracetamol
  ('5f713153-4d64-40a9-9fb3-81d40d8eab39'::uuid, 5, 10), -- Piriton
  ('be0c459f-f383-43df-b5f6-90e9e939220d'::uuid, 10, 10), -- Senna Tablets
  ('322a5b36-6cc3-4cd3-ad1d-e1482a41b3ab'::uuid, 100, 2), -- Simethicone
  ('a1f93411-6c00-4429-93fb-2846066cdb53'::uuid, 100, 2), -- Sinutab
  ('ddce417c-c5cb-4939-998c-932c68769be1'::uuid, 50, 2), -- Vitamin C 500mg
  ('65479232-bb64-4a29-b198-2efd251127c5'::uuid, 10, 10), -- Zinc Sulphate 20mg Dispersible
  ('615b3a10-9a1f-4bf2-9e73-9dd0305155a8'::uuid, 100, 2) -- Zyrtec
) AS reviewed(listing_id, reviewed_price, minimum)
WHERE l.id = reviewed.listing_id AND l.org_id = o.id
  AND o.slug = 'care-bora-pharmacy' AND l.min_order_qty = 1
  AND l.price_kes = reviewed.reviewed_price;
