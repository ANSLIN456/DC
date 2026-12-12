
import { authenticatedRequest } from './api';
import { auth } from './firebase';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '');

// --------------------------------------------------
// GET ALL PRODUCTS
// --------------------------------------------------

export async function getProducts() {
  const response = await fetch(`${API_BASE_URL}/api/products/`);

  if (!response.ok) {
    throw new Error('Unable to load products.');
  }

  const data = await response.json();
  return data.products || [];
}

// --------------------------------------------------
// GET SINGLE PRODUCT
// --------------------------------------------------

export async function getProduct(productId) {
  const response = await fetch(
    `${API_BASE_URL}/api/products/${encodeURIComponent(productId)}`
  );

  if (!response.ok) {
    throw new Error('Unable to load product.');
  }

  const data = await response.json();
  return data.product;
}

// --------------------------------------------------
// UPLOAD IMAGE TO FASTAPI STATIC/UPLOADS
// --------------------------------------------------

export async function uploadProductImage(file) {
  if (!file) {
    throw new Error('Please select an image.');
  }

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only JPG, PNG and WEBP images are allowed.');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be 5 MB or smaller.');
  }

  const user = auth.currentUser;

  if (!user) {
    throw new Error('Please log in as admin before uploading images.');
  }

  const token = await user.getIdToken();

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(
    `${API_BASE_URL}/api/products/upload-image`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || 'Unable to upload product image.'
    );
  }

  if (!data.image_url) {
    throw new Error('No image URL was returned by the backend.');
  }

  return data.image_url;
}

// --------------------------------------------------
// CREATE PRODUCT
// --------------------------------------------------

export async function createProduct(productData) {
  return authenticatedRequest('/api/products/', {
    method: 'POST',
    body: JSON.stringify(productData)
  });
}

// --------------------------------------------------
// UPDATE PRODUCT
// --------------------------------------------------

export async function updateProduct(productId, productData) {
  return authenticatedRequest(
    `/api/products/${encodeURIComponent(productId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(productData)
    }
  );
}

// --------------------------------------------------
// DELETE PRODUCT
// --------------------------------------------------

export async function deleteProduct(productId) {
  return authenticatedRequest(
    `/api/products/${encodeURIComponent(productId)}`,
    {
      method: 'DELETE'
    }
  );
}
