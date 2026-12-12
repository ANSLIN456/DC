import React, { useState } from 'react';
import { Loader2, CheckCircle2, Send } from 'lucide-react';
import Modal from './Modal';
import { submitEnquiry } from '../../utils/storeApi';

export default function Footer({ onNavigate, storeSettings }) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    email: '',
    subject: 'Product / Order Enquiry',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');

  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';
  const displayStoreName = `${brandPrefix}.`;
  const supportEmail = storeSettings?.supportEmail || 'support@dcatelier.in';
  const supportPhone = storeSettings?.supportPhone || '+91 98765 43210';

  const handleOpenEnquiry = (e, defaultSubject = 'General Enquiry') => {
    e?.preventDefault();
    setSentSuccess(false);
    setEnquiryError('');
    setEnquiryForm((prev) => ({ ...prev, subject: defaultSubject }));
    setEnquiryOpen(true);
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryError('');

    if (!enquiryForm.name.trim() || !enquiryForm.email.trim() || !enquiryForm.message.trim()) {
      setEnquiryError('Please complete all required fields.');
      return;
    }

    try {
      setSending(true);
      await submitEnquiry({
        name: enquiryForm.name.trim(),
        email: enquiryForm.email.trim(),
        subject: enquiryForm.subject.trim() || 'General Enquiry',
        message: enquiryForm.message.trim(),
      });

      setSentSuccess(true);
      setEnquiryForm({
        name: '',
        email: '',
        subject: 'General Enquiry',
        message: '',
      });
    } catch (err) {
      setEnquiryError(err.message || 'Unable to send your message right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <footer className="relative z-10 px-4 sm:px-6 lg:px-16 pb-10 pt-6">
        <div className="liquid-glass max-w-7xl mx-auto rounded-[32px] py-14 px-6 sm:px-10 text-white/75">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="space-y-4">
              <div className="font-serif text-2xl font-extrabold tracking-[0.25em] text-white">
                {brandPrefix}
                <span className="text-[#d4af37]">.</span>
              </div>
              <p className="text-sm font-light leading-relaxed text-white/70">
                Redefining modern luxury streetwear through fluid design, premium comfort, and uncompromised craftsmanship.
              </p>
              <div className="liquid-emerald inline-block px-3.5 py-2 rounded-2xl text-xs text-emerald-200/90 space-y-1">
                <p>{supportEmail}</p>
                <p>{supportPhone}</p>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[#f3e5ab] text-xs tracking-[0.2em] uppercase font-semibold">
                Navigation
              </h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    onClick={() => onNavigate('home')}
                    className="hover:text-[#d4af37] transition-colors cursor-pointer"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('collections', 'ALL')}
                    className="hover:text-[#d4af37] transition-colors cursor-pointer"
                  >
                    Collections
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('my-orders')}
                    className="hover:text-[#d4af37] transition-colors cursor-pointer"
                  >
                    Track Order
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('about')}
                    className="hover:text-[#d4af37] transition-colors cursor-pointer"
                  >
                    About Us
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-[#f3e5ab] text-xs tracking-[0.2em] uppercase font-semibold">
                Customer Care
              </h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={(e) => handleOpenEnquiry(e, 'Shipping & Returns')}
                    className="hover:text-[#d4af37] transition-colors cursor-pointer"
                  >
                    Shipping & Returns
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('my-orders')}
                    className="hover:text-[#d4af37] transition-colors cursor-pointer"
                  >
                    My Orders
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={(e) => handleOpenEnquiry(e, 'Size & Fit Assistance')}
                    className="hover:text-[#d4af37] transition-colors cursor-pointer"
                  >
                    Size & Fit Help
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={(e) => handleOpenEnquiry(e, 'Customer Enquiry')}
                    className="text-emerald-300 hover:text-[#d4af37] transition-colors cursor-pointer font-medium"
                  >
                    Contact / Send Enquiry
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-[#f3e5ab] text-xs tracking-[0.2em] uppercase font-semibold">
                Client Concierge
              </h4>
              <p className="text-sm font-light text-white/70">
                Have a question about sizing, custom orders, or delivery? Reach our team directly.
              </p>
              <button
                type="button"
                onClick={(e) => handleOpenEnquiry(e, 'Client Concierge Enquiry')}
                className="w-full rounded-2xl bg-gradient-to-r from-[#d4af37] via-[#f1d18a] to-[#b38728] text-black px-5 py-3 text-xs font-bold tracking-wider uppercase hover:brightness-110 transition cursor-pointer"
              >
                Send an Enquiry
              </button>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 text-xs flex flex-col md:flex-row justify-between items-center text-white/50">
            <p>&copy; {new Date().getFullYear()} {displayStoreName} All Rights Reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <button
                type="button"
                onClick={(e) => handleOpenEnquiry(e, 'Privacy & Data Request')}
                className="hover:text-[#f3e5ab]"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={(e) => handleOpenEnquiry(e, 'Terms of Service Enquiry')}
                className="hover:text-[#f3e5ab]"
              >
                Terms of Service
              </button>
            </div>
          </div>
        </div>
      </footer>

      <Modal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        title={`${displayStoreName} Client Concierge`}
        size="md"
      >
        {sentSuccess ? (
          <div className="py-6 text-center space-y-4">
            <CheckCircle2 size={44} className="text-emerald-400 mx-auto" />
            <h3 className="font-serif text-xl text-white">
              Enquiry Received
            </h3>
            <p className="text-sm text-white/65">
              Thank you for reaching out. Our team will respond to your email shortly.
            </p>
            <button
              type="button"
              onClick={() => setEnquiryOpen(false)}
              className="mt-2 px-6 py-2.5 rounded-xl bg-[#d4af37] text-black text-xs font-bold uppercase tracking-widest"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleEnquirySubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-white/60 mb-1.5">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={enquiryForm.name}
                onChange={(e) =>
                  setEnquiryForm({ ...enquiryForm, name: e.target.value })
                }
                placeholder="Enter your full name"
                className="liquid-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-white/60 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={enquiryForm.email}
                onChange={(e) =>
                  setEnquiryForm({ ...enquiryForm, email: e.target.value })
                }
                placeholder="you@example.com"
                className="liquid-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-white/60 mb-1.5">
                Subject
              </label>
              <input
                type="text"
                value={enquiryForm.subject}
                onChange={(e) =>
                  setEnquiryForm({ ...enquiryForm, subject: e.target.value })
                }
                className="liquid-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-white/60 mb-1.5">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={enquiryForm.message}
                onChange={(e) =>
                  setEnquiryForm({ ...enquiryForm, message: e.target.value })
                }
                placeholder="How can we assist you?"
                className="liquid-input w-full px-3.5 py-2.5 text-sm resize-y"
              />
            </div>

            {enquiryError && (
              <p className="text-xs text-red-400">{enquiryError}</p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="w-full py-3 rounded-xl bg-[#d4af37] text-black text-xs font-bold uppercase tracking-[0.2em] hover:bg-white transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {sending ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Send size={15} />
              )}
              {sending ? 'Sending...' : 'Send Enquiry'}
            </button>
          </form>
        )}
      </Modal>
    </>
  );
}