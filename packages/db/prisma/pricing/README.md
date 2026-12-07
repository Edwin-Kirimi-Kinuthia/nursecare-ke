# Care Bora house-pharmacy pricing review — 7 December 2026

The CSV records all 88 house-pharmacy listings, their previous and revised prices and minimums, and the reference behind each price decision. It continues the instruction to use a minimum of ten and compare Kenyan online pharmacy prices.

The corresponding migration is `../migrations/20261207002000_house_market_prices_and_minimum_ten/migration.sql`. It changes 43 listings: 25 price revisions and 27 minimum revisions, with overlap. Forty-three reviewed listings have a minimum of ten after the update.

## Sale units and exceptions

- Individually sold oral tablets, capsules, and lozenges have a minimum of ten. This is an order quantity, not a dosage or treatment recommendation.
- The confirmed misoprostol offer remains KSh 875 per tablet with a minimum of four, totalling KSh 3,500. Its recorded name and strength are not changed by this pricing review.
- Complete tubes, bottles, sprays, sachets and other non-oral units keep their existing one-unit minimums.
- Vermox 500mg and Zentel 400mg are explicitly recorded as complete single-tablet retail packs; their minimum remains one pack.
- Listings with an unclear sale unit retain their price and minimum until the stocked pack is confirmed. Other identification issues also prevent automatic repricing. The CSV includes 16 product-confirmation notes, including conflicting strengths, missing variants, and pack-versus-unit ambiguity.

## Competitor comparisons

Compare the recorded brand (where specified), active ingredient, strength, presentation and size. Pack prices are divided by the number of tablets or capsules, then rounded **up** to a whole shilling because listing prices are stored as integers. A retailer's displayed single-piece price is never divided again merely because the product name mentions the manufacturer's pack size.

The report includes 47 reference observations from Kenyan pharmacy websites or their public product APIs, checked on 7 December 2026. Some offers show prices per piece while others sell complete packs. The `Reference price basis` column makes that distinction explicit. Existing prices already at or below their comparator are retained. Without a reliable comparable offer, the existing price is retained with a review note; different formulations, unclear pack quantities, out-of-stock quotes, international imports, and old wholesale/tender prices are not substitutes for an exact retail comparison.

References include Mychemist, Delivery Pharmacy Kenya, Goodlife, Orion, Hemlock, Pharmily, Pharmacy Direct Kenya, Faiz, BelEa, Pharmaplus, ePharmacy Kenya, Hinata, Touchstone and Nuviva. The CSV links to the particular product or category that supports each observation.

**These are market selling prices, not verified margins.** Supplier purchase costs, packaging and handling costs are absent from the catalogue. Those costs are needed to establish a break-even price; a ten-unit minimum alone does not establish profitability. Delivery fees are outside this review.

## Applying and checking the update

Use the normal database migration deployment. The update checks the exact listing ID, drug ID, house-pharmacy slug, recorded form and strength, previous price and previous minimum. Another pharmacy's offers and independently edited listings are preserved. The SQL is transactional and does not change stock, prescriptions, orders, payments, drug descriptions or historical order prices.

The CSV preserves previous values for reconciliation or a separately reviewed reversal. After deployment, compare public storefront prices and minimums with the revised columns. A skipped row requires reconciliation rather than an unconditional overwrite.
