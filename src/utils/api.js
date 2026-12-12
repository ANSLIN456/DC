
import { auth } from './firebase';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:8000';

export async function authenticatedRequest(
  endpoint,
  options = {}
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Please login first.');
  }

  const token = await user.getIdToken();

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || 'API request failed'
    );
  }

  return data;
}
