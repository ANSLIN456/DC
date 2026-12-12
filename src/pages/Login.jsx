import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  getIdTokenResult
} from 'firebase/auth';
import { auth } from '../utils/firebase';

export default function Login({ onAuthSuccess, onBack, storeSettings }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegister && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        const result = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        await updateProfile(result.user, {
          displayName: name.trim()
        });

        await result.user.getIdToken(true);
        onAuthSuccess?.(result.user, false);
      } else {
        const result = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        const tokenResult = await getIdTokenResult(result.user, true);
        const isAdmin = tokenResult.claims.admin === true;

        onAuthSuccess?.(result.user, isAdmin);
      }
    } catch (err) {
      const messages = {
        'auth/email-already-in-use': 'This email is already registered.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/invalid-credential': 'Incorrect email or password.',
        'auth/weak-password': 'Please use a stronger password.',
        'auth/user-not-found': 'No account found with this email.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.',
        'auth/network-request-failed': 'Please check your internet connection.'
      };

      setError(messages[err.code] || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-white flex items-center justify-center px-5 py-24">
      <div className="w-full max-w-md liquid-glass rounded-[32px] p-8 sm:p-10">

        <button
          type="button"
          onClick={onBack}
          className="text-xs uppercase tracking-widest text-white/60 hover:text-[#d4af37] transition mb-8 cursor-pointer"
        >
          ← Back
        </button>

        <div className="text-center mb-8">
          <h1 className="text-5xl font-serif tracking-[0.2em] font-bold">
            {brandPrefix}<span className="text-[#d4af37]">.</span>
          </h1>

          <p className="text-[10px] tracking-[0.45em] text-white/55 mt-3 uppercase">
            The Art of Everyday Luxury
          </p>

          <div className="w-14 h-px bg-gradient-to-r from-transparent via-[#d4af37] to-transparent mx-auto mt-6 mb-6" />

          <h2 className="text-3xl font-serif tracking-wide">
            {isRegister ? 'Create Your Account' : 'Welcome Back'}
          </h2>

          <p className="text-sm text-white/60 mt-2">
            {isRegister
              ? `Become a part of the ${brandPrefix}. experience.`
              : 'Sign in to continue your style journey.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {isRegister && (
            <div>
              <label className="block text-xs tracking-widest uppercase text-white/70 mb-2">
                Full Name
              </label>

              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="liquid-input w-full px-4 py-3.5 text-sm placeholder:text-white/35"
              />
            </div>
          )}

          <div>
            <label className="block text-xs tracking-widest uppercase text-white/70 mb-2">
              Email Address
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="liquid-input w-full px-4 py-3.5 text-sm placeholder:text-white/35"
            />
          </div>

          <div>
            <label className="block text-xs tracking-widest uppercase text-white/70 mb-2">
              Password
            </label>

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="liquid-input w-full px-4 py-3.5 text-sm placeholder:text-white/35"
            />
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs tracking-widest uppercase text-white/70 mb-2">
                Confirm Password
              </label>

              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="liquid-input w-full px-4 py-3.5 text-sm placeholder:text-white/35"
              />
            </div>
          )}

          {error && (
            <p className="text-sm text-red-300 border border-red-800/70 bg-red-950/40 p-3 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black py-4 text-xs font-bold tracking-[0.25em] hover:brightness-110 transition duration-300 disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? 'PLEASE WAIT...'
              : isRegister
                ? 'CREATE ACCOUNT'
                : 'SIGN IN'}
          </button>
        </form>

        <div className="text-center mt-8 text-sm text-white/60">
          {isRegister
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="ml-2 text-[#d4af37] font-semibold hover:text-white transition cursor-pointer"
          >
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </div>

        <p className="text-center text-[10px] tracking-[0.3em] text-white/40 mt-10">
          {brandPrefix}. ATELIER — DEFINE YOUR STYLE
        </p>
      </div>
    </div>
  );
}