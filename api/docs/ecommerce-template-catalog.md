# E-category product catalog

Backoffice users can manage an isolated catalog for every e-category from
`/backoffice/e-categories/:categoryId/catalog`. Categories, brands, units,
variants, and products are linked through `e_category_id`; no seeder is used.

Category products are demo records with no company or warehouse. Product
creation always treats stock tracking as disabled and requires an initial
whole-number quantity and selling price (or one quantity/price pair for each
variant). The API creates the matching `inventory` and `inventory_items` rows,
and creates the barcode row in the same transaction, matching the existing
admin product flow. Product details, a thumbnail image, and multiple gallery
images can be uploaded from the same product form; images are stored using the
existing `product-images` image handling and are returned through the normal
product image accessors.

Run the normal Laravel migrations before using the module. Existing company
catalog records remain unchanged because the new link is nullable.



