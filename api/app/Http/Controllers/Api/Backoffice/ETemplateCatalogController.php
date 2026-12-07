<?php

namespace App\Http\Controllers\Api\Backoffice;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\ECategory;
use App\Models\Inventory;
use App\Models\InventoryItem;
use App\Models\Product;
use App\Models\ProductBarcode;
use App\Models\ProductCombination;
use App\Models\ProductVariant;
use App\Models\Unit;
use App\Models\VariantAttribute;
use App\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ETemplateCatalogController extends Controller
{
    private function forbidden()
    {
        $user = Auth::user();
        return $user && $user->isSuperAdmin() ? null : response()->json([
            'status' => 0,
            'message' => 'Forbidden. Super admin access required.',
        ], 403);
    }

    private function category(int $categoryId): ?ECategory
    {
        return ECategory::query()->find($categoryId);
    }

    public function index(int $categoryId)
    {
        if ($response = $this->forbidden()) return $response;
        if (! $this->category($categoryId)) return response()->json(['status' => 0, 'message' => 'E-category not found.'], 404);

        $categories = Category::withoutGlobalScopes()->where('e_category_id', $categoryId)->orderBy('title')->get();
        $brands = Brand::withoutGlobalScopes()->where('e_category_id', $categoryId)->orderBy('title')->get();
        $units = Unit::withoutGlobalScopes()->where('e_category_id', $categoryId)->orderBy('unit_name')->get();
        $variants = ProductVariant::withoutGlobalScopes()->where('e_category_id', $categoryId)->with('attributes')->orderBy('name')->get();
        $products = Product::withoutGlobalScopes()->where('e_category_id', $categoryId)
            ->with(['category', 'brand', 'unit', 'existingCombinations', 'inventory_items'])
            ->latest()->get();

        return response()->json(['status' => 1, 'data' => compact('categories', 'brands', 'units', 'variants', 'products')]);
    }

    public function store(Request $request, int $categoryId, string $resource)
    {
        if ($response = $this->forbidden()) return $response;
        if (! $this->category($categoryId)) return response()->json(['status' => 0, 'message' => 'E-category not found.'], 404);

        $resource = strtolower($resource);
        if (! in_array($resource, ['categories', 'brands', 'units', 'variants', 'products'], true)) {
            return response()->json(['status' => 0, 'message' => 'Unsupported catalog resource.'], 422);
        }

        return DB::transaction(function () use ($request, $categoryId, $resource) {
            if ($resource === 'categories') {
                $data = $request->validate(['title' => 'required|string|max:255', 'ancestor_id' => 'nullable|string', 'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048']);
                if (! empty($data['ancestor_id']) && ! Category::withoutGlobalScopes()->whereKey($data['ancestor_id'])->where('e_category_id', $categoryId)->exists()) {
                    return response()->json(['status' => 0, 'message' => 'Parent category does not belong to this e-category.'], 422);
                }
                $row = Category::create(['title' => ucfirst(trim($data['title'])), 'ancestor_id' => $data['ancestor_id'] ?? null, 'image' => $request->hasFile('image') ? ImageService::upload($request->file('image'), 'category-images') : null, 'status' => 1, 'is_demo' => true, 'e_category_id' => $categoryId, 'company_id' => null]);
            } elseif ($resource === 'brands') {
                $data = $request->validate(['title' => 'required|string|max:255', 'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048']);
                $row = Brand::create(['title' => ucfirst(trim($data['title'])), 'image' => $request->hasFile('image') ? ImageService::upload($request->file('image'), 'brand-images') : null, 'status' => 1, 'is_demo' => true, 'e_category_id' => $categoryId, 'company_id' => null]);
            } elseif ($resource === 'units') {
                $data = $request->validate(['unit_name' => 'required|string|max:100', 'unit_code' => 'required|string|max:40', 'base_unit' => 'nullable|string|max:40', 'operator' => 'nullable|string|max:10', 'operation_value' => 'nullable|numeric|min:0']);
                $row = Unit::create(['unit_name' => trim($data['unit_name']), 'unit_code' => trim($data['unit_code']), 'base_unit' => $data['base_unit'] ?? null, 'operator' => $data['operator'] ?? '*', 'operation_value' => $data['operation_value'] ?? 1, 'is_active' => true, 'is_demo' => true, 'e_category_id' => $categoryId, 'company_id' => null]);
            } elseif ($resource === 'variants') {
                $data = $request->validate(['name' => 'required|string|max:255', 'attributes' => 'nullable|array', 'attributes.*' => 'string|max:255']);
                $row = ProductVariant::create(['name' => trim($data['name']), 'status' => 1, 'is_demo' => true, 'e_category_id' => $categoryId, 'company_id' => null]);
                foreach (array_values(array_unique($data['attributes'] ?? [])) as $value) {
                    VariantAttribute::create(['product_variant_id' => $row->id, 'attribute_value' => trim($value), 'is_demo' => true, 'e_category_id' => $categoryId, 'company_id' => null]);
                }
                $row->load('attributes');
            } else {
                $row = $this->createProduct($request, $categoryId);
            }

            return response()->json(['status' => 1, 'message' => ucfirst(rtrim($resource, 's')) . ' created successfully.', 'data' => $row], 201);
        });
    }

    public function update(Request $request, int $categoryId, string $resource, string $id)
    {
        if ($response = $this->forbidden()) return $response;
        $model = $this->findResource($categoryId, $resource, $id);
        if (! $model) return response()->json(['status' => 0, 'message' => 'Catalog item not found.'], 404);

        if ($resource === 'products') {
            foreach (['initial_inventory', 'variant_combinations'] as $jsonField) {
                if (is_string($request->input($jsonField))) {
                    $decoded = json_decode($request->input($jsonField), true);
                    $request->merge([$jsonField => is_array($decoded) ? $decoded : []]);
                }
            }

            $data = $request->validate([
                'name' => 'required|string|max:255',
                'sku' => [
                    'required', 'string', 'max:100',
                    Rule::unique('product', 'code')
                        ->where(fn ($query) => $query->where('e_category_id', $categoryId))
                        ->ignore($model->id),
                ],
                'category_id' => ['nullable', Rule::exists('categories', 'id')->where(fn ($query) => $query->where('e_category_id', $categoryId))],
                'brand_id' => ['nullable', Rule::exists('brand', 'id')->where(fn ($query) => $query->where('e_category_id', $categoryId))],
                'unit_id' => ['nullable', Rule::exists('units', 'id')->where(fn ($query) => $query->where('e_category_id', $categoryId))],
                'status' => 'nullable|boolean',
                'is_featured' => 'nullable|boolean',
                'description' => 'nullable|string',
                'thumbnail' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
                'images' => 'nullable|array',
                'images.*' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
                'existing_images' => 'nullable|array',
                'existing_images.*' => 'nullable|string',
                'has_variant' => 'nullable|boolean',
                'initial_quantity' => 'required_without:initial_inventory|integer|min:0',
                'initial_selling_price' => 'required_without:initial_inventory|numeric|min:0',
                'initial_inventory' => 'nullable|array',
                'variant_combinations' => 'nullable|array',
            ]);

            $hasVariant = filter_var($data['has_variant'] ?? $model->has_variant, FILTER_VALIDATE_BOOLEAN);
            $inventoryRows = $hasVariant
                ? array_values($data['initial_inventory'] ?? [])
                : [[
                    'quantity' => $data['initial_quantity'],
                    'selling_price' => $data['initial_selling_price'],
                    'variant_id' => null,
                ]];

            if ($hasVariant && empty($inventoryRows)) {
                throw new \Illuminate\Http\Exceptions\HttpResponseException(response()->json([
                    'status' => 0,
                    'message' => 'Quantity and selling price are required for every variant.',
                ], 422));
            }

            foreach ($inventoryRows as $row) {
                if (! is_array($row) || ! is_numeric($row['quantity'] ?? null) || (float) $row['quantity'] < 0 || floor((float) $row['quantity']) !== (float) $row['quantity'] || ! is_numeric($row['selling_price'] ?? null) || (float) $row['selling_price'] < 0) {
                    throw new \Illuminate\Http\Exceptions\HttpResponseException(response()->json([
                        'status' => 0,
                        'message' => 'Each variant needs a whole-number quantity and a non-negative selling price.',
                    ], 422));
                }
            }

            $model->update([
                'name' => ucfirst(trim($data['name'])),
                'code' => trim($data['sku']),
                'category_id' => $data['category_id'] ?? null,
                'brand_id' => $data['brand_id'] ?? null,
                'unit_id' => $data['unit_id'] ?? null,
                'status' => $data['status'] ?? $model->status,
                'is_featured' => $data['is_featured'] ?? $model->is_featured,
                'description' => $data['description'] ?? null,
                'has_variant' => $hasVariant,
            ]);

            if ($request->hasFile('thumbnail')) {
                $model->thumbnail = ImageService::upload($request->file('thumbnail'), 'product-images');
            }

            $existingImages = $request->has('existing_images')
                ? $this->normalizeImagePaths($request->input('existing_images'))
                : $this->normalizeImagePaths($model->getRawOriginal('images'));
            $uploadedImages = collect($request->file('images', []))
                ->filter()
                ->map(fn ($file) => ImageService::upload($file, 'product-images'))
                ->filter()
                ->values()
                ->all();
            $finalImages = collect($existingImages)->merge($uploadedImages)->unique()->values()->all();
            if (blank($model->getRawOriginal('thumbnail')) && ! empty($finalImages)) {
                $model->thumbnail = $finalImages[0];
            }
            $model->images = ! empty($finalImages) ? json_encode($finalImages) : null;
            $model->save();

            ProductCombination::where('product_id', $model->id)->delete();
            if ($hasVariant) {
                foreach (array_values($data['variant_combinations'] ?? []) as $combination) {
                    ProductCombination::create([
                        'product_id' => $model->id,
                        'combination' => $this->normalizeVariantValues($combination) ?? [],
                        'segmentations' => null,
                    ]);
                }
            }

            $this->syncInventory($model, $inventoryRows);
        } elseif ($resource === 'categories') {
            $data = $request->validate(['title' => 'required|string|max:255', 'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048']);
            $updates = ['title' => ucfirst(trim($data['title']))];
            if ($request->hasFile('image')) $updates['image'] = ImageService::upload($request->file('image'), 'category-images');
            $model->update($updates);
        } elseif ($resource === 'brands') {
            $data = $request->validate(['title' => 'required|string|max:255', 'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048']);
            $updates = ['title' => ucfirst(trim($data['title']))];
            if ($request->hasFile('image')) $updates['image'] = ImageService::upload($request->file('image'), 'brand-images');
            $model->update($updates);
        } elseif ($resource === 'units') {
            $data = $request->validate(['unit_name' => 'required|string|max:100', 'unit_code' => 'required|string|max:40']); $model->update($data);
        } else {
            $data = $request->validate(['name' => 'required|string|max:255', 'attributes' => 'nullable|array', 'attributes.*' => 'string|max:255']);
            $model->update(['name' => trim($data['name'])]);
            VariantAttribute::withoutGlobalScopes()->where('product_variant_id', $model->id)->delete();
            foreach (array_values(array_unique($data['attributes'] ?? [])) as $value) VariantAttribute::create(['product_variant_id' => $model->id, 'attribute_value' => trim($value), 'is_demo' => true, 'e_category_id' => $categoryId, 'company_id' => null]);
            $model->load('attributes');
        }
        return response()->json(['status' => 1, 'message' => 'Catalog item updated successfully.', 'data' => $model->fresh()]);
    }

    public function destroy(int $categoryId, string $resource, string $id)
    {
        if ($response = $this->forbidden()) return $response;
        $model = $this->findResource($categoryId, $resource, $id);
        if (! $model) return response()->json(['status' => 0, 'message' => 'Catalog item not found.'], 404);

        DB::transaction(function () use ($model, $resource) {
            if (strtolower($resource) === 'products') {
                // Demo products own their catalog inventory. Remove these rows
                // first so foreign keys do not prevent the product delete.
                ProductBarcode::withoutGlobalScopes()->where('product_id', $model->id)->delete();
                ProductCombination::where('product_id', $model->id)->delete();
                InventoryItem::withoutGlobalScopes()->where('product_id', $model->id)->delete();
                Inventory::withoutGlobalScopes()->where('product_id', $model->id)->delete();
            }

            $model->delete();
        });

        return response()->json(['status' => 1, 'message' => 'Catalog item deleted successfully.']);
    }

    private function findResource(int $categoryId, string $resource, string $id)
    {
        $map = ['categories' => Category::class, 'brands' => Brand::class, 'units' => Unit::class, 'variants' => ProductVariant::class, 'products' => Product::class];
        $class = $map[strtolower($resource)] ?? null;
        return $class ? $class::withoutGlobalScopes()->where('e_category_id', $categoryId)->find($id) : null;
    }

    private function createProduct(Request $request, int $categoryId): Product
    {
        foreach (['initial_inventory', 'variant_combinations'] as $jsonField) {
            if (is_string($request->input($jsonField))) {
                $decoded = json_decode($request->input($jsonField), true);
                $request->merge([$jsonField => is_array($decoded) ? $decoded : []]);
            }
        }

        $data = $request->validate([
            'name' => 'required|string|max:255', 'sku' => ['required', 'string', 'max:100', Rule::unique('product', 'code')->where(fn ($q) => $q->where('e_category_id', $categoryId))],
            'category_id' => ['nullable', Rule::exists('categories', 'id')->where(fn ($q) => $q->where('e_category_id', $categoryId))],
            'brand_id' => ['nullable', Rule::exists('brand', 'id')->where(fn ($q) => $q->where('e_category_id', $categoryId))],
            'unit_id' => ['nullable', Rule::exists('units', 'id')->where(fn ($q) => $q->where('e_category_id', $categoryId))],
            'description' => 'nullable|string', 'thumbnail' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048', 'images' => 'nullable|array', 'images.*' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048', 'status' => 'nullable|boolean', 'is_featured' => 'nullable|boolean', 'has_variant' => 'nullable|boolean', 'initial_quantity' => 'required_without:initial_inventory|integer|min:0', 'initial_selling_price' => 'required_without:initial_inventory|numeric|min:0', 'initial_inventory' => 'nullable|array', 'variant_combinations' => 'nullable|array',
        ]);

        $hasVariant = filter_var($data['has_variant'] ?? false, FILTER_VALIDATE_BOOLEAN);
        if (! $hasVariant && (! array_key_exists('initial_quantity', $data) || ! array_key_exists('initial_selling_price', $data))) {
            throw new \Illuminate\Http\Exceptions\HttpResponseException(response()->json(['status' => 0, 'message' => 'Initial quantity and selling price are required when variants are disabled.'], 422));
        }
        $inventoryRows = $hasVariant ? array_values($data['initial_inventory'] ?? []) : [['quantity' => $data['initial_quantity'], 'selling_price' => $data['initial_selling_price'], 'variant_id' => null]];
        if ($hasVariant && empty($inventoryRows)) {
            throw new \Illuminate\Http\Exceptions\HttpResponseException(response()->json(['status' => 0, 'message' => 'Quantity and selling price are required for every variant.'], 422));
        }
        foreach ($inventoryRows as $row) {
            if (! is_array($row) || ! is_numeric($row['quantity'] ?? null) || (float) $row['quantity'] < 0 || floor((float) $row['quantity']) !== (float) $row['quantity'] || ! is_numeric($row['selling_price'] ?? null) || (float) $row['selling_price'] < 0) {
                throw new \Illuminate\Http\Exceptions\HttpResponseException(response()->json(['status' => 0, 'message' => 'Each variant needs a whole-number quantity and a non-negative selling price.'], 422));
            }
        }

        $product = new Product();
        $product->fill(['name' => ucfirst(trim($data['name'])), 'code' => trim($data['sku']), 'category_id' => $data['category_id'] ?? null, 'brand_id' => $data['brand_id'] ?? null, 'unit_id' => $data['unit_id'] ?? null, 'description' => $data['description'] ?? null, 'status' => $data['status'] ?? 1, 'is_featured' => array_key_exists('is_featured', $data) ? (bool) $data['is_featured'] : true, 'has_variant' => $hasVariant, 'has_segment' => false, 'is_demo' => true, 'e_category_id' => $categoryId, 'company_id' => null, 'stock_visibility' => true]);
        if ($request->hasFile('thumbnail')) {
            $product->thumbnail = ImageService::upload($request->file('thumbnail'), 'product-images');
        }
        $gallery = collect($request->file('images', []))
            ->filter()
            ->map(fn ($file) => ImageService::upload($file, 'product-images'))
            ->filter()
            ->values()
            ->all();
        if (blank($product->getRawOriginal('thumbnail')) && ! empty($gallery)) {
            $product->thumbnail = $gallery[0];
        }
        $product->images = ! empty($gallery) ? json_encode($gallery) : null;
        $product->save();
        foreach (array_values($data['variant_combinations'] ?? []) as $combination) ProductCombination::create(['product_id' => $product->id, 'combination' => $this->normalizeVariantValues($combination) ?? [], 'segmentations' => null]);
        $this->syncInventory($product, $inventoryRows);
        return $product->fresh(['category', 'brand', 'unit', 'existingCombinations', 'inventory_items']);
    }

    private function normalizeImagePaths(mixed $value): array
    {
        if (is_string($value)) {
            $decoded = json_decode($value, true);
            $value = json_last_error() === JSON_ERROR_NONE ? $decoded : [$value];
        }

        if (! is_array($value)) {
            return [];
        }

        return collect($value)
            ->map(function ($image) {
                if (! is_string($image) || trim($image) === '') {
                    return null;
                }

                $image = preg_replace('#^https?://[^/]+/#', '', trim($image));
                $image = preg_replace('#^images/product-images/#', '', (string) $image);
                $image = preg_replace('#^product-images/#', '', (string) $image);

                return ltrim((string) $image, '/');
            })
            ->filter()
            ->unique()
            ->values()
            ->all();
    }

    private function normalizeVariantValues(mixed $value): ?array
    {
        if (! is_array($value) || $value === []) {
            return null;
        }

        $normalized = collect($value)
            ->mapWithKeys(fn ($item, $key) => [(string) $key => is_string($item) ? trim($item) : (string) $item])
            ->all();
        ksort($normalized);

        return $normalized ?: null;
    }

    private function syncInventory(Product $product, array $rows): void
    {
        $inventory = Inventory::withoutGlobalScopes()->where('product_id', $product->id)->whereNull('company_id')->whereNull('warehouse_id')->first() ?: new Inventory();
        $inventory->company_id = null; $inventory->warehouse_id = null; $inventory->product_id = $product->id; $inventory->quantity = collect($rows)->sum(fn ($r) => (float) ($r['quantity'] ?? 0)); $inventory->alert_quantity = 0; $inventory->stock_out_mood = 'FIFO'; $inventory->save();
        $existing = InventoryItem::withoutGlobalScopes()->where('inventory_id', $inventory->id)->get(); $used = [];
        foreach ($rows as $index => $row) {
            $variant = $this->normalizeVariantValues($row['variant_id'] ?? null);
            $item = $existing->first(fn ($item) => ! in_array($item->id, $used, true)
                && json_encode($this->normalizeVariantValues($item->variant_id), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
                    === json_encode($variant, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
            $barcode = $product->code . ($product->has_variant ? '-' . ($index + 1) : '');
            if (! $item) $item = InventoryItem::create(['inventory_id' => $inventory->id, 'company_id' => null, 'warehouse_id' => null, 'product_id' => $product->id, 'barcode' => $barcode, 'sku' => $barcode, 'quantity' => (float) ($row['quantity'] ?? 0), 'variant_id' => $variant, 'price' => (float) ($row['selling_price'] ?? 0), 'purchase_price' => 0, 'stock_out_mood' => 'FIFO', 'alert_quantity' => 0]);
            else { $item->quantity = (float) ($row['quantity'] ?? 0); $item->price = (float) ($row['selling_price'] ?? 0); $item->save(); }
            $used[] = $item->id;
            ProductBarcode::withoutGlobalScopes()->updateOrCreate(['product_id' => $product->id, 'inventory_id' => $inventory->id, 'inventory_item_id' => $item->id, 'barcode' => $barcode], ['company_id' => null, 'use_custom_barcode' => false]);
        }
        $existing->reject(fn ($item) => in_array($item->id, $used, true))->each(fn ($item) => $item->update(['quantity' => 0]));
    }
}


