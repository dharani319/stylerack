import React, { useState } from 'react';
import { LogOut, MapPin, Phone, User, X } from 'lucide-react';
import { formatINR } from '../utils/cartEngine';

export interface UserProfile {
  name: string;
  phone: string;
  location: string;
  joinedAt: string;
}

export interface OrderRecord {
  orderNumber: string;
  date: string;
  itemCount: number;
  subtotal: number;
  discountPercent: number;
  totalPaid: number;
}

interface AuthProfileDrawerProps {
  isOpen: boolean;
  user: UserProfile | null;
  orders: OrderRecord[];
  activeDiscount: number;
  onClose: () => void;
  onSaveUser: (profile: UserProfile) => void;
  onLogout: () => void;
  onJumpToSpin: () => void;
}

export function AuthProfileDrawer({
  isOpen,
  user,
  orders,
  activeDiscount,
  onClose,
  onSaveUser,
  onLogout,
  onJumpToSpin,
}: AuthProfileDrawerProps) {
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const showForm = !user || isEditing;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const cleanedPhone = phone.replace(/\D/g, '');
    const trimmedLocation = location.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[0-9]{10}$/.test(cleanedPhone)) {
      setError('Phone number must contain exactly 10 digits.');
      return;
    }
    if (!trimmedLocation || trimmedLocation.length < 2) {
      setError('Please enter your city or delivery location.');
      return;
    }

    setError(null);
    onSaveUser({
      name: trimmedName,
      phone: cleanedPhone,
      location: trimmedLocation,
      joinedAt:
        user?.joinedAt ??
        new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
    });
    setIsEditing(false);
  }

  function startEdit() {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone.replace(/\D/g, '').slice(0, 10));
    setLocation(user.location);
    setError(null);
    setIsEditing(true);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-profile-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
              {showForm ? 'StyleRack Member Access' : 'Your StyleRack Profile'}
            </p>
            <h2
              id="auth-profile-title"
              className="font-display mt-0.5 text-2xl font-semibold text-zinc-950"
            >
              {showForm
                ? user
                  ? 'Update Profile Details'
                  : 'Sign In to Tailor Your Rack'
                : user?.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close login and profile dialog"
            className="flex h-10 w-10 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {showForm ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm leading-relaxed text-zinc-600">
                Enter your details once for faster Pay Now checkout, spin
                reward tracking, and tailored wardrobe delivery across India.
              </p>

              <div>
                <label
                  htmlFor="login-name"
                  className="block text-xs font-semibold text-zinc-700"
                >
                  Full Name
                </label>
                <input
                  id="login-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hema Varshini"
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-phone"
                    className="block text-xs font-semibold text-zinc-700"
                  >
                    Phone Number (10 Digits Only)
                  </label>
                  <span className="text-[11px] font-medium text-zinc-500 tabular-nums">
                    {phone.length}/10 digits
                  </span>
                </div>
                <input
                  id="login-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  placeholder="Enter exactly 10 digits (e.g. 9876543210)"
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 tabular-nums placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-location"
                  className="block text-xs font-semibold text-zinc-700"
                >
                  Location (City, State &amp; PIN)
                </label>
                <input
                  id="login-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Coimbatore, Tamil Nadu - 641004"
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  {user ? 'Save Changes' : 'Sign In & View Profile'}
                </button>
                {user && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="min-h-[44px] rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Saved User Details */}
              <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-zinc-50">
                <div className="flex items-center gap-3 px-4 py-3.5">
                  <User className="h-4 w-4 text-zinc-500 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500">Name</p>
                    <p className="text-sm font-semibold text-zinc-950">
                      {user.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3.5">
                  <Phone className="h-4 w-4 text-zinc-500 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500">Phone Number</p>
                    <p className="text-sm font-semibold text-zinc-950 tabular-nums">
                      {user.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3.5">
                  <MapPin className="h-4 w-4 text-zinc-500 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500">Delivery Location</p>
                    <p className="text-sm font-semibold text-zinc-950">
                      {user.location}
                    </p>
                  </div>
                </div>
              </div>

              {/* Active Spin Discount Card */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4">
                <div>
                  <p className="text-xs font-medium text-zinc-500">
                    Spin Wheel Privilege
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-zinc-950">
                    {activeDiscount > 0
                      ? `${activeDiscount}% OFF locked for your next Pay Now`
                      : '1 spin available before checkout'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToSpin();
                  }}
                  className="min-h-[36px] rounded-md bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  {activeDiscount > 0 ? 'View Wheel' : 'Spin Now'}
                </button>
              </div>

              {/* Order History */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Recent Orders ({orders.length})
                </h3>
                {orders.length === 0 ? (
                  <p className="mt-2 text-sm text-zinc-500">
                    No orders placed yet. Add garments to your bag and click Pay
                    Now to record an order.
                  </p>
                ) : (
                  <ul className="mt-2.5 divide-y divide-zinc-200 rounded-xl border border-zinc-200">
                    {orders.map((ord) => (
                      <li
                        key={ord.orderNumber}
                        className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-zinc-950 tabular-nums">
                            Order #{ord.orderNumber}
                          </p>
                          <p className="text-xs text-zinc-500 tabular-nums">
                            {ord.date} · {ord.itemCount}{' '}
                            {ord.itemCount === 1 ? 'piece' : 'pieces'}
                            {ord.discountPercent > 0
                              ? ` · ${ord.discountPercent}% Spin Discount`
                              : ''}
                          </p>
                        </div>
                        <span className="font-semibold text-[#1D4ED8] tabular-nums">
                          {formatINR(ord.totalPaid)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between border-t border-zinc-200 pt-4">
                <button
                  type="button"
                  onClick={startEdit}
                  className="min-h-[40px] rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-100"
                >
                  Edit Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setName('');
                    setPhone('');
                    setLocation('');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-600 hover:text-red-700"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
