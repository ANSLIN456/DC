import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Image,
  MessageSquare,
  BarChart3,
  Settings,
  Menu,
  X,
  Bell,
  Search,
  Plus,
  TrendingUp,
  IndianRupee,
  ArrowUpRight,
  LogOut,
  Pencil,
  Trash2,
  Save,
  Loader2,
  RefreshCw,
  Upload,
  ImagePlus
} from 'lucide-react';

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage
} from '../utils/productApi';

import {
  getAllOrders,
  updateOrderStatus
} from '../utils/orderApi';

import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getEnquiries,
  updateEnquiry,
  deleteEnquiry,
  getStoreSettings,
  saveStoreSettings,
} from '../utils/storeApi';

// ============================================================
// ADMIN MENU
// ============================================================

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'banners', label: 'Banners & Offers', icon: Image },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings }
];

const READ_NOTIFS_STORAGE_KEY = 'dc_admin_read_notifs_v1';

// ============================================================
// PRODUCT MANAGEMENT
// ============================================================

function ProductManagement({ onProductsChanged }) {
  const initialForm = {
    name: '',
    description: '',
    category: 'OVERSIZED',
    price: '',
    mrp: '',
    stock: '',
    image: '',
    backPrintImage: '',
    gallery: [],
    sizes: 'S, M, L, XL, XXL',
    badge: ''
  };

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [mainImageFile, setMainImageFile] = useState(null);
  const [backPrintFile, setBackPrintFile] = useState(null);
  const [galleryImageFiles, setGalleryImageFiles] = useState([]);

  const [mainImagePreview, setMainImagePreview] = useState('');
  const [backPrintPreview, setBackPrintPreview] = useState('');
  const [galleryPreviews, setGalleryPreviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [uploadProgress, setUploadProgress] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    return () => {
      if (mainImagePreview) URL.revokeObjectURL(mainImagePreview);
      if (backPrintPreview) URL.revokeObjectURL(backPrintPreview);
      galleryPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [mainImagePreview, backPrintPreview, galleryPreviews]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await getProducts();
      const list = Array.isArray(data) ? data : [];

      setProducts(list);
      onProductsChanged?.(list);
    } catch (err) {
      console.error('Product loading error:', err);
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const resetImageSelections = () => {
    setMainImageFile(null);
    setBackPrintFile(null);
    setGalleryImageFiles([]);
    setMainImagePreview('');
    setBackPrintPreview('');
    setGalleryPreviews([]);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const validateSingleImage = (file, label) => {
    if (!file.type.startsWith('image/')) {
      return `Please select a valid image file for ${label}.`;
    }
    if (file.size > 5 * 1024 * 1024) {
      return `${label} must be smaller than 5 MB.`;
    }
    return '';
  };

  const handleMainImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateSingleImage(file, 'Main product image');
    if (validationError) {
      setError(validationError);
      event.target.value = '';
      return;
    }

    setError('');
    setMainImageFile(file);
    setMainImagePreview(URL.createObjectURL(file));
  };

  const handleBackPrintChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateSingleImage(file, 'Back print artwork');
    if (validationError) {
      setError(validationError);
      event.target.value = '';
      return;
    }

    setError('');
    setBackPrintFile(file);
    setBackPrintPreview(URL.createObjectURL(file));
  };

  const handleGalleryImageChange = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    if (files.length + galleryImageFiles.length > 10) {
      setError('You can upload a maximum of 10 new gallery images.');
      event.target.value = '';
      return;
    }

    const invalidFile = files.find(
      (file) =>
        !file.type.startsWith('image/') ||
        file.size > 5 * 1024 * 1024
    );

    if (invalidFile) {
      setError('Each gallery image must be an image smaller than 5 MB.');
      event.target.value = '';
      return;
    }

    setError('');
    setGalleryImageFiles((previous) => [...previous, ...files]);
    setGalleryPreviews((previous) => [
      ...previous,
      ...files.map((file) => URL.createObjectURL(file))
    ]);

    event.target.value = '';
  };

  const handleAddProduct = () => {
    resetImageSelections();
    setForm({ ...initialForm, gallery: [] });
    setEditingId(null);
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const handleEditProduct = (product) => {
    resetImageSelections();

    setForm({
      name: product.name || '',
      description: product.description || '',
      category: product.category || 'OVERSIZED',
      price: product.price ?? '',
      mrp: product.mrp ?? '',
      stock: product.stock ?? '',
      image: product.image || '',
      backPrintImage: product.backPrintImage || '',
      gallery: Array.isArray(product.gallery) ? product.gallery : [],
      sizes: Array.isArray(product.sizes)
        ? product.sizes.join(', ')
        : 'S, M, L, XL, XXL',
      badge: product.badge || ''
    });

    setEditingId(product.id);
    setError('');
    setSuccess('');
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!form.name.trim()) {
      setError('Please enter the product name.');
      return;
    }

    if (!form.image && !mainImageFile) {
      setError('Please select a main product image.');
      return;
    }

    const price = Number(form.price);
    const mrp = Number(form.mrp);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price <= 0) {
      setError('Please enter a valid selling price.');
      return;
    }

    if (!Number.isFinite(mrp) || mrp < price) {
      setError('MRP must be equal to or greater than selling price.');
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError('Please enter a valid stock quantity.');
      return;
    }

    try {
      setSaving(true);
      setUploading(true);

      let mainImageUrl = form.image;

      if (mainImageFile) {
        setUploadProgress('Uploading main product image...');
        mainImageUrl = await uploadProductImage(mainImageFile);
      }

      let backPrintUrl = form.backPrintImage || '';

      if (backPrintFile) {
        setUploadProgress('Uploading back print design for 3D model...');
        backPrintUrl = await uploadProductImage(backPrintFile);
      }

      const galleryUrls = [...form.gallery];

      for (let i = 0; i < galleryImageFiles.length; i++) {
        setUploadProgress(
          `Uploading gallery image ${i + 1} of ${galleryImageFiles.length}...`
        );
        const uploadedUrl = await uploadProductImage(galleryImageFiles[i]);
        galleryUrls.push(uploadedUrl);
      }

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price,
        mrp,
        stock,
        image: mainImageUrl,
        backPrintImage: backPrintUrl,
        gallery: galleryUrls,
        sizes: form.sizes
          .split(',')
          .map((size) => size.trim())
          .filter(Boolean),
        colors: [],
        badge: form.badge.trim(),
        rating: 0,
        reviewsCount: 0
      };

      setUploadProgress('Saving product details...');

      if (editingId) {
        await updateProduct(editingId, productData);
        setSuccess('Product updated successfully.');
      } else {
        await createProduct(productData);
        setSuccess('Product added successfully.');
      }

      setForm({ ...initialForm, gallery: [] });
      setEditingId(null);
      setShowForm(false);
      resetImageSelections();

      await loadProducts();
    } catch (err) {
      console.error('Product save error:', err);
      setError(err.message || 'Unable to upload or save product.');
    } finally {
      setSaving(false);
      setUploading(false);
      setUploadProgress('');
    }
  };

  const handleDeleteProduct = async (productId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );
    if (!confirmed) return;

    try {
      setDeletingId(productId);
      setError('');
      setSuccess('');

      await deleteProduct(productId);

      const updated = products.filter((product) => product.id !== productId);
      setProducts(updated);
      onProductsChanged?.(updated);
      setSuccess('Product deleted successfully.');
    } catch (err) {
      console.error('Product delete error:', err);
      setError(err.message || 'Unable to delete product.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...initialForm, gallery: [] });
    resetImageSelections();
    setError('');
    setSuccess('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-medium">Product Management</h2>
          <p className="text-white/55 text-sm mt-2">
            Add, edit and manage your store products.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            className="liquid-input flex items-center gap-2 px-4 py-3 text-white/80 text-sm hover:border-[#d4af37] transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleAddProduct}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black text-sm font-semibold hover:brightness-110 transition cursor-pointer"
          >
            <Plus size={17} />
            Add New Product
          </button>
        </div>
      </div>

      {success && (
        <div className="liquid-emerald p-4 rounded-2xl text-emerald-300 text-sm">
          {success}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl border border-red-700/70 bg-red-950/40 text-red-300 text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <div className="liquid-gold rounded-[28px] p-5 md:p-7">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h3>
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-white/70 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter product name"
                required
                className="liquid-input w-full px-4 py-3"
              />
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter product description"
                rows={4}
                className="liquid-input w-full px-4 py-3 resize-y"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm text-white/70 mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="liquid-input w-full px-4 py-3 bg-[#0a0c0b]"
                >
                  <option value="OVERSIZED">Oversized</option>
                  <option value="CLASSIC">Classic</option>
                  <option value="GRAPHIC">Graphic</option>
                  <option value="ANIME">Anime</option>
                  <option value="NEW ARRIVALS">New Arrivals</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-white/70 mb-2">
                  Product Badge
                </label>
                <input
                  type="text"
                  name="badge"
                  value={form.badge}
                  onChange={handleChange}
                  placeholder="Example: BESTSELLER"
                  className="liquid-input w-full px-4 py-3"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm text-white/70 mb-2">
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="1299"
                  min="1"
                  required
                  className="liquid-input w-full px-4 py-3"
                />
              </div>

              <div>
                <label className="block text-sm text-white/70 mb-2">
                  MRP (₹) *
                </label>
                <input
                  type="number"
                  name="mrp"
                  value={form.mrp}
                  onChange={handleChange}
                  placeholder="2499"
                  min="1"
                  required
                  className="liquid-input w-full px-4 py-3"
                />
              </div>

              <div>
                <label className="block text-sm text-white/70 mb-2">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  name="stock"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="10"
                  min="0"
                  step="1"
                  required
                  className="liquid-input w-full px-4 py-3"
                />
              </div>
            </div>

            {/* MAIN IMAGE UPLOAD */}
            <div className="liquid-glass rounded-2xl p-5">
              <label className="block text-sm text-white/80 mb-3">
                Main Product Image *
              </label>

              <label className="liquid-input flex flex-col items-center justify-center gap-3 p-6 border-dashed border-white/25 cursor-pointer hover:border-[#d4af37] transition">
                <Upload size={30} className="text-[#d4af37]" />
                <span className="text-sm text-white">
                  Choose Main Product Image
                </span>
                <span className="text-xs text-white/50">
                  JPG, PNG, WEBP — Maximum 5 MB
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleMainImageChange}
                  className="hidden"
                />
              </label>

              {(mainImagePreview || form.image) && (
                <div className="mt-5">
                  <p className="text-xs text-white/50 mb-2">
                    Main Image Preview
                  </p>
                  <div className="relative inline-block">
                    <img
                      src={mainImagePreview || form.image}
                      alt="Main product preview"
                      className="w-36 h-44 object-cover rounded-xl border border-white/20"
                    />
                    {mainImageFile && (
                      <span className="absolute bottom-2 left-2 bg-[#d4af37] text-black text-[10px] px-2 py-1 rounded">
                        NEW IMAGE
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 3D BACK PRINT UPLOAD */}
            <div className="liquid-gold rounded-2xl p-5">
              <label className="block text-sm text-[#e7c36b] font-medium mb-1">
                3D Back Print Artwork (Appears on Back of GLB Model)
              </label>
              <p className="text-xs text-white/55 mb-3">
                Upload a standalone print design image (PNG with transparent background recommended) to place on the back of the 3D T-shirt.
              </p>

              <label className="liquid-input flex flex-col items-center justify-center gap-3 p-6 border-dashed border-[#d4af37]/40 cursor-pointer hover:border-[#d4af37] transition">
                <Upload size={28} className="text-[#d4af37]" />
                <span className="text-sm text-white">
                  Choose Back Print Image
                </span>
                <span className="text-xs text-white/50">
                  JPG, PNG, WEBP — Maximum 5 MB
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBackPrintChange}
                  className="hidden"
                />
              </label>

              {(backPrintPreview || form.backPrintImage) && (
                <div className="mt-5">
                  <p className="text-xs text-white/50 mb-2">
                    Back Print Preview
                  </p>
                  <div className="relative inline-block">
                    <img
                      src={backPrintPreview || form.backPrintImage}
                      alt="Back print preview"
                      className="w-36 h-36 object-contain rounded-xl bg-black/40 border border-[#d4af37]/50 p-1"
                    />
                    {backPrintFile && (
                      <span className="absolute bottom-2 left-2 bg-[#d4af37] text-black text-[10px] px-2 py-1 rounded">
                        NEW PRINT
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* GALLERY IMAGE UPLOAD */}
            <div className="liquid-glass rounded-2xl p-5">
              <label className="block text-sm text-white/80 mb-3">
                Gallery Images
              </label>

              <label className="liquid-input flex flex-col items-center justify-center gap-3 p-6 border-dashed border-white/25 cursor-pointer hover:border-[#d4af37] transition">
                <ImagePlus size={30} className="text-[#d4af37]" />
                <span className="text-sm text-white">
                  Choose Gallery Images
                </span>
                <span className="text-xs text-white/50">
                  Select multiple images — Maximum 5 MB each
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryImageChange}
                  className="hidden"
                />
              </label>

              {form.gallery.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs text-white/50 mb-3">
                    Existing Gallery Images
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {form.gallery.map((url, index) => (
                      <img
                        key={`${url}-${index}`}
                        src={url}
                        alt={`Existing gallery ${index + 1}`}
                        className="w-full h-24 object-cover rounded-xl border border-white/15"
                      />
                    ))}
                  </div>
                </div>
              )}

              {galleryPreviews.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs text-white/50 mb-3">
                    Newly Selected Images
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {galleryPreviews.map((url, index) => (
                      <img
                        key={`${url}-${index}`}
                        src={url}
                        alt={`New gallery ${index + 1}`}
                        className="w-full h-24 object-cover rounded-xl border border-[#d4af37]"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-2">
                Available Sizes
              </label>
              <input
                type="text"
                name="sizes"
                value={form.sizes}
                onChange={handleChange}
                placeholder="S, M, L, XL, XXL"
                className="liquid-input w-full px-4 py-3"
              />
            </div>

            {uploading && (
              <div className="liquid-gold rounded-2xl p-4">
                <div className="flex items-center gap-3 text-[#e7c36b]">
                  <Loader2 size={18} className="animate-spin" />
                  <p className="text-sm">{uploadProgress}</p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black font-semibold text-sm hover:brightness-110 transition disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving
                  ? 'Uploading and Saving...'
                  : editingId
                    ? 'Update Product'
                    : 'Save Product'}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="liquid-input px-7 py-3 text-white/75 text-sm hover:border-white transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-white/60">Total Products</p>
        <span className="text-[#d4af37] font-semibold">
          {products.length}
        </span>
      </div>

      {loading && (
        <div className="liquid-glass rounded-[28px] p-12 text-center">
          <Loader2
            size={30}
            className="text-[#d4af37] animate-spin mx-auto mb-4"
          />
          <p className="text-white/60 text-sm">Loading products...</p>
        </div>
      )}

      {!loading && products.length === 0 && !error && (
        <div className="liquid-glass rounded-[28px] p-12 text-center">
          <Package size={40} className="text-white/40 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No Products Found</h3>
          <p className="text-white/55 text-sm mt-2">
            Start by adding your first product.
          </p>
          <button
            type="button"
            onClick={handleAddProduct}
            className="mt-6 px-6 py-3 rounded-2xl bg-[#d4af37] text-black text-sm font-semibold hover:bg-white transition cursor-pointer"
          >
            <Plus size={16} className="inline mr-2" />
            Add Your First Product
          </button>
        </div>
      )}

      {!loading && products.length > 0 && (
        <div className="liquid-glass rounded-[28px] overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="border-b border-white/10">
              <tr className="text-xs uppercase tracking-wider text-white/50">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Stock</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-white/10 hover:bg-white/[0.04] transition"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-14 h-16 object-cover rounded-xl bg-white/5 border border-white/10"
                        onError={(event) => {
                          event.currentTarget.style.display = 'none';
                        }}
                      />
                      <div>
                        <p className="text-sm font-medium text-white">
                          {product.name}
                        </p>
                        <p className="text-xs text-white/45 mt-1">
                          ID: {product.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="liquid-gold px-3 py-1 rounded-full text-xs text-[#e7c36b]">
                      {product.category || '—'}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm text-[#e7c36b] font-medium">
                      ₹{Number(product.price || 0).toLocaleString('en-IN')}
                    </p>
                    {product.mrp && (
                      <p className="text-xs text-white/40 line-through mt-1">
                        ₹{Number(product.mrp).toLocaleString('en-IN')}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full ${
                        Number(product.stock) > 0
                          ? 'liquid-emerald text-emerald-300'
                          : 'bg-red-950/50 border border-red-700/60 text-red-300'
                      }`}
                    >
                      {Number(product.stock) > 0
                        ? `${product.stock} Available`
                        : 'Out of Stock'}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleEditProduct(product)}
                        title="Edit Product"
                        className="text-white/60 hover:text-[#d4af37] transition cursor-pointer"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id)}
                        disabled={deletingId === product.id}
                        title="Delete Product"
                        className="text-white/60 hover:text-red-400 transition disabled:opacity-50 cursor-pointer"
                      >
                        {deletingId === product.id ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============================================================
// ORDER MANAGEMENT
// ============================================================

function OrderManagement({ orders, loading, error, onRefresh, onOrderUpdated }) {
  const [updatingId, setUpdatingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [message, setMessage] = useState('');

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'ALL') return orders;
    return orders.filter(
      (o) => (o.orderStatus || '').toUpperCase() === statusFilter
    );
  }, [orders, statusFilter]);

  const handleStatusChange = async (orderId, nextOrderStatus) => {
    try {
      setUpdatingId(orderId);
      setMessage('');

      const autoPayment =
        nextOrderStatus === 'delivered' ? 'paid' : undefined;

      await updateOrderStatus(orderId, {
        orderStatus: nextOrderStatus,
        ...(autoPayment ? { paymentStatus: autoPayment } : {}),
      });

      onOrderUpdated?.(orderId, {
        orderStatus: nextOrderStatus,
        ...(autoPayment ? { paymentStatus: autoPayment } : {}),
      });

      setMessage(`Order ${orderId} updated to "${nextOrderStatus}".`);
    } catch (err) {
      alert(err.message || 'Unable to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-medium">Order Management</h2>
          <p className="text-white/55 text-sm mt-2">
            Track customer orders, delivery addresses and fulfillment statuses.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="liquid-input px-4 py-2.5 text-sm bg-[#0a0c0b]"
          >
            <option value="ALL">All Statuses ({orders.length})</option>
            <option value="PLACED">Placed</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="liquid-input flex items-center gap-2 px-4 py-2.5 text-white/80 text-sm hover:border-[#d4af37] transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {message && (
        <div className="liquid-emerald p-4 rounded-2xl text-emerald-300 text-sm">
          {message}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl border border-red-700/70 bg-red-950/40 text-red-300 text-sm">
          {error}
        </div>
      )}

      {loading && (
        <div className="liquid-glass rounded-[28px] p-12 text-center">
          <Loader2
            size={30}
            className="text-[#d4af37] animate-spin mx-auto mb-4"
          />
          <p className="text-white/60 text-sm">Loading orders...</p>
        </div>
      )}

      {!loading && filteredOrders.length === 0 && !error && (
        <div className="liquid-glass rounded-[28px] p-12 text-center">
          <ShoppingCart size={40} className="text-white/40 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No Orders Found</h3>
          <p className="text-white/55 text-sm mt-2">
            Customer orders placed at checkout will appear here.
          </p>
        </div>
      )}

      {!loading && filteredOrders.length > 0 && (
        <div className="liquid-glass rounded-[28px] overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="border-b border-white/10">
              <tr className="text-xs uppercase tracking-wider text-white/50">
                <th className="px-5 py-4">Order ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Items</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Payment</th>
                <th className="px-5 py-4">Order Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => {
                const oid = order.orderId || order.id;
                return (
                  <tr
                    key={oid}
                    className="border-b border-white/10 hover:bg-white/[0.04] transition align-top"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#d4af37]">
                        {oid}
                      </p>
                      <p className="text-xs text-white/45 mt-1">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString('en-IN')
                          : '—'}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-white font-medium">
                        {order.customer?.name || 'Customer'}
                      </p>
                      <p className="text-xs text-white/60 mt-0.5">
                        {order.customer?.phone} · {order.customer?.email}
                      </p>
                      <p className="text-xs text-white/45 mt-1">
                        {order.customer?.city}, {order.customer?.state} -{' '}
                        {order.customer?.pincode}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        {(order.items || []).map((item, i) => (
                          <p key={i} className="text-xs text-white/75">
                            {item.name} ({item.selectedSize}) × {item.quantity}
                          </p>
                        ))}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-[#e7c36b]">
                        ₹{Number(order.total || 0).toLocaleString('en-IN')}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-xs uppercase text-white/75">
                        {order.paymentMethod || 'cod'}
                      </p>
                      <span
                        className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold ${
                          order.paymentStatus === 'paid'
                            ? 'liquid-emerald text-emerald-300'
                            : 'bg-amber-950/50 border border-amber-500/40 text-amber-300'
                        }`}
                      >
                        {order.paymentStatus || 'pending'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={order.orderStatus || 'placed'}
                        disabled={updatingId === oid}
                        onChange={(e) =>
                          handleStatusChange(oid, e.target.value)
                        }
                        className="liquid-input px-3 py-2 text-xs uppercase bg-[#0a0c0b] disabled:opacity-50"
                      >
                        <option value="placed">Placed</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============================================================
// CUSTOMERS VIEW
// ============================================================

function CustomersView({ orders }) {
  const customers = useMemo(() => {
    const map = new Map();

    orders.forEach((order) => {
      const key = order.userId || order.customer?.email || order.id;
      const existing = map.get(key);
      const amount = Number(order.total || 0);

      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += amount;
      } else {
        map.set(key, {
          id: key,
          name: order.customer?.name || 'Customer',
          email: order.customer?.email || order.userEmail || '—',
          phone: order.customer?.phone || '—',
          city: order.customer?.city || '—',
          ordersCount: 1,
          totalSpent: amount,
        });
      }
    });

    return Array.from(map.values());
  }, [orders]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-medium">Customers</h2>
        <p className="text-white/55 text-sm mt-2">
          Customers derived from store order history ({customers.length} total).
        </p>
      </div>

      {customers.length === 0 ? (
        <div className="liquid-glass rounded-[28px] p-12 text-center">
          <Users size={40} className="text-white/40 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No Customers Yet</h3>
          <p className="text-white/55 text-sm mt-2">
            Customer profiles appear automatically when orders are placed.
          </p>
        </div>
      ) : (
        <div className="liquid-glass rounded-[28px] overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="border-b border-white/10">
              <tr className="text-xs uppercase tracking-wider text-white/50">
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">City</th>
                <th className="px-5 py-4">Orders</th>
                <th className="px-5 py-4">Total Spent</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-white/10 hover:bg-white/[0.04]"
                >
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-white">{c.name}</p>
                    <p className="text-xs text-white/45 mt-0.5">{c.email}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-white/75">{c.phone}</td>
                  <td className="px-5 py-4 text-xs text-white/75">{c.city}</td>
                  <td className="px-5 py-4 text-xs text-white font-semibold">
                    {c.ordersCount}
                  </td>
                  <td className="px-5 py-4 text-sm text-[#e7c36b] font-semibold">
                    ₹{c.totalSpent.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============================================================
// BANNERS & OFFERS MANAGEMENT
// ============================================================

function BannersManagement() {
  const emptyBanner = {
    tag: 'NEW COLLECTION 2026',
    first: 'PREMIUM',
    gold: 'PRINTED',
    last: 'T-SHIRTS',
    description: 'Unique designs. Superior comfort. Made for every vibe.',
    image: '',
    promoCode: '',
    discountText: '',
    active: true,
  };

  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(emptyBanner);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setErr('');
      setBanners(await getBanners());
    } catch (e) {
      setErr(e.message || 'Unable to load banners.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');

    try {
      setSaving(true);
      let imageUrl = form.image;
      if (imageFile) {
        imageUrl = await uploadProductImage(imageFile);
      }
      if (!imageUrl) {
        setErr('Please upload a banner image.');
        return;
      }

      await createBanner({ ...form, image: imageUrl });
      setForm(emptyBanner);
      setImageFile(null);
      setMsg('Banner & offer saved.');
      await load();
    } catch (e) {
      setErr(e.message || 'Unable to save banner.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (banner) => {
    try {
      await updateBanner(banner.id, { active: !banner.active });
      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, active: !b.active } : b))
      );
    } catch (e) {
      setErr(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    try {
      await deleteBanner(id);
      setBanners((prev) => prev.filter((b) => b.id !== id));
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-medium">Banners & Offers</h2>
        <p className="text-white/55 text-sm mt-2">
          Manage homepage banners, promotions and offers.
        </p>
      </div>

      {msg && (
        <div className="liquid-emerald p-4 rounded-2xl text-emerald-300 text-sm">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-4 rounded-2xl border border-red-700/70 bg-red-950/40 text-red-300 text-sm">
          {err}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="liquid-glass rounded-[28px] p-6 space-y-4"
      >
        <h3 className="text-sm font-semibold text-[#d4af37] uppercase tracking-wider">
          Add New Hero Banner / Offer
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Tag (e.g. LIMITED EDITION)"
            value={form.tag}
            onChange={(e) => setForm({ ...form, tag: e.target.value })}
            required
            className="liquid-input px-4 py-3 text-sm"
          />
          <input
            type="text"
            placeholder="First Word (e.g. PREMIUM)"
            value={form.first}
            onChange={(e) => setForm({ ...form, first: e.target.value })}
            required
            className="liquid-input px-4 py-3 text-sm"
          />
          <input
            type="text"
            placeholder="Gold Word (e.g. PRINTED)"
            value={form.gold}
            onChange={(e) => setForm({ ...form, gold: e.target.value })}
            className="liquid-input px-4 py-3 text-sm"
          />
          <input
            type="text"
            placeholder="Last Word (e.g. T-SHIRTS)"
            value={form.last}
            onChange={(e) => setForm({ ...form, last: e.target.value })}
            className="liquid-input px-4 py-3 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Subtitle description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="liquid-input px-4 py-3 text-sm"
          />
          <input
            type="text"
            placeholder="Promo Code (e.g. DC20)"
            value={form.promoCode}
            onChange={(e) =>
              setForm({ ...form, promoCode: e.target.value.toUpperCase() })
            }
            className="liquid-input px-4 py-3 text-sm"
          />
          <input
            type="text"
            placeholder="Offer Label (e.g. Flat 20% Off)"
            value={form.discountText}
            onChange={(e) => setForm({ ...form, discountText: e.target.value })}
            className="liquid-input px-4 py-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="liquid-input px-4 py-3 border-dashed border-white/25 text-xs text-white/80 cursor-pointer hover:border-[#d4af37]">
            <Upload size={14} className="inline mr-2 text-[#d4af37]" />
            {imageFile ? imageFile.name : 'Upload Banner Image'}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black text-xs font-bold uppercase tracking-wider hover:brightness-110 transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Publish Banner'}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="p-10 text-center text-white/60 text-sm">Loading banners...</div>
      ) : banners.length === 0 ? (
        <div className="liquid-glass rounded-[28px] p-12 text-center">
          <Image size={40} className="text-white/40 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No Banners Created Yet</h3>
          <p className="text-white/55 text-sm mt-2">
            Use the form above to add a promotional banner or offer code.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {banners.map((b) => (
            <div
              key={b.id}
              className="liquid-card rounded-[28px] overflow-hidden flex flex-col"
            >
              <img
                src={b.image}
                alt={b.first}
                className="w-full h-44 object-cover bg-white/5"
              />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[10px] tracking-widest text-[#d4af37]">
                    {b.tag}
                  </p>
                  <h4 className="text-lg font-bold mt-1">
                    {b.first} <span className="text-[#d4af37]">{b.gold}</span>{' '}
                    {b.last}
                  </h4>
                  <p className="text-xs text-white/60 mt-1">{b.description}</p>
                  {b.promoCode && (
                    <span className="liquid-emerald inline-block mt-2 px-3 py-1 rounded-full text-emerald-200 text-xs font-semibold">
                      Code: {b.promoCode} {b.discountText ? `(${b.discountText})` : ''}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => toggleActive(b)}
                    className={`text-xs font-semibold px-3 py-1 rounded-full cursor-pointer ${
                      b.active
                        ? 'liquid-emerald text-emerald-300'
                        : 'liquid-input text-white/50'
                    }`}
                  >
                    {b.active ? '● Active' : '○ Hidden'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(b.id)}
                    className="text-white/55 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// ENQUIRIES MANAGEMENT
// ============================================================

function EnquiriesManagement() {
  const [enquiries, setEnquiries] = useState([]);
  const [replies, setReplies] = useState({});
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setErr('');
      setEnquiries(await getEnquiries());
    } catch (e) {
      setErr(e.message || 'Unable to load enquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleReply = async (id) => {
    const replyText = (replies[id] || '').trim();
    if (!replyText) return;

    try {
      await updateEnquiry(id, { status: 'replied', adminReply: replyText });
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: 'replied', adminReply: replyText }
            : item
        )
      );
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    try {
      await deleteEnquiry(id);
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-medium">Enquiries</h2>
          <p className="text-white/55 text-sm mt-2">
            View and respond to customer enquiries.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          className="liquid-input flex items-center gap-2 px-4 py-2.5 text-xs text-white/80 hover:border-[#d4af37] cursor-pointer"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {err && <div className="p-4 rounded-2xl border border-red-700 text-red-400 text-sm">{err}</div>}

      {loading ? (
        <div className="p-12 text-center text-white/60 text-sm">Loading enquiries...</div>
      ) : enquiries.length === 0 ? (
        <div className="liquid-glass rounded-[28px] p-12 text-center">
          <MessageSquare size={40} className="text-white/40 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No Customer Enquiries</h3>
          <p className="text-white/55 text-sm mt-2">
            Customer enquiries submitted to the store will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((item) => (
            <div
              key={item.id}
              className="liquid-glass rounded-[28px] p-6 space-y-4"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {item.name}{' '}
                    <span className="text-xs text-white/50 font-normal">
                      ({item.email})
                    </span>
                  </p>
                  <p className="text-xs text-[#d4af37] mt-1">{item.subject}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs uppercase font-semibold px-3 py-1 rounded-full ${
                      item.status === 'replied'
                        ? 'liquid-emerald text-emerald-300'
                        : 'bg-amber-950/50 border border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {item.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="text-white/55 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <p className="liquid-input text-sm text-white/80 p-4">
                {item.message}
              </p>

              {item.adminReply && (
                <p className="text-xs text-emerald-300">
                  Admin Reply: {item.adminReply}
                </p>
              )}

              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Write a response..."
                  value={replies[item.id] ?? item.adminReply ?? ''}
                  onChange={(e) =>
                    setReplies({ ...replies, [item.id]: e.target.value })
                  }
                  className="liquid-input flex-1 px-4 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => handleReply(item.id)}
                  className="px-5 py-2.5 rounded-xl bg-[#d4af37] text-black text-xs font-bold uppercase tracking-wider hover:bg-white transition cursor-pointer"
                >
                  Save Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// ANALYTICS VIEW
// ============================================================

function AnalyticsView({ products, orders }) {
  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
    const totalRevenue = validOrders.reduce(
      (sum, o) => sum + Number(o.total || 0),
      0
    );
    const avgOrderValue =
      validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

    const codCount = validOrders.filter((o) => o.paymentMethod === 'cod').length;
    const onlineCount = validOrders.length - codCount;

    const productSales = new Map();
    validOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const key = item.name || item.productId;
        const prev = productSales.get(key) || { name: key, units: 0, revenue: 0 };
        prev.units += Number(item.quantity || 0);
        prev.revenue += Number(item.lineTotal ?? item.price * item.quantity);
        productSales.set(key, prev);
      });
    });

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const categoryCounts = products.reduce((acc, p) => {
      const cat = p.category || 'UNCATEGORIZED';
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});

    return {
      totalRevenue,
      avgOrderValue,
      codCount,
      onlineCount,
      topProducts,
      categoryCounts,
    };
  }, [products, orders]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-medium">Analytics</h2>
        <p className="text-white/55 text-sm mt-2">
          Monitor store performance and sales reports.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="liquid-gold rounded-[28px] p-6">
          <p className="text-xs text-white/65 uppercase">Net Revenue</p>
          <p className="text-3xl font-bold text-[#f1d18a] mt-3">
            ₹{metrics.totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="liquid-card rounded-[28px] p-6">
          <p className="text-xs text-white/65 uppercase">Average Order Value</p>
          <p className="text-3xl font-bold text-white mt-3">
            ₹{metrics.avgOrderValue.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="liquid-card rounded-[28px] p-6">
          <p className="text-xs text-white/65 uppercase">Payment Split</p>
          <p className="text-lg font-semibold text-white mt-4">
            COD: <span className="text-[#e7c36b]">{metrics.codCount}</span> ·
            Online: <span className="text-emerald-300">{metrics.onlineCount}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="liquid-glass rounded-[28px] p-6 space-y-4">
          <h3 className="text-base font-medium">Top Selling Products</h3>
          {metrics.topProducts.length === 0 ? (
            <p className="text-sm text-white/50 py-8 text-center">
              No sales data recorded yet.
            </p>
          ) : (
            metrics.topProducts.map((item) => (
              <div
                key={item.name}
                className="liquid-input flex items-center justify-between p-3.5"
              >
                <div>
                  <p className="text-sm text-white font-medium">{item.name}</p>
                  <p className="text-xs text-white/50">{item.units} units sold</p>
                </div>
                <p className="text-sm font-bold text-[#e7c36b]">
                  ₹{item.revenue.toLocaleString('en-IN')}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="liquid-glass rounded-[28px] p-6 space-y-4">
          <h3 className="text-base font-medium">Catalog by Category</h3>
          {Object.entries(metrics.categoryCounts).length === 0 ? (
            <p className="text-sm text-white/50 py-8 text-center">
              No products in catalog.
            </p>
          ) : (
            Object.entries(metrics.categoryCounts).map(([cat, count]) => (
              <div
                key={cat}
                className="liquid-input flex items-center justify-between p-3.5"
              >
                <span className="text-xs tracking-widest text-white/80">{cat}</span>
                <span className="text-sm font-bold text-[#e7c36b]">
                  {count} items
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STORE SETTINGS VIEW
// ============================================================

function StoreSettingsView({ onSettingsSaved }) {
  const [settingsForm, setSettingsForm] = useState({
    storeName: 'DC.',
    tagline: 'Bespoke Luxury Streetwear',
    supportEmail: 'support@dcatelier.in',
    supportPhone: '+91 98765 43210',
    freeShippingThreshold: 999,
    standardShippingFee: 99,
    codEnabled: true,
    onlinePaymentEnabled: true,
    announcementBar: 'COMPLIMENTARY SHIPPING ON ORDERS OVER ₹999',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = await getStoreSettings();
        setSettingsForm((prev) => ({ ...prev, ...data }));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      setSaving(true);
      const payload = {
        ...settingsForm,
        storeName: (settingsForm.storeName || '').trim() || 'DC.',
        freeShippingThreshold: Number(settingsForm.freeShippingThreshold),
        standardShippingFee: Number(settingsForm.standardShippingFee),
      };
      const saved = await saveStoreSettings(payload);
      const finalSettings = { ...payload, ...(saved || {}) };
      setSettingsForm((prev) => ({ ...prev, ...finalSettings }));
      onSettingsSaved?.(finalSettings);
      setMsg('Store settings saved successfully.');
    } catch (e) {
      alert(e.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-white/60 text-sm">Loading settings...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-medium">Settings</h2>
        <p className="text-white/55 text-sm mt-2">
          Manage your store administration settings.
        </p>
      </div>

      {msg && (
        <div className="liquid-emerald p-4 rounded-2xl text-emerald-300 text-sm">
          {msg}
        </div>
      )}

      <div className="liquid-glass rounded-[28px] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-white/65 mb-2">Store Name</label>
            <input
              type="text"
              value={settingsForm.storeName}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, storeName: e.target.value })
              }
              className="liquid-input w-full px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-white/65 mb-2">Tagline</label>
            <input
              type="text"
              value={settingsForm.tagline}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, tagline: e.target.value })
              }
              className="liquid-input w-full px-4 py-3 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-white/65 mb-2">Support Email</label>
            <input
              type="email"
              value={settingsForm.supportEmail}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, supportEmail: e.target.value })
              }
              className="liquid-input w-full px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-white/65 mb-2">Support Phone</label>
            <input
              type="text"
              value={settingsForm.supportPhone}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, supportPhone: e.target.value })
              }
              className="liquid-input w-full px-4 py-3 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-white/65 mb-2">
              Free Shipping Above (₹)
            </label>
            <input
              type="number"
              value={settingsForm.freeShippingThreshold}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  freeShippingThreshold: e.target.value,
                })
              }
              className="liquid-input w-full px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-white/65 mb-2">
              Standard Shipping Fee (₹)
            </label>
            <input
              type="number"
              value={settingsForm.standardShippingFee}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  standardShippingFee: e.target.value,
                })
              }
              className="liquid-input w-full px-4 py-3 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2 text-sm text-white/80 cursor-pointer">
            <input
              type="checkbox"
              checked={settingsForm.codEnabled}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, codEnabled: e.target.checked })
              }
            />
            Enable Cash on Delivery (COD)
          </label>

          <label className="flex items-center gap-2 text-sm text-white/80 cursor-pointer">
            <input
              type="checkbox"
              checked={settingsForm.onlinePaymentEnabled}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  onlinePaymentEnabled: e.target.checked,
                })
              }
            />
            Enable Online Payments
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black text-xs font-bold uppercase tracking-wider hover:brightness-110 transition disabled:opacity-50 cursor-pointer"
        >
          <Save size={16} />
          {saving ? 'Saving Settings...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}

// ============================================================
// MAIN ADMIN DASHBOARD
// ============================================================

export default function AdminDashboard({
  onNavigate,
  onLogout,
  storeSettings: externalSettings,
  onSettingsSaved,
}) {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSettings, setLocalSettings] = useState(externalSettings || null);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  const [notifOpen, setNotifOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState(() => {
    try {
      const saved = localStorage.getItem(READ_NOTIFS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const notifRef = useRef(null);

  useEffect(() => {
    if (externalSettings) {
      setLocalSettings(externalSettings);
    }
  }, [externalSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(READ_NOTIFS_STORAGE_KEY, JSON.stringify(readNotifIds));
    } catch {
      // ignore storage errors
    }
  }, [readNotifIds]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const applyDocumentTitle = (settingsObj) => {
    if (!settingsObj?.storeName) return;
    const prefix = settingsObj.storeName.trim().replace(/\.+$/, '') || 'DC';
    document.title = `${prefix}. | ${settingsObj.tagline || 'Store'}`;
  };

  const handleInternalSettingsSaved = (updated) => {
    setLocalSettings(updated);
    applyDocumentTitle(updated);
    onSettingsSaved?.(updated);
  };

  const loadDashboardData = async () => {
    try {
      setOrdersLoading(true);
      setOrdersError('');

      const [productList, orderList, settingsData, enquiryList] = await Promise.all([
        getProducts().catch(() => []),
        getAllOrders(),
        getStoreSettings().catch(() => null),
        getEnquiries().catch(() => []),
      ]);

      setProducts(Array.isArray(productList) ? productList : []);
      setOrders(Array.isArray(orderList) ? orderList : []);
      setEnquiries(Array.isArray(enquiryList) ? enquiryList : []);

      if (settingsData) {
        setLocalSettings(settingsData);
        applyDocumentTitle(settingsData);
      }
    } catch (err) {
      setOrdersError(err.message || 'Unable to load store orders.');
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleOrderUpdated = (orderId, patch) => {
    setOrders((prev) =>
      prev.map((o) =>
        (o.orderId || o.id) === orderId ? { ...o, ...patch } : o
      )
    );
  };

  const notifications = useMemo(() => {
    const items = [];

    orders
      .filter((o) => (o.orderStatus || '').toLowerCase() === 'placed')
      .slice(0, 5)
      .forEach((o) => {
        const oid = o.orderId || o.id;
        items.push({
          id: `order-${oid}`,
          type: 'Order',
          title: `New Order ${oid}`,
          detail: `${o.customer?.name || 'Customer'} • ₹${Number(o.total || 0).toLocaleString('en-IN')}`,
          targetSection: 'orders',
        });
      });

    enquiries
      .filter((enq) => (enq.status || '').toLowerCase() !== 'replied')
      .slice(0, 5)
      .forEach((enq) => {
        items.push({
          id: `enquiry-${enq.id}`,
          type: 'Enquiry',
          title: enq.subject || 'Customer Enquiry',
          detail: `${enq.name || 'Visitor'}: ${enq.message || ''}`.slice(0, 80),
          targetSection: 'enquiries',
        });
      });

    products
      .filter((p) => Number(p.stock ?? 0) <= 3)
      .slice(0, 5)
      .forEach((p) => {
        items.push({
          id: `stock-${p.id}`,
          type: 'Low Stock',
          title: p.name || 'Product',
          detail: `Only ${Number(p.stock ?? 0)} left in stock`,
          targetSection: 'products',
        });
      });

    return items;
  }, [orders, enquiries, products]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readNotifIds.includes(n.id)).length,
    [notifications, readNotifIds]
  );

  const handleNotificationClick = (notif) => {
    setReadNotifIds((prev) => (prev.includes(notif.id) ? prev : [...prev, notif.id]));
    setActiveSection(notif.targetSection);
    setNotifOpen(false);
  };

  const handleMarkAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadNotifIds((prev) => Array.from(new Set([...prev, ...allIds])));
  };

  const summaryStats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
    const totalRevenue = activeOrders.reduce(
      (sum, o) => sum + Number(o.total || 0),
      0
    );
    const uniqueCustomers = new Set(
      orders.map((o) => o.userId || o.customer?.email).filter(Boolean)
    ).size;

    return [
      {
        label: 'Total Products',
        value: products.length.toString(),
        sub: 'Live catalog items',
        icon: Package,
      },
      {
        label: 'Total Orders',
        value: orders.length.toString(),
        sub: `${activeOrders.length} active orders`,
        icon: ShoppingCart,
      },
      {
        label: 'Total Customers',
        value: uniqueCustomers.toString(),
        sub: 'Unique ordering accounts',
        icon: Users,
      },
      {
        label: 'Total Revenue',
        value: `₹${totalRevenue.toLocaleString('en-IN')}`,
        sub: 'Excludes cancelled orders',
        icon: IndianRupee,
      },
    ];
  }, [products, orders]);

  const activeSettings = localSettings || externalSettings;
  const brandPrefix =
    (activeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';

  const activeItem = menuItems.find((item) => item.id === activeSection);

  const renderContent = () => {
    if (activeSection === 'dashboard') {
      return (
        <div className="space-y-8">
          <div className="liquid-glass rounded-[28px] p-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[#d4af37] text-xs tracking-[0.3em] uppercase font-semibold">
                Overview
              </p>
              <h1 className="text-3xl font-serif mt-2">Dashboard</h1>
              <p className="text-white/55 text-sm mt-2">
                Live store metrics from Firebase Firestore.
              </p>
            </div>

            <button
              type="button"
              onClick={loadDashboardData}
              className="liquid-gold flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs text-[#e7c36b] hover:bg-[#d4af37] hover:text-black transition cursor-pointer"
            >
              <RefreshCw
                size={15}
                className={ordersLoading ? 'animate-spin' : ''}
              />
              Refresh Metrics
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {summaryStats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="liquid-card rounded-[28px] p-6"
                >
                  <div className="flex justify-between items-center">
                    <p className="text-white/65 text-sm">{stat.label}</p>
                    <Icon size={20} className="text-[#d4af37]" />
                  </div>

                  <h2 className="text-3xl font-semibold mt-5">{stat.value}</h2>

                  <p className="text-xs text-white/45 mt-2">{stat.sub}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="liquid-glass rounded-[28px] p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-medium">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('orders')}
                  className="text-xs text-[#d4af37] hover:underline cursor-pointer"
                >
                  View All →
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart
                    size={35}
                    className="text-white/30 mx-auto mb-4"
                  />
                  <p className="text-white/55 text-sm">No orders placed yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order.orderId || order.id}
                      className="liquid-input flex items-center justify-between p-3.5"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#d4af37]">
                          {order.orderId || order.id}
                        </p>
                        <p className="text-sm text-white mt-0.5">
                          {order.customer?.name || 'Customer'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-white">
                          ₹{Number(order.total || 0).toLocaleString('en-IN')}
                        </p>
                        <p className="text-[11px] uppercase text-white/55 mt-0.5">
                          {order.orderStatus}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="liquid-glass rounded-[28px] p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-medium">Low Stock Watch</h2>
                <TrendingUp className="text-emerald-300" size={20} />
              </div>

              {products.length === 0 ? (
                <div className="text-center py-12">
                  <BarChart3
                    size={35}
                    className="text-white/30 mx-auto mb-4"
                  />
                  <p className="text-white/55 text-sm">
                    Add products to monitor inventory levels.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {[...products]
                    .sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0))
                    .slice(0, 5)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="liquid-input flex items-center justify-between p-3.5"
                      >
                        <p className="text-sm text-white truncate max-w-[65%]">
                          {p.name}
                        </p>
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            Number(p.stock) <= 3
                              ? 'bg-red-950/60 border border-red-500/40 text-red-300'
                              : 'liquid-emerald text-emerald-300'
                          }`}
                        >
                          {p.stock} left
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          <div className="liquid-glass rounded-[28px] p-6">
            <h2 className="text-lg font-medium mb-5">Quick Actions</h2>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveSection('products')}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black text-sm font-semibold hover:brightness-110 transition cursor-pointer"
              >
                <Plus size={17} />
                Add Product
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('orders')}
                className="liquid-gold flex items-center gap-2 px-5 py-3 rounded-2xl text-white text-sm hover:bg-[#d4af37] hover:text-black transition cursor-pointer"
              >
                <ShoppingCart size={17} />
                View Orders ({orders.length})
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (activeSection === 'products') {
      return <ProductManagement onProductsChanged={setProducts} />;
    }

    if (activeSection === 'orders') {
      return (
        <OrderManagement
          orders={orders}
          loading={ordersLoading}
          error={ordersError}
          onRefresh={loadDashboardData}
          onOrderUpdated={handleOrderUpdated}
        />
      );
    }

    if (activeSection === 'customers') {
      return <CustomersView orders={orders} />;
    }

    if (activeSection === 'banners') {
      return <BannersManagement />;
    }

    if (activeSection === 'enquiries') {
      return <EnquiriesManagement />;
    }

    if (activeSection === 'analytics') {
      return <AnalyticsView products={products} orders={orders} />;
    }

    if (activeSection === 'settings') {
      return <StoreSettingsView onSettingsSaved={handleInternalSettingsSaved} />;
    }

    return null;
  };

  return (
    <div className="liquid-canvas min-h-screen text-white flex">
      <div className="liquid-blob-gold" />
      <div className="liquid-blob-emerald" />

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[260px] liquid-glass border-r border-white/10 flex flex-col transition-transform duration-300 ${
          mobileMenuOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-[75px] px-6 flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            onClick={() => onNavigate?.('home')}
            className="text-3xl font-extrabold tracking-tight cursor-pointer"
          >
            {brandPrefix}
            <span className="text-[#d4af37]">.</span>
            <span className="text-xs text-white/50 ml-2 font-normal tracking-widest">
              ADMIN
            </span>
          </button>

          <button
            type="button"
            className="lg:hidden cursor-pointer"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 py-6">
          <p className="text-[10px] tracking-[0.3em] text-white/45 uppercase">
            Management
          </p>
        </div>

        <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;

            return (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm transition cursor-pointer ${
                  active
                    ? 'liquid-gold text-[#f1d18a] font-semibold'
                    : 'text-white/65 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => onNavigate?.('home')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/[0.05] transition cursor-pointer"
          >
            <ArrowUpRight size={18} />
            Visit Store
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition cursor-pointer"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/70 z-30 lg:hidden"
        />
      )}

      <div className="relative z-10 flex-1 min-w-0">
        <header className="liquid-nav h-[75px] px-5 md:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="lg:hidden text-white/80 cursor-pointer"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={23} />
            </button>

            <span className="text-sm text-white/55">
              Admin / <span className="text-white">{activeItem?.label}</span>
            </span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              aria-label="Search"
              onClick={() => setActiveSection('products')}
              className="text-white/70 hover:text-[#d4af37] transition cursor-pointer"
            >
              <Search size={20} />
            </button>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative text-white/70 hover:text-[#d4af37] transition flex items-center cursor-pointer"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="liquid-emerald absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full text-emerald-200 text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="liquid-gold absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">
                        Notifications
                      </span>
                      <span className="liquid-emerald text-[11px] px-2 py-0.5 text-emerald-200 rounded-full font-semibold">
                        {unreadCount} unread
                      </span>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] text-[#e7c36b] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-white/10">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-xs text-white/50">
                        You&apos;re all caught up. No new orders, enquiries, or low-stock alerts.
                      </div>
                    ) : (
                      notifications.map((notif) => {
                        const isRead = readNotifIds.includes(notif.id);
                        return (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={() => handleNotificationClick(notif)}
                            className={`w-full text-left px-4 py-3.5 hover:bg-white/[0.06] transition flex items-start gap-3 cursor-pointer ${
                              isRead ? 'opacity-60' : 'bg-white/[0.03]'
                            }`}
                          >
                            <span
                              className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                                isRead ? 'bg-white/30' : 'bg-emerald-400'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-white truncate">
                                  {notif.title}
                                </p>
                                <span className="text-[10px] uppercase tracking-wider text-[#e7c36b] shrink-0">
                                  {notif.type}
                                </span>
                              </div>
                              <p className="text-[11px] text-white/60 mt-1 line-clamp-2">
                                {notif.detail}
                              </p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="liquid-gold w-9 h-9 rounded-full flex items-center justify-center text-[#f1d18a] font-semibold">
              A
            </div>
          </div>
        </header>

        <main className="p-5 md:p-8 lg:p-10 max-w-[1600px] mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}