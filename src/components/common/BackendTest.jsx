
import React, { useState } from 'react';
import { getMyProfile } from '../../utils/authApi';

export default function BackendTest() {
  const [loading, setLoading] = useState(false);

  async function testBackendConnection() {
    setLoading(true);

    try {
      const result = await getMyProfile();

      console.log('Authenticated user:', result);

      alert('Firebase + FastAPI connection successful!');
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={testBackendConnection}
      disabled={loading}
      className="bg-[#d4af37] text-black px-6 py-3
        font-semibold disabled:opacity-50"
    >
      {loading ? 'Testing...' : 'Test Backend Connection'}
    </button>
  );
}
