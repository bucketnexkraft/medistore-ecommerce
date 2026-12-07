import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import AiDescriptionEditor from "../../../components/common/AiDescriptionEditor";
import {
  createETemplateCatalogItem,
  deleteETemplateCatalogItem,
  getETemplateCatalog,
  updateETemplateCatalogItem,
} from "../../../api/backoffice/ecommerceTemplates";

const tabs = ["categories", "brands", "units", "variants", "products"];
const emptyDimension = () => ({ variant: null });
const emptyCombination = () => ({ values: {}, quantity: "", selling_price: "" });
const combinationKey = (values = {}) => JSON.stringify(Object.fromEntries(Object.entries(values).sort(([a], [b]) => a.localeCompare(b))));

function VariantInventoryEditor({ variants, setup, setSetup, disabled }) {
  const { dimensions, combinations } = setup;
  const selectedVariantIds = dimensions.map((item) => String(item.variant?.id || "")).filter(Boolean);

  const selectDimension = (index, variantId) => {
    const variant = variants.find((item) => String(item.id) === String(variantId)) || null;
    const previousVariant = dimensions[index]?.variant;
    const nextDimensions = [...dimensions];
    nextDimensions[index] = { variant };
    const nextCombinations = combinations.map((combination) => {
      const values = { ...combination.values };
      if (previousVariant?.name) delete values[previousVariant.name.toLowerCase()];
      return { ...combination, values };
    });
    setSetup({ dimensions: nextDimensions, combinations: nextCombinations });
  };

  const selectValue = (combinationIndex, dimension, valueId) => {
    const option = (dimension.variant?.attributes || []).find((item) => String(item.id) === String(valueId));
    const values = { ...combinations[combinationIndex].values };
    const key = dimension.variant?.name?.toLowerCase();
    if (key && option) values[key] = option.attribute_value;
    else if (key) delete values[key];
    if (combinations.some((item, index) => index !== combinationIndex && combinationKey(item.values) === combinationKey(values))) {
      toast.error("This variant combination is already added.");
      return;
    }
    const nextCombinations = [...combinations];
    nextCombinations[combinationIndex] = { ...nextCombinations[combinationIndex], values };
    setSetup({ dimensions, combinations: nextCombinations });
  };

  const updateCombination = (index, field, value) => {
    const nextCombinations = [...combinations];
    nextCombinations[index] = { ...nextCombinations[index], [field]: value };
    setSetup({ dimensions, combinations: nextCombinations });
  };

  const addDimension = () => setSetup({ dimensions: [...dimensions, emptyDimension()], combinations });
  const removeDimension = (index) => {
    if (dimensions.length <= 1) return;
    const removedKey = dimensions[index]?.variant?.name?.toLowerCase();
    const nextDimensions = dimensions.filter((_, itemIndex) => itemIndex !== index);
    const nextCombinations = combinations.map((combination) => {
      const values = { ...combination.values };
      if (removedKey) delete values[removedKey];
      return { ...combination, values };
    });
    setSetup({ dimensions: nextDimensions, combinations: nextCombinations });
  };
  const addCombination = () => {
    if (dimensions.some((item) => !item.variant)) {
      toast.error("Select every variant type before adding a combination.");
      return;
    }
    setSetup({ dimensions, combinations: [...combinations, emptyCombination()] });
  };
  const removeCombination = (index) => {
    if (combinations.length <= 1) return;
    setSetup({ dimensions, combinations: combinations.filter((_, itemIndex) => itemIndex !== index) });
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-start justify-between gap-3">
        <div><p className="font-medium text-slate-800">Variant types</p><p className="text-xs text-slate-500">Choose Color, Size, or any other variant type.</p></div>
        <button type="button" className="btn btn-sm btn-outline" onClick={addDimension} disabled={disabled}>+ Add type</button>
      </div>
      <div className="space-y-2">
        {dimensions.map((dimension, index) => <div key={index} className="flex gap-2">
          <select className="select select-bordered w-full bg-white" value={dimension.variant?.id || ""} disabled={disabled} onChange={(event) => selectDimension(index, event.target.value)}>
            <option value="">Select variant type</option>
            {variants.map((variant) => <option key={variant.id} value={variant.id} disabled={selectedVariantIds.includes(String(variant.id)) && String(variant.id) !== String(dimension.variant?.id)}>{variant.name}</option>)}
          </select>
          <button type="button" className="btn btn-sm btn-error btn-outline" onClick={() => removeDimension(index)} disabled={disabled || dimensions.length <= 1}>×</button>
        </div>)}
      </div>
      <div className="flex items-start justify-between gap-3 border-t border-slate-200 pt-3">
        <div><p className="font-medium text-slate-800">Sellable combinations</p><p className="text-xs text-slate-500">Each row gets its own stock quantity and selling price.</p></div>
        <button type="button" className="btn btn-sm btn-primary" onClick={addCombination} disabled={disabled || dimensions.some((item) => !item.variant)}>+ Add row</button>
      </div>
      <div className="overflow-x-auto rounded-lg bg-white">
        <table className="table table-sm"><thead><tr>
          {dimensions.map((dimension, index) => <th key={index}>{dimension.variant?.name || "Variant"}</th>)}<th>Quantity</th><th>Selling price</th><th />
        </tr></thead><tbody>
          {combinations.map((combination, combinationIndex) => <tr key={`${combinationIndex}-${combinationKey(combination.values)}`}>
            {dimensions.map((dimension, dimensionIndex) => {
              const key = dimension.variant?.name?.toLowerCase();
              const currentValue = combination.values?.[key] || "";
              const selectedOption = (dimension.variant?.attributes || []).find((option) => String(option.attribute_value).toLowerCase() === String(currentValue).toLowerCase());
              return <td key={dimensionIndex}><select className="select select-bordered select-sm min-w-28" value={selectedOption?.id || ""} disabled={disabled || !dimension.variant} onChange={(event) => selectValue(combinationIndex, dimension, event.target.value)}>
                <option value="">Select value</option>{(dimension.variant?.attributes || []).map((option) => <option key={option.id} value={option.id}>{option.attribute_value}</option>)}
              </select></td>;
            })}
            <td><input type="number" min="0" step="1" className="input input-bordered input-sm min-w-24" placeholder="Qty" value={combination.quantity} disabled={disabled} onChange={(event) => updateCombination(combinationIndex, "quantity", event.target.value)} /></td>
            <td><input type="number" min="0" step="0.01" className="input input-bordered input-sm min-w-28" placeholder="Price" value={combination.selling_price} disabled={disabled} onChange={(event) => updateCombination(combinationIndex, "selling_price", event.target.value)} /></td>
            <td><button type="button" className="btn btn-sm btn-ghost text-error" onClick={() => removeCombination(combinationIndex)} disabled={disabled || combinations.length <= 1}>Remove</button></td>
          </tr>)}
        </tbody></table>
      </div>
    </div>
  );
}

export default function ETemplateCatalog() {
  const { categoryId } = useParams();
  const token = useSelector((state) => state.auth.accessToken);
  const navigate = useNavigate();
  const [active, setActive] = useState("categories");
  const [catalog, setCatalog] = useState({ categories: [], brands: [], units: [], variants: [], products: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [existingGalleryImages, setExistingGalleryImages] = useState([]);
  const [catalogImageFile, setCatalogImageFile] = useState(null);
  const [catalogImagePreview, setCatalogImagePreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [variantSetup, setVariantSetup] = useState({ dimensions: [emptyDimension()], combinations: [emptyCombination()] });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getETemplateCatalog(token, categoryId);
      if (!result?.status) throw new Error(result?.message || "Unable to load catalog");
      setCatalog(result.data || {});
    } catch (error) { toast.error(error?.response?.data?.message || error.message); }
    finally { setLoading(false); }
  }, [categoryId, token]);
  useEffect(() => { load(); }, [load]);

  const resetForm = () => {
    setForm({});
    setThumbnailFile(null);
    setThumbnailPreview("");
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setExistingGalleryImages([]);
    setCatalogImageFile(null);
    setCatalogImagePreview("");
    setEditingId(null);
    setVariantSetup({ dimensions: [emptyDimension()], combinations: [emptyCombination()] });
  };

  const selectThumbnail = (event) => {
    const file = event.target.files?.[0] || null;
    setThumbnailFile(file);
    setThumbnailPreview(file ? URL.createObjectURL(file) : "");
  };

  const selectGallery = (event) => {
    const files = Array.from(event.target.files || []);
    setGalleryFiles(files);
    setGalleryPreviews(files.map((file) => ({ file, url: URL.createObjectURL(file) })));
  };

  const selectCatalogImage = (event) => {
    const file = event.target.files?.[0] || null;
    setCatalogImageFile(file);
    setCatalogImagePreview(file ? URL.createObjectURL(file) : "");
  };

  const startEdit = (row) => {
    setEditingId(row.id);
    setCatalogImageFile(null);
    if (["categories", "brands"].includes(active)) {
      setForm({ title: row.title || "" });
      setCatalogImagePreview(row.image || "");
      return;
    }

    if (active === "products") {
      const inventoryItems = Array.isArray(row.inventory_items) ? row.inventory_items : [];
      const firstInventory = inventoryItems[0] || {};
      const hasVariant = Boolean(row.has_variant);
      const rawCombinations = Array.isArray(row.existing_combinations)
        ? row.existing_combinations
        : Array.isArray(row.existingCombinations) ? row.existingCombinations : [];
      const combinationValues = (rawCombinations.length
        ? rawCombinations.map((item) => item.combination || {})
        : inventoryItems.map((item) => item.variant_id || {}))
        .filter((values) => Object.keys(values).length > 0);
      const dimensionNames = [...new Set(combinationValues.flatMap((values) => Object.keys(values)))];
      const dimensions = dimensionNames.length
        ? dimensionNames.map((name) => ({ variant: catalog.variants.find((variant) => String(variant.name).toLowerCase() === String(name).toLowerCase()) || null }))
        : [emptyDimension()];
      const combinations = combinationValues.map((values) => {
        const inventory = inventoryItems.find((item) => combinationKey(item.variant_id || {}) === combinationKey(values)) || {};
        return { values, quantity: inventory.quantity ?? "", selling_price: inventory.price ?? "" };
      });

      setForm({
        name: row.name || "",
        sku: row.code || row.sku || "",
        category_id: row.category_id || "",
        brand_id: row.brand_id || "",
        unit_id: row.unit_id || "",
        description: row.description || "",
        status: row.status ?? 1,
        is_featured: Boolean(row.is_featured),
        has_variant: hasVariant,
        initial_quantity: firstInventory.quantity ?? "",
        initial_selling_price: firstInventory.price ?? "",
      });
      setVariantSetup({ dimensions, combinations: combinations.length ? combinations : [emptyCombination()] });
      setThumbnailFile(null);
      const productImages = Array.isArray(row.images) ? row.images : [];
      setThumbnailPreview(row.thumbnail || row.featured_image || productImages[0] || "");
      setExistingGalleryImages(productImages);
      setGalleryFiles([]);
      setGalleryPreviews([]);
      return;
    }

    setForm({});
  };

  const removeGalleryFile = (index) => {
    setGalleryFiles((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setGalleryPreviews((current) => current.filter((_, itemIndex) => itemIndex !== index));
  };

  const removeExistingGalleryImage = (index) => {
    setExistingGalleryImages((current) => current.filter((_, itemIndex) => itemIndex !== index));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (active === "variants") payload.attributes = String(form.attributes || "").split(",").map((item) => item.trim()).filter(Boolean);
      if (active === "products") {
        payload.has_variant = Boolean(form.has_variant);
        if (payload.has_variant) {
          const { dimensions, combinations } = variantSetup;
          if (dimensions.some((item) => !item.variant)) throw new Error("Select every variant type.");
          if (!combinations.length || combinations.some((combination) => dimensions.some((dimension) => !combination.values?.[dimension.variant.name.toLowerCase()]) || combination.quantity === "" || combination.selling_price === "" || Number(combination.quantity) < 0 || !Number.isInteger(Number(combination.quantity)) || Number(combination.selling_price) < 0)) {
            throw new Error("Complete every variant row with a value, quantity, and selling price.");
          }
          payload.variant_combinations = combinations.map((combination) => combination.values);
          payload.initial_inventory = combinations.map((combination) => ({ quantity: Number(combination.quantity), selling_price: Number(combination.selling_price), variant_id: combination.values }));
        } else {
          payload.initial_quantity = Number(form.initial_quantity || 0);
          payload.initial_selling_price = Number(form.initial_selling_price || 0);
        }
      }
      let requestPayload = payload;
      if (["categories", "brands", "products"].includes(active)) {
        requestPayload = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (value === null || value === undefined) return;
          requestPayload.append(key, Array.isArray(value) ? JSON.stringify(value) : typeof value === "boolean" ? (value ? "1" : "0") : String(value));
        });
        if (["categories", "brands"].includes(active) && catalogImageFile) requestPayload.append("image", catalogImageFile);
        if (thumbnailFile) requestPayload.append("thumbnail", thumbnailFile);
        galleryFiles.forEach((file) => requestPayload.append("images[]", file));
        if (active === "products" && editingId) requestPayload.append("existing_images", JSON.stringify(existingGalleryImages));
      }
      const result = editingId
        ? await updateETemplateCatalogItem(token, categoryId, active, editingId, requestPayload)
        : await createETemplateCatalogItem(token, categoryId, active, requestPayload);
      if (!result?.status) throw new Error(result?.message || "Unable to save item");
      toast.success(result.message || "Saved");
      resetForm();
      await load();
    } catch (error) {
      const errors = error?.response?.data?.errors;
      toast.error(Array.isArray(errors) ? errors.join(" ") : error?.response?.data?.message || error.message);
    } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this catalog item?")) return;
    try {
      const result = await deleteETemplateCatalogItem(token, categoryId, active, id);
      if (!result?.status) throw new Error(result?.message || "Unable to delete item");
      await load();
    } catch (error) { toast.error(error?.response?.data?.message || error.message); }
  };

  const rows = catalog[active] || [];
  const title = useMemo(() => active[0].toUpperCase() + active.slice(1), [active]);
  const singular = { categories: "Category", brands: "Brand", units: "Unit", variants: "Variant", products: "Product" }[active];

  return <div className="p-6">
    <div className="mb-5 flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm"><div>
      <button className="mb-2 text-sm text-primary" onClick={() => navigate("/backoffice/e-categories")}>Back to E-Categories</button>
      <h1 className="text-2xl font-semibold">Category product catalog</h1>
      <p className="text-sm text-slate-500">Every product, brand, unit, and variant belongs only to this e-commerce category. Stock-in is disabled and initial quantity/price are required for products.</p>
    </div></div>
    <div className="mb-5 flex flex-wrap gap-2 rounded-2xl bg-white p-3 shadow-sm">{tabs.map((tab) => <button key={tab} className={`rounded-lg px-4 py-2 text-sm font-medium ${active === tab ? "bg-primary text-white" : "bg-slate-100 text-slate-700"}`} onClick={() => { setActive(tab); resetForm(); }}>{tab[0].toUpperCase() + tab.slice(1)}</button>)}</div>
    <div className="grid gap-5 lg:grid-cols-[390px_1fr]">
      <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-semibold">{editingId ? `Edit ${singular}` : `Add ${singular}`}</h2>
        {active === "categories" && <><label className="label">Category name</label><input className="input input-bordered w-full" required value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /><label className="label mt-2">Category image</label><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="file-input file-input-bordered w-full" onChange={selectCatalogImage} />{catalogImagePreview && <img src={catalogImagePreview} alt="Category preview" className="mt-2 h-24 w-24 rounded-lg border object-cover" />}</>}
        {active === "brands" && <><label className="label">Brand name</label><input className="input input-bordered w-full" required value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /><label className="label mt-2">Brand image</label><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="file-input file-input-bordered w-full" onChange={selectCatalogImage} />{catalogImagePreview && <img src={catalogImagePreview} alt="Brand preview" className="mt-2 h-24 w-24 rounded-lg border object-cover" />}</>}
        {active === "units" && <div className="space-y-3"><input className="input input-bordered w-full" placeholder="Unit name" required value={form.unit_name || ""} onChange={(e) => setForm({ ...form, unit_name: e.target.value })} /><input className="input input-bordered w-full" placeholder="Code (pcs)" required value={form.unit_code || ""} onChange={(e) => setForm({ ...form, unit_code: e.target.value })} /></div>}
        {active === "variants" && <div className="space-y-3"><input className="input input-bordered w-full" placeholder="Variant name (Color)" required value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /><input className="input input-bordered w-full" placeholder="Values separated by comma (Red, Blue)" value={form.attributes || ""} onChange={(e) => setForm({ ...form, attributes: e.target.value })} /><p className="text-xs text-slate-500">Create the variant type first, then choose its values while adding a product.</p></div>}
        {active === "products" && <div className="space-y-3">
          <input className="input input-bordered w-full" placeholder="Product name" required value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input input-bordered w-full" placeholder="SKU" required value={form.sku || ""} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          <select className="select select-bordered w-full" value={form.category_id || ""} onChange={(e) => setForm({ ...form, category_id: e.target.value || null })}><option value="">Category</option>{catalog.categories.map((row) => <option key={row.id} value={row.id}>{row.title}</option>)}</select>
          <select className="select select-bordered w-full" value={form.brand_id || ""} onChange={(e) => setForm({ ...form, brand_id: e.target.value || null })}><option value="">Brand</option>{catalog.brands.map((row) => <option key={row.id} value={row.id}>{row.title}</option>)}</select>
          <select className="select select-bordered w-full" value={form.unit_id || ""} onChange={(e) => setForm({ ...form, unit_id: e.target.value || null })}><option value="">Unit</option>{catalog.units.map((row) => <option key={row.id} value={row.id}>{row.unit_name} ({row.unit_code})</option>)}</select>
          <AiDescriptionEditor
            field={{
              name: "description",
              value: form.description || "",
              onChange: (value) => setForm((current) => ({ ...current, description: value })),
              onBlur: () => {},
            }}
            labelText="Product details and description"
            showAiButton={false}
          />
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label className="label px-0 pt-0">Product image</label>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="file-input file-input-bordered w-full bg-white" onChange={selectThumbnail} />
            {thumbnailPreview && <img src={thumbnailPreview} alt="Product preview" className="h-32 w-32 rounded-lg border object-cover" />}
          </div>
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label className="label px-0 pt-0">Product gallery</label>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple className="file-input file-input-bordered w-full bg-white" onChange={selectGallery} />
            {(existingGalleryImages.length > 0 || galleryPreviews.length > 0) && <div className="grid grid-cols-2 gap-2">
              {existingGalleryImages.map((url, index) => <div key={`existing-${url}-${index}`} className="relative"><img src={url} alt={`Gallery ${index + 1}`} className="h-24 w-full rounded-lg border object-cover" /><button type="button" className="btn btn-xs btn-circle btn-error absolute right-1 top-1" onClick={() => removeExistingGalleryImage(index)}>×</button></div>)}
              {galleryPreviews.map((image, index) => <div key={`${image.url}-${index}`} className="relative"><img src={image.url} alt={`Gallery ${existingGalleryImages.length + index + 1}`} className="h-24 w-full rounded-lg border object-cover" /><button type="button" className="btn btn-xs btn-circle btn-error absolute right-1 top-1" onClick={() => removeGalleryFile(index)}>×</button></div>)}
            </div>}
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="checkbox" checked={Boolean(form.has_variant)} onChange={(e) => setForm({ ...form, has_variant: e.target.checked })} /> Product has variants</label>
          {form.has_variant ? <VariantInventoryEditor variants={catalog.variants} setup={variantSetup} setSetup={setVariantSetup} disabled={saving} /> : <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="text-xs text-slate-500">Stock-in is disabled, so enter the opening quantity and selling price here.</p><input type="number" min="0" step="1" className="input input-bordered w-full bg-white" placeholder="Initial quantity" required value={form.initial_quantity ?? ""} onChange={(e) => setForm({ ...form, initial_quantity: e.target.value })} /><input type="number" min="0" step="0.01" className="input input-bordered w-full bg-white" placeholder="Selling price" required value={form.initial_selling_price ?? ""} onChange={(e) => setForm({ ...form, initial_selling_price: e.target.value })} /></div>}
        </div>}
        <div className="mt-5 flex gap-2"><button className="btn btn-primary flex-1" disabled={saving}>{saving ? "Saving..." : editingId ? `Update ${singular}` : `Add ${singular}`}</button>{editingId && <button type="button" className="btn btn-outline" onClick={resetForm} disabled={saving}>Cancel</button>}</div>
      </form>
      <div className="rounded-2xl bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-semibold">{title}</h2>{loading ? <p className="text-slate-500">Loading...</p> : rows.length === 0 ? <p className="text-slate-500">No {active} added for this category.</p> : <div className="overflow-x-auto"><table className="table"><thead><tr><th>Image</th><th>Name</th><th>Details</th><th>Action</th></tr></thead><tbody>{rows.map((row) => { const image = row.thumbnail || row.featured_image || (Array.isArray(row.images) ? row.images[0] : null); return <tr key={row.id}><td>{(active === "categories" || active === "brands") && row.image ? <img src={row.image} alt={row.title || "Catalog item"} className="h-10 w-10 rounded-md border object-cover" /> : active === "products" && image ? <img src={image} alt={row.name || "Product"} className="h-10 w-10 rounded-md border object-cover" /> : <span className="text-slate-400">-</span>}</td><td className="font-medium">{row.title || row.name || row.unit_name}</td><td>{active === "products" ? `${row.code} - ${row.inventory_items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0} in stock` : active === "variants" ? (row.attributes || []).map((item) => item.attribute_value).join(", ") : row.unit_code || ""}</td><td className="whitespace-nowrap">{["categories", "brands", "products"].includes(active) && <button className="btn btn-ghost btn-sm text-primary" onClick={() => startEdit(row)}>Edit</button>}<button className="btn btn-ghost btn-sm text-error" onClick={() => remove(row.id)}>Delete</button></td></tr>; })}</tbody></table></div>}</div>
    </div>
  </div>;
}
