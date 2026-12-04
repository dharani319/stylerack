import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Globe,
  Minus,
  Plus,
  RotateCw,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  CATALOG_ITEMS,
  CatalogItem,
  CountryId,
  DEPARTMENT_META,
  DepartmentId,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  SUBCATEGORIES_BY_DEPARTMENT,
  TRADITIONAL_COUNTRIES,
  TRADITIONAL_OUTFITS_BY_COUNTRY,
  TraditionalOutfit,
} from './data/collections';
import {
  addItemToCartArray,
  calculateCartSummary,
  CartEntry,
  CartProduct,
  formatINR,
  removeItemFromCartArray,
  stepCartItemQuantity,
  syncRealTimeCartDOM,
} from './utils/cartEngine';
import { SpinWheelSection } from './components/SpinWheelSection';
import { AmbientAtelierBackground } from './components/AmbientAtelierBackground';
import {
  AuthProfileDrawer,
  OrderRecord,
  UserProfile,
} from './components/AuthProfileDrawer';

type SortMode = 'featured' | 'price-asc' | 'price-desc';

interface QuickViewTarget {
  id: string;
  name: string;
  categoryLabel: string;
  material: string;
  price: number;
  slogan: string;
  description: string;
  detailPrimaryLabel: string;
  detailPrimaryValue: string;
  detailSecondaryLabel?: string;
  detailSecondaryValue?: string;
  sizes: string[];
  image: string;
  alt: string;
}

const CRAFTSMANSHIP_PILLARS = [
  {
    index: '01.',
    title: 'Tailored For Every Generation',
    detail:
      'Dedicated studio collections for Women, Men, and Kids—each cut for effortless comfort, crisp structure, and camera-ready polish.',
  },
  {
    index: '02.',
    title: 'Global Heritage Textiles',
    detail:
      'From South Indian Kanjeevaram sarees and Langa Voni half sarees to Kyoto silk kimonos, Scottish tartans, and Moroccan sfifa kaftans.',
  },
  {
    index: '03.',
    title: 'Fair Atelier Pricing in ₹',
    detail:
      'Transparent Indian Rupee pricing paired with our one-spin-before-checkout wheel rewards every order with 5% to 25% off at Pay Now.',
  },
];

function GarmentFallback({ title }: { title: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-zinc-100 p-6 text-center text-zinc-500">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="mb-3 h-10 w-10 text-zinc-400"
        aria-hidden="true"
      >
        <path
          d="M32 14a4 4 0 1 0-4-4c0 1.8 1.2 3.3 2.9 3.8L32 18l22 14.5a2 2 0 0 1-.1 3.4l-5.9 2.6V52H16V38.5l-5.9-2.6a2 2 0 0 1-.1-3.4L32 18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-xs font-medium text-zinc-600">{title}</span>
    </div>
  );
}

function readStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem('stylerack_user');
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

function readStoredOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem('stylerack_orders');
    return raw ? (JSON.parse(raw) as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

function readStoredDiscount(): number {
  try {
    const raw = localStorage.getItem('stylerack_discount');
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function readStoredHasSpun(): boolean {
  try {
    return localStorage.getItem('stylerack_has_spun') === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  // JavaScript array backing the shopping bag state
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [activeDepartment, setActiveDepartment] =
    useState<DepartmentId>('women');
  const [activeSubCategory, setActiveSubCategory] =
    useState<string>("All Women's");
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [selectedCountry, setSelectedCountry] = useState<CountryId | null>(null);

  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(
    () => {
      const initial: Record<string, string> = {};
      CATALOG_ITEMS.forEach((item) => {
        initial[item.id] = item.sizes.includes('M') ? 'M' : item.sizes[0];
      });
      Object.values(TRADITIONAL_OUTFITS_BY_COUNTRY)
        .flat()
        .forEach((outfit) => {
          initial[outfit.id] = outfit.sizes[0];
        });
      return initial;
    }
  );

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [heroLookIndex, setHeroLookIndex] = useState<number>(0);

  // Spin Wheel Discount (strict 1 spin before checkout), Login & Profile state
  const [spinDiscount, setSpinDiscount] = useState<number>(readStoredDiscount);
  const [hasSpunBeforeCheckout, setHasSpunBeforeCheckout] =
    useState<boolean>(readStoredHasSpun);
  const [user, setUser] = useState<UserProfile | null>(readStoredUser);
  const [orders, setOrders] = useState<OrderRecord[]>(readStoredOrders);

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [quickViewItem, setQuickViewItem] = useState<QuickViewTarget | null>(
    null
  );
  const [quickViewSize, setQuickViewSize] = useState<string>('M');

  // Checkout details inside Bag Drawer (auto-synced with logged-in user)
  const [checkoutName, setCheckoutName] = useState(user?.name ?? '');
  const [checkoutPhone, setCheckoutPhone] = useState(
    user?.phone ? user.phone.replace(/\D/g, '').slice(0, 10) : ''
  );
  const [checkoutLocation, setCheckoutLocation] = useState(
    user?.location ?? ''
  );
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    subtotal: number;
    discountPercent: number;
    discountAmount: number;
    totalPaid: number;
    itemCount: number;
    name: string;
  } | null>(null);

  const heroFeaturedLooks = useMemo(
    () => [
      {
        id: 'hero-half-saree',
        name: 'Peacock & Crimson Silk Half Saree',
        category: "Women's · Half Saree",
        price: 5499,
        image: '/src/assets/images/women_half_saree_lehenga_1796397419012.jpg',
        alt: 'Indian woman wearing a South Indian crimson and peacock-blue silk half saree.',
      },
      {
        id: 'hero-men-blazer',
        name: 'Charcoal Tailored Wool Blazer',
        category: "Men's · Blazers",
        price: 4999,
        image: '/src/assets/images/men_charcoal_blazer_trousers_1796397420230.jpg',
        alt: 'Man wearing a charcoal wool blazer over a crisp white tee and trousers.',
      },
      {
        id: 'hero-kids-girl',
        name: 'Cobalt Floral Embroidered Party Frock',
        category: "Kids' · Girls' Frocks",
        price: 1799,
        image: '/src/assets/images/kids_girls_festive_frock_1796397420771.jpg',
        alt: 'Young girl wearing a cobalt-blue and ivory floral-embroidered party frock.',
      },
      {
        id: 'hero-crop-top',
        name: 'Ivory Square-Neck Ribbed Crop Top',
        category: "Women's · Crop Top",
        price: 1299,
        image: '/src/assets/images/rack_sculpted_crop_top_1796395088409.jpg',
        alt: 'Woman wearing an ivory square-neck ribbed cotton crop top.',
      },
    ],
    []
  );
  const activeHeroLook = heroFeaturedLooks[heroLookIndex];

  const currentDepartmentMeta = useMemo(
    () => DEPARTMENT_META.find((d) => d.id === activeDepartment)!,
    [activeDepartment]
  );

  const visibleDepartmentItems = useMemo(() => {
    if (activeDepartment === 'traditional') return [];
    let list = CATALOG_ITEMS.filter(
      (item) => item.department === activeDepartment
    );
    if (!activeSubCategory.startsWith('All ')) {
      list = list.filter((item) => item.subCategory === activeSubCategory);
    }
    if (sortMode === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortMode === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeDepartment, activeSubCategory, sortMode]);

  const activeTraditionalList = useMemo(() => {
    if (!selectedCountry) return [];
    const base = TRADITIONAL_OUTFITS_BY_COUNTRY[selectedCountry];
    if (sortMode === 'price-asc') {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortMode === 'price-desc') {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [selectedCountry, sortMode]);

  const cartSummary = useMemo(
    () =>
      calculateCartSummary(
        cart,
        FREE_SHIPPING_THRESHOLD,
        STANDARD_SHIPPING_FEE,
        spinDiscount
      ),
    [cart, spinDiscount]
  );

  // Sync live JS array totals directly to DOM elements & document.title
  useEffect(() => {
    syncRealTimeCartDOM(cartSummary);
  }, [cartSummary]);

  useEffect(() => {
    if (user) {
      setCheckoutName(user.name);
      setCheckoutPhone(user.phone.replace(/\D/g, '').slice(0, 10));
      setCheckoutLocation(user.location);
    }
  }, [user]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsBagOpen(false);
        setIsAuthOpen(false);
        setQuickViewItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  function handleSelectDepartment(dept: DepartmentId) {
    setActiveDepartment(dept);
    if (dept !== 'traditional') {
      setActiveSubCategory(SUBCATEGORIES_BY_DEPARTMENT[dept][0]);
    }
  }

  function handleJumpToDepartment(dept: DepartmentId) {
    handleSelectDepartment(dept);
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleSelectSize(itemId: string, size: string) {
    setSelectedSizes((prev) => ({ ...prev, [itemId]: size }));
  }

  function handleAddProductToCart(product: CartProduct, chosenSize: string) {
    setCart((prevCart) => addItemToCartArray(prevCart, product, chosenSize));
    setConfirmedOrder(null);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) =>
        current === product.id ? null : current
      );
    }, 1400);
  }

  function handleStepQuantity(key: string, delta: number) {
    setCart((prevCart) => stepCartItemQuantity(prevCart, key, delta));
  }

  function handleRemoveEntry(key: string) {
    setCart((prevCart) => removeItemFromCartArray(prevCart, key));
  }

  function handleOpenCatalogQuickView(item: CatalogItem) {
    setQuickViewItem({
      id: item.id,
      name: item.name,
      categoryLabel: `${item.department.toUpperCase()} · ${item.subCategory}`,
      material: item.material,
      price: item.price,
      slogan: item.slogan,
      description: item.description,
      detailPrimaryLabel: 'Fit',
      detailPrimaryValue: item.fitNote,
      detailSecondaryLabel: 'Care',
      detailSecondaryValue: item.careNote,
      sizes: item.sizes,
      image: item.image,
      alt: item.alt,
    });
    setQuickViewSize(selectedSizes[item.id] ?? item.sizes[0]);
  }

  function handleOpenTraditionalQuickView(outfit: TraditionalOutfit) {
    setQuickViewItem({
      id: outfit.id,
      name: outfit.name,
      categoryLabel: `Traditional · ${outfit.countryName}`,
      material: outfit.material,
      price: outfit.price,
      slogan: outfit.slogan,
      description: outfit.description,
      detailPrimaryLabel: 'Heritage',
      detailPrimaryValue: outfit.culturalNote,
      sizes: outfit.sizes,
      image: outfit.image,
      alt: outfit.alt,
    });
    setQuickViewSize(selectedSizes[outfit.id] ?? outfit.sizes[0]);
  }

  function handleUnlockDiscount(percent: number) {
    setSpinDiscount(percent);
    setHasSpunBeforeCheckout(true);
    try {
      localStorage.setItem('stylerack_discount', String(percent));
      localStorage.setItem('stylerack_has_spun', 'true');
    } catch {
      // Ignore storage quota errors
    }
  }

  function handleSaveUser(profile: UserProfile) {
    setUser(profile);
    try {
      localStorage.setItem('stylerack_user', JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }

  function handleLogout() {
    setUser(null);
    setCheckoutName('');
    setCheckoutPhone('');
    setCheckoutLocation('');
    try {
      localStorage.removeItem('stylerack_user');
    } catch {
      // Ignore storage quota errors
    }
  }

  function handlePayNow(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    const trimmedName = checkoutName.trim();
    const cleanedPhone = checkoutPhone.replace(/\D/g, '');
    const trimmedLocation = checkoutLocation.trim();

    if (!trimmedName || !cleanedPhone || !trimmedLocation) {
      setCheckoutError(
        'Please enter your name, 10-digit phone number, and delivery location to complete Pay Now.'
      );
      return;
    }

    if (!/^[0-9]{10}$/.test(cleanedPhone)) {
      setCheckoutError('Phone number must contain exactly 10 digits.');
      return;
    }

    setCheckoutError(null);

    if (!user) {
      handleSaveUser({
        name: trimmedName,
        phone: cleanedPhone,
        location: trimmedLocation,
        joinedAt: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      });
    }

    const orderNumber = `SR-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: OrderRecord = {
      orderNumber,
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      itemCount: cartSummary.totalItems,
      subtotal: cartSummary.subtotal,
      discountPercent: cartSummary.discountPercent,
      totalPaid: cartSummary.finalPayable,
    };

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    try {
      localStorage.setItem('stylerack_orders', JSON.stringify(updatedOrders));
    } catch {
      // Ignore storage quota errors
    }

    setConfirmedOrder({
      orderNumber,
      subtotal: cartSummary.subtotal,
      discountPercent: cartSummary.discountPercent,
      discountAmount: cartSummary.discountAmount,
      totalPaid: cartSummary.finalPayable,
      itemCount: cartSummary.totalItems,
      name: trimmedName,
    });

    setCart([]);
    setSpinDiscount(0);
    setHasSpunBeforeCheckout(false);
    try {
      localStorage.removeItem('stylerack_discount');
      localStorage.setItem('stylerack_has_spun', 'false');
    } catch {
      // Ignore storage quota errors
    }
  }

  const freeShippingRemaining = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - cartSummary.subtotal
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((cartSummary.subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div id="top" className="relative min-h-screen bg-[#FAFAFA] text-zinc-950">
      <AmbientAtelierBackground />
      <div className="relative z-10">
        {/* Top Bar: Strict 3-Zone Contract */}
        <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFA]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-tight text-zinc-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            StyleRack
          </a>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600"
          >
            <button
              type="button"
              onClick={() => handleJumpToDepartment('women')}
              className="stylerack-nav-link hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Women&apos;s
            </button>
            <button
              type="button"
              onClick={() => handleJumpToDepartment('men')}
              className="stylerack-nav-link hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Men&apos;s
            </button>
            <button
              type="button"
              onClick={() => handleJumpToDepartment('kids')}
              className="stylerack-nav-link hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Kids&apos;
            </button>
            <button
              type="button"
              onClick={() => handleJumpToDepartment('traditional')}
              className="stylerack-nav-link hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Traditional
            </button>
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="stylerack-nav-link inline-flex items-center gap-1.5 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{user ? 'Profile' : 'Login'}</span>
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action with Live DOM Cart Readout in INR */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              aria-label={user ? 'Open Profile' : 'Sign In'}
              className="inline-flex md:hidden min-h-[40px] items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-950 whitespace-nowrap shrink-0"
            >
              {user ? 'Profile' : 'Login'}
            </button>

            <button
              type="button"
              id="header-cart-button"
              onClick={() => setIsBagOpen(true)}
              aria-label={`Open shopping bag, ${cartSummary.totalItems} items, total ${formatINR(cartSummary.discountedSubtotal)}`}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#1D4ED8] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Bag (
                <span id="dom-cart-count" className="tabular-nums">
                  {cartSummary.totalItems}
                </span>
                )
              </span>
              <span aria-hidden="true" className="text-zinc-400">
                ·
              </span>
              <span id="dom-cart-total" className="tabular-nums">
                {formatINR(
                  spinDiscount > 0
                    ? cartSummary.discountedSubtotal
                    : cartSummary.subtotal
                )}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Section 1: Storefront Hero */}
        <section id="lookbook" className="bg-transparent">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-stretch gap-10 px-6 py-12 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
            {/* Left Editorial Copy & Department Shortcuts */}
            <div className="flex flex-col justify-between lg:col-span-7 lg:py-4">
              <div>
                <p className="text-xs font-medium tracking-widest uppercase text-zinc-500">
                  Women · Men · Kids · World Heritage · Priced in ₹
                </p>

                <h1 className="font-display mt-4 max-w-xl text-[clamp(2.35rem,4.3vw,3.75rem)] leading-[1.08] font-semibold tracking-tight text-zinc-950 [text-wrap:balance]">
                  Crafted in Form.{' '}
                  <span className="italic font-medium text-[#1D4ED8]">
                    Tailored for Everyone.
                  </span>
                </h1>

                <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-600">
                  Style that speaks before you do. Switch effortlessly between
                  Women&apos;s Sarees, Half Sarees, Crop Tops &amp; Jeans,
                  Men&apos;s Blazers &amp; Shirts, Kids&apos; Festive Wear, and
                  Country Traditional Outfits.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleJumpToDepartment('women')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#1E40AF] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                  >
                    <span>Shop Collections</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleJumpToDepartment('traditional')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:border-zinc-950 whitespace-nowrap shrink-0"
                  >
                    <Globe className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                    <span>Traditional Outfits</span>
                  </button>

                  <a
                    href="#spin-wheel"
                    className="inline-flex min-h-[44px] items-center gap-1.5 px-2 py-2 text-sm font-semibold text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8] whitespace-nowrap shrink-0"
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {hasSpunBeforeCheckout && spinDiscount > 0
                        ? `${spinDiscount}% Off Locked`
                        : 'Spin Once & Save'}
                    </span>
                  </a>
                </div>
              </div>

              {/* Clean unboxed editorial metadata strip */}
              <div className="mt-12 border-t border-zinc-200 pt-6">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-zinc-600">
                  <span>Women&apos;s, Men&apos;s &amp; Kids&apos; Edits</span>
                  <span aria-hidden="true" className="text-zinc-300">
                    ·
                  </span>
                  <span>1 Spin Before Checkout</span>
                  <span aria-hidden="true" className="text-zinc-300">
                    ·
                  </span>
                  <span>Free Delivery Over ₹1,999</span>
                </div>
              </div>
            </div>

            {/* Right Framed Lookbook Spotlight Figure */}
            <div className="lg:col-span-5">
              <figure className="group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-xs">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 lg:aspect-auto lg:flex-1">
                  {failedImages[activeHeroLook.id] ? (
                    <GarmentFallback title={activeHeroLook.name} />
                  ) : (
                    <img
                      key={activeHeroLook.id}
                      src={activeHeroLook.image}
                      alt={activeHeroLook.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [activeHeroLook.id]: true,
                        }))
                      }
                      className="stylerack-look-enter h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                </div>

                <figcaption className="flex items-center justify-between gap-4 border-t border-zinc-200/80 bg-white px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-500">
                      Look 0{heroLookIndex + 1} · {activeHeroLook.category} ·{' '}
                      <span className="font-semibold text-zinc-950 tabular-nums">
                        {formatINR(activeHeroLook.price)}
                      </span>
                    </p>
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {activeHeroLook.name}
                    </p>
                  </div>

                  <div
                    className="flex items-center gap-1 shrink-0"
                    role="group"
                    aria-label="Switch featured look"
                  >
                    {heroFeaturedLooks.map((look, idx) => (
                      <button
                        key={look.id}
                        type="button"
                        onClick={() => setHeroLookIndex(idx)}
                        aria-label={`Show look ${idx + 1}: ${look.name}`}
                        className={`h-8 w-8 rounded-md text-xs font-semibold tabular-nums transition-colors ${
                          heroLookIndex === idx
                            ? 'bg-zinc-950 text-white'
                            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-950'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Continuous Animated Editorial Slogan Marquee */}
          <div className="stylerack-marquee-wrapper overflow-hidden border-y border-zinc-900 bg-zinc-950 text-white">
            <div className="stylerack-marquee-track py-3.5 text-xs font-medium tracking-wide text-zinc-200">
              {[0, 1].map((dup) => (
                <div
                  key={dup}
                  aria-hidden={dup === 1}
                  className="flex items-center gap-8 pr-8 whitespace-nowrap shrink-0"
                >
                  <span className="font-display text-sm italic text-white">
                    “Wear the Silence. Own the Room.”
                  </span>
                  <span className="text-zinc-500" aria-hidden="true">
                    /
                  </span>
                  <span>Curated for Women, Men &amp; Kids</span>
                  <span className="text-zinc-500" aria-hidden="true">
                    /
                  </span>
                  <span className="font-display text-sm italic text-blue-200">
                    “Style That Speaks Before You Do.”
                  </span>
                  <span className="text-zinc-500" aria-hidden="true">
                    /
                  </span>
                  <span>Spin Once Before Pay Now for Instant ₹ Savings</span>
                  <span className="text-zinc-500" aria-hidden="true">
                    /
                  </span>
                  <span>Heritage Attire from India, Japan, Scotland &amp; Morocco</span>
                  <span className="text-zinc-500" aria-hidden="true">
                    /
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Main Departments (Women's, Men's, Kids', Traditional) & Dynamic Sub-Categories */}
        <section
          id="collections"
          className="mx-auto max-w-[1200px] px-6 py-14 lg:px-8 lg:py-20"
        >
          {/* Main Department Selection Cards */}
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-zinc-500">
                Select Department
              </p>
              <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-zinc-950 [text-wrap:balance]">
                {currentDepartmentMeta.label}
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                {currentDepartmentMeta.subtitle}
              </p>
            </div>

            {/* Price Sort Control */}
            <div className="flex items-center gap-2.5 self-start md:self-auto">
              <label
                htmlFor="sort-collections"
                className="text-xs font-medium text-zinc-500 whitespace-nowrap"
              >
                Sort by
              </label>
              <select
                id="sort-collections"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="min-h-[38px] rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="featured">Curated Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* 4 Main Department Buttons (Women's Wear | Men's Wear | Kids' Wear | Traditional Outfit) */}
          <div
            role="tablist"
            aria-label="Main clothing departments"
            className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {DEPARTMENT_META.map((dept) => {
              const isSelected = activeDepartment === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectDepartment(dept.id)}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                    isSelected
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-sm'
                      : 'border-zinc-200 bg-white text-zinc-950 hover:border-zinc-400'
                  }`}
                >
                  <span className="font-display text-xl font-semibold">
                    {dept.label}
                  </span>
                  <span
                    className={`mt-1 text-xs leading-relaxed ${
                      isSelected ? 'text-blue-50' : 'text-zinc-500'
                    }`}
                  >
                    {dept.subtitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Sub-Categories for Selected Department (Women's / Men's / Kids') */}
          {activeDepartment !== 'traditional' && (
            <div
              role="tablist"
              aria-label={`${currentDepartmentMeta.label} subcategories`}
              className="mt-5 flex flex-wrap items-center gap-1.5 rounded-xl border border-zinc-200/80 bg-zinc-100 p-1.5"
            >
              {SUBCATEGORIES_BY_DEPARTMENT[activeDepartment].map((subCat) => {
                const isActive = activeSubCategory === subCat;
                const count = subCat.startsWith('All ')
                  ? CATALOG_ITEMS.filter(
                      (i) => i.department === activeDepartment
                    ).length
                  : CATALOG_ITEMS.filter(
                      (i) =>
                        i.department === activeDepartment &&
                        i.subCategory === subCat
                    ).length;

                return (
                  <button
                    key={subCat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSubCategory(subCat)}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                      isActive
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {subCat} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {/* Real-Time Cart & Spin Discount Status Bar */}
          <div
            aria-live="polite"
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white px-5 py-3.5"
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-700">
              <span className="font-semibold text-zinc-950">
                Real-Time Bag Total
              </span>
              <span aria-hidden="true" className="text-zinc-300">
                ·
              </span>
              <span className="tabular-nums">
                <strong className="font-semibold text-zinc-950">
                  {cartSummary.totalItems}
                </strong>{' '}
                {cartSummary.totalItems === 1 ? 'piece' : 'pieces'}
              </span>
              <span aria-hidden="true" className="text-zinc-300">
                ·
              </span>
              <span className="tabular-nums">
                Bill:{' '}
                <strong className="font-semibold text-zinc-950">
                  {formatINR(cartSummary.subtotal)}
                </strong>
              </span>
              {spinDiscount > 0 && (
                <>
                  <span aria-hidden="true" className="text-zinc-300">
                    ·
                  </span>
                  <span className="font-semibold text-[#1D4ED8] tabular-nums">
                    {spinDiscount}% Spin Discount → Pay{' '}
                    {formatINR(cartSummary.finalPayable)}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-4">
              {!hasSpunBeforeCheckout && (
                <a
                  href="#spin-wheel"
                  className="text-xs font-semibold text-[#1D4ED8] underline decoration-[#1D4ED8]/30 underline-offset-4 hover:decoration-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  Spin Once for Discount
                </a>
              )}
              <button
                type="button"
                onClick={() => setIsBagOpen(true)}
                className="text-xs font-semibold text-zinc-950 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                {cartSummary.totalItems > 0 ? 'Go to Pay Now' : 'Open Bag'}
              </button>
            </div>
          </div>

          {/* Traditional Outfit Country Selection & Showcase */}
          {activeDepartment === 'traditional' ? (
            <div className="mt-8 space-y-8">
              <div className="rounded-xl border border-zinc-200 bg-white p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-950">
                      Select a Country to View Its Traditional Outfits
                    </h3>
                    <p className="mt-0.5 text-sm text-zinc-600">
                      Click any heritage nation below to display its authentic
                      traditional ensembles in Indian Rupees.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-zinc-500 whitespace-nowrap">
                    4 Heritage Countries
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {TRADITIONAL_COUNTRIES.map((country) => {
                    const isSelected = selectedCountry === country.id;
                    return (
                      <button
                        key={country.id}
                        type="button"
                        onClick={() => setSelectedCountry(country.id)}
                        aria-pressed={isSelected}
                        className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                          isSelected
                            ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-sm'
                            : 'border-zinc-200 bg-zinc-50/70 text-zinc-950 hover:border-zinc-400 hover:bg-white'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="font-display text-xl font-semibold">
                            {country.name}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              isSelected ? 'text-blue-100' : 'text-zinc-500'
                            }`}
                          >
                            {country.region}
                          </span>
                        </div>
                        <p
                          className={`mt-1.5 text-xs font-semibold ${
                            isSelected ? 'text-white' : 'text-[#1D4ED8]'
                          }`}
                        >
                          {country.heritageLabel}
                        </p>
                        <p
                          className={`mt-1 text-xs leading-relaxed ${
                            isSelected ? 'text-blue-50' : 'text-zinc-600'
                          }`}
                        >
                          {country.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedCountry ? (
                <div>
                  <div className="mb-5 flex items-baseline justify-between border-b border-zinc-200 pb-3">
                    <h3 className="font-display text-2xl font-semibold text-zinc-950">
                      {
                        TRADITIONAL_COUNTRIES.find(
                          (c) => c.id === selectedCountry
                        )?.name
                      }{' '}
                      Traditional Collection
                    </h3>
                    <span className="text-xs font-medium text-zinc-500 tabular-nums">
                      Showing {activeTraditionalList.length}{' '}
                      {activeTraditionalList.length === 1
                        ? 'outfit'
                        : 'outfits'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {activeTraditionalList.map((outfit) => {
                      const currentSize =
                        selectedSizes[outfit.id] ?? outfit.sizes[0];
                      const isJustAdded = recentlyAddedId === outfit.id;

                      return (
                        <figure
                          key={outfit.id}
                          className="stylerack-figure group flex flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white"
                        >
                          <div className="stylerack-figure-media relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenTraditionalQuickView(outfit)
                              }
                              aria-label={`Inspect ${outfit.name}`}
                              className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1D4ED8]"
                            >
                              {failedImages[outfit.id] ? (
                                <GarmentFallback title={outfit.name} />
                              ) : (
                                <img
                                  src={outfit.image}
                                  alt={outfit.alt}
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setFailedImages((prev) => ({
                                      ...prev,
                                      [outfit.id]: true,
                                    }))
                                  }
                                  className="h-full w-full object-cover object-top"
                                />
                              )}
                            </button>

                            <div className="stylerack-quick-view pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3">
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenTraditionalQuickView(outfit)
                                }
                                className="pointer-events-auto min-h-[36px] rounded-md bg-white/95 px-4 py-1.5 text-xs font-semibold text-zinc-950 shadow-sm backdrop-blur-xs transition-colors hover:bg-zinc-950 hover:text-white whitespace-nowrap"
                              >
                                Quick View
                              </button>
                            </div>
                          </div>

                          <figcaption className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <p className="truncate text-xs text-zinc-500">
                                {outfit.countryName} · {outfit.material}
                              </p>

                              <div className="mt-2 flex items-baseline justify-between gap-3">
                                <h4 className="text-base font-semibold leading-snug text-zinc-950">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenTraditionalQuickView(outfit)
                                    }
                                    className="text-left transition-colors hover:text-[#1D4ED8]"
                                  >
                                    {outfit.name}
                                  </button>
                                </h4>
                                <span className="text-[15px] font-semibold text-zinc-950 tabular-nums shrink-0">
                                  {formatINR(outfit.price)}
                                </span>
                              </div>

                              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                                {outfit.slogan}
                              </p>
                            </div>

                            <div className="mt-5 border-t border-zinc-100 pt-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-medium text-zinc-500">
                                  Size
                                </span>
                                <div className="flex flex-wrap items-center gap-1">
                                  {outfit.sizes.map((size) => (
                                    <button
                                      key={size}
                                      type="button"
                                      onClick={() =>
                                        handleSelectSize(outfit.id, size)
                                      }
                                      aria-pressed={currentSize === size}
                                      className={`h-8 min-w-[32px] rounded-md px-2 text-xs font-semibold transition-colors ${
                                        currentSize === size
                                          ? 'bg-zinc-950 text-white'
                                          : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 hover:text-zinc-950'
                                      }`}
                                    >
                                      {size}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleAddProductToCart(
                                    {
                                      id: outfit.id,
                                      name: outfit.name,
                                      categoryLabel: `Traditional · ${outfit.countryName}`,
                                      price: outfit.price,
                                      image: outfit.image,
                                      alt: outfit.alt,
                                    },
                                    currentSize
                                  )
                                }
                                className={`mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                                  isJustAdded
                                    ? 'bg-emerald-700 text-white'
                                    : 'bg-zinc-950 text-white hover:bg-[#1D4ED8]'
                                }`}
                              >
                                {isJustAdded ? (
                                  <>
                                    <Check
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      Added ({currentSize}) ·{' '}
                                      {formatINR(outfit.price)}
                                    </span>
                                  </>
                                ) : (
                                  <span>
                                    Add to Bag · {formatINR(outfit.price)}
                                  </span>
                                )}
                              </button>
                            </div>
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
                  <Globe
                    className="mx-auto h-9 w-9 text-zinc-400"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-base font-semibold text-zinc-950">
                    Choose a country above to view its traditional outfits
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Click India, Japan, Scotland, or Morocco to inspect
                    authentic heritage garments priced in Indian Rupees.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* 3-Column Semantic <figure> & <figcaption> Grid for Women / Men / Kids */
            <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {visibleDepartmentItems.map((item) => {
                const currentSize = selectedSizes[item.id] ?? item.sizes[0];
                const isJustAdded = recentlyAddedId === item.id;

                return (
                  <figure
                    key={item.id}
                    className="stylerack-figure group flex flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white"
                  >
                    {/* Garment Media Container */}
                    <div className="stylerack-figure-media relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                      <button
                        type="button"
                        onClick={() => handleOpenCatalogQuickView(item)}
                        aria-label={`Inspect ${item.name}`}
                        className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1D4ED8]"
                      >
                        {failedImages[item.id] ? (
                          <GarmentFallback title={item.name} />
                        ) : (
                          <img
                            src={item.image}
                            alt={item.alt}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [item.id]: true,
                              }))
                            }
                            className="h-full w-full object-cover object-top"
                          />
                        )}
                      </button>

                      <div className="stylerack-quick-view pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3">
                        <button
                          type="button"
                          onClick={() => handleOpenCatalogQuickView(item)}
                          className="pointer-events-auto min-h-[36px] rounded-md bg-white/95 px-4 py-1.5 text-xs font-semibold text-zinc-950 shadow-sm backdrop-blur-xs transition-colors hover:bg-zinc-950 hover:text-white whitespace-nowrap"
                        >
                          Quick View
                        </button>
                      </div>
                    </div>

                    {/* Semantic <figcaption> matching the photo 100% */}
                    <figcaption className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                          <span className="truncate">
                            {item.subCategory} · {item.material}
                          </span>
                          {item.tag && (
                            <span className="font-medium text-zinc-700 whitespace-nowrap shrink-0">
                              {item.tag}
                            </span>
                          )}
                        </div>

                        <div className="mt-2 flex items-baseline justify-between gap-3">
                          <h3 className="text-base font-semibold leading-snug text-zinc-950">
                            <button
                              type="button"
                              onClick={() => handleOpenCatalogQuickView(item)}
                              className="text-left transition-colors hover:text-[#1D4ED8]"
                            >
                              {item.name}
                            </button>
                          </h3>
                          <span className="text-[15px] font-semibold text-zinc-950 tabular-nums shrink-0">
                            {formatINR(item.price)}
                          </span>
                        </div>

                        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                          {item.slogan}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-zinc-100 pt-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-zinc-500">
                            Size
                          </span>
                          <div
                            role="group"
                            aria-label={`Select size for ${item.name}`}
                            className="flex flex-wrap items-center gap-1"
                          >
                            {item.sizes.map((size) => (
                              <button
                                key={size}
                                type="button"
                                onClick={() => handleSelectSize(item.id, size)}
                                aria-pressed={currentSize === size}
                                className={`h-8 min-w-[32px] rounded-md px-2 text-xs font-semibold transition-colors ${
                                  currentSize === size
                                    ? 'bg-zinc-950 text-white'
                                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 hover:text-zinc-950'
                                }`}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleAddProductToCart(
                              {
                                id: item.id,
                                name: item.name,
                                categoryLabel: item.subCategory,
                                price: item.price,
                                image: item.image,
                                alt: item.alt,
                              },
                              currentSize
                            )
                          }
                          className={`mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                            isJustAdded
                              ? 'bg-emerald-700 text-white'
                              : 'bg-zinc-950 text-white hover:bg-[#1D4ED8]'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
                              <span>
                                Added ({currentSize}) · {formatINR(item.price)}
                              </span>
                            </>
                          ) : (
                            <span>Add to Bag · {formatINR(item.price)}</span>
                          )}
                        </button>
                      </div>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 3: Spin & Win Discount Wheel (1 Spin Before Checkout) */}
        <SpinWheelSection
          activeDiscount={spinDiscount}
          hasSpunBeforeCheckout={hasSpunBeforeCheckout}
          currentSubtotal={cartSummary.subtotal}
          onUnlockDiscount={handleUnlockDiscount}
          onOpenBag={() => setIsBagOpen(true)}
        />

        {/* Section 4: Craftsmanship & Brand Manifesto */}
        <section
          id="craftsmanship"
          className="border-t border-zinc-200/80 bg-zinc-100/60 backdrop-blur-[2px]"
        >
          <div className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium tracking-widest uppercase text-zinc-500">
                  Atelier Standards
                </p>
                <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-tight text-zinc-950 [text-wrap:balance]">
                  Built to Outlast the Season,{' '}
                  <span className="italic font-normal text-[#1D4ED8]">
                    Styled to Own the Room.
                  </span>
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-600">
                  From Women&apos;s Crop Tops, Jeans, Sarees, and Half Sarees
                  to Men&apos;s Tailoring and Kids&apos; Celebrations, every
                  piece is photographed true to cut and priced cleanly in ₹.
                </p>
              </div>

              <div className="divide-y divide-zinc-200 border-y border-zinc-200 lg:col-span-7">
                {CRAFTSMANSHIP_PILLARS.map((pillar) => (
                  <div
                    key={pillar.index}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                  >
                    <div className="sm:col-span-4">
                      <span className="text-xs font-semibold text-[#1D4ED8] tabular-nums">
                        {pillar.index}
                      </span>
                      <h3 className="mt-1 text-base font-semibold text-zinc-950">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-zinc-600 sm:col-span-8">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-[#FAFAFA]/85 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center lg:px-8">
          <div>
            <span className="font-display text-xl font-semibold text-zinc-950">
              StyleRack
            </span>
            <p className="mt-1 text-xs text-zinc-500">
              Women · Men · Kids · Traditional Outfits · Complimentary delivery
              over ₹1,999
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600">
            <button
              type="button"
              onClick={() => handleJumpToDepartment('women')}
              className="hover:text-zinc-950"
            >
              Women&apos;s
            </button>
            <button
              type="button"
              onClick={() => handleJumpToDepartment('men')}
              className="hover:text-zinc-950"
            >
              Men&apos;s
            </button>
            <button
              type="button"
              onClick={() => handleJumpToDepartment('kids')}
              className="hover:text-zinc-950"
            >
              Kids&apos;
            </button>
            <a href="#spin-wheel" className="hover:text-zinc-950">
              Spin Wheel
            </a>
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="hover:text-zinc-950"
            >
              {user ? 'Profile' : 'Login'}
            </button>
            <span className="text-zinc-400">© 2026 StyleRack</span>
          </div>
        </div>
      </footer>

      {/* Quick View Modal */}
      {quickViewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs"
          onClick={() => setQuickViewItem(null)}
        >
          <div
            className="grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-xl bg-white shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] bg-zinc-100 md:col-span-6 md:aspect-auto">
              {failedImages[quickViewItem.id] ? (
                <GarmentFallback title={quickViewItem.name} />
              ) : (
                <img
                  src={quickViewItem.image}
                  alt={quickViewItem.alt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              )}
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <p className="text-xs font-medium text-zinc-500">
                    {quickViewItem.categoryLabel} · {quickViewItem.material}
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuickViewItem(null)}
                    aria-label="Close quick view"
                    className="flex h-9 w-9 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <h3
                  id="quick-view-title"
                  className="font-display mt-2 text-2xl font-semibold text-zinc-950"
                >
                  {quickViewItem.name}
                </h3>

                <p className="mt-1 text-lg font-semibold text-zinc-950 tabular-nums">
                  {formatINR(quickViewItem.price)}
                </p>

                <p className="mt-2 text-sm italic text-[#1D4ED8]">
                  “{quickViewItem.slogan}”
                </p>

                <p className="mt-4 text-sm leading-relaxed text-zinc-600">
                  {quickViewItem.description}
                </p>

                <dl className="mt-5 space-y-2 border-t border-zinc-200 pt-4 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="font-medium text-zinc-500">
                      {quickViewItem.detailPrimaryLabel}
                    </dt>
                    <dd className="text-right text-zinc-800">
                      {quickViewItem.detailPrimaryValue}
                    </dd>
                  </div>
                  {quickViewItem.detailSecondaryLabel &&
                    quickViewItem.detailSecondaryValue && (
                      <div className="flex justify-between gap-4">
                        <dt className="font-medium text-zinc-500">
                          {quickViewItem.detailSecondaryLabel}
                        </dt>
                        <dd className="text-right text-zinc-800">
                          {quickViewItem.detailSecondaryValue}
                        </dd>
                      </div>
                    )}
                </dl>
              </div>

              <div className="mt-6 border-t border-zinc-200 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-700">
                    Select Size
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {quickViewItem.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setQuickViewSize(size);
                          handleSelectSize(quickViewItem.id, size);
                        }}
                        className={`h-9 min-w-[36px] rounded-md px-2.5 text-xs font-semibold transition-colors ${
                          quickViewSize === size
                            ? 'bg-zinc-950 text-white'
                            : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleAddProductToCart(
                      {
                        id: quickViewItem.id,
                        name: quickViewItem.name,
                        categoryLabel: quickViewItem.categoryLabel,
                        price: quickViewItem.price,
                        image: quickViewItem.image,
                        alt: quickViewItem.alt,
                      },
                      quickViewSize
                    );
                    setQuickViewItem(null);
                    setIsBagOpen(true);
                  }}
                  className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  Add Size {quickViewSize} to Bag ·{' '}
                  {formatINR(quickViewItem.price)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Login & Member Profile Modal */}
      <AuthProfileDrawer
        isOpen={isAuthOpen}
        user={user}
        orders={orders}
        activeDiscount={spinDiscount}
        onClose={() => setIsAuthOpen(false)}
        onSaveUser={handleSaveUser}
        onLogout={handleLogout}
        onJumpToSpin={() => {
          document
            .getElementById('spin-wheel')
            ?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Slide-Over Shopping Bag & Pay Now Drawer */}
      {isBagOpen && (
        <div
          id="order"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bag-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-zinc-950/45 backdrop-blur-xs"
          onClick={() => setIsBagOpen(false)}
        >
          <aside
            className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
              <div>
                <h2
                  id="bag-drawer-title"
                  className="font-display text-xl font-semibold text-zinc-950"
                >
                  Your StyleRack Bag
                </h2>
                <p className="text-xs text-zinc-500 tabular-nums">
                  {cartSummary.totalItems}{' '}
                  {cartSummary.totalItems === 1 ? 'item' : 'items'} · Original
                  bill {formatINR(cartSummary.subtotal)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBagOpen(false)}
                aria-label="Close bag drawer"
                className="flex h-10 w-10 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="border-b border-zinc-200 bg-zinc-50 px-6 py-3">
              <p className="text-xs font-medium text-zinc-700 tabular-nums">
                {cartSummary.totalItems === 0
                  ? `Complimentary delivery on orders over ${formatINR(FREE_SHIPPING_THRESHOLD)}.`
                  : freeShippingRemaining === 0
                    ? 'Unlocked: Complimentary express delivery included.'
                    : `Add ${formatINR(freeShippingRemaining)} more for complimentary delivery.`}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
                <div
                  className="h-full bg-[#1D4ED8] transition-all duration-300"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {confirmedOrder ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    Payment Confirmed
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-zinc-950">
                    Order #{confirmedOrder.orderNumber} Confirmed — Preparing
                    Shipment
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-700 tabular-nums">
                    Thank you, {confirmedOrder.name}. Original bill was{' '}
                    <strong>{formatINR(confirmedOrder.subtotal)}</strong>
                    {confirmedOrder.discountPercent > 0 && (
                      <>
                        {' '}
                        with a{' '}
                        <strong>
                          {confirmedOrder.discountPercent}% Spin Discount (−
                          {formatINR(confirmedOrder.discountAmount)})
                        </strong>
                      </>
                    )}
                    . Total Paid:{' '}
                    <strong className="text-emerald-900">
                      {formatINR(confirmedOrder.totalPaid)}
                    </strong>
                    . Your Spin Wheel is now reset with 1 fresh spin for your
                    next order.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedOrder(null);
                        setIsBagOpen(false);
                      }}
                      className="min-h-[40px] rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      Continue Browsing
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsBagOpen(false);
                        setIsAuthOpen(true);
                      }}
                      className="min-h-[40px] rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-100"
                    >
                      View in Profile
                    </button>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <ShoppingBag
                    className="h-10 w-10 text-zinc-300"
                    aria-hidden="true"
                  />
                  <p className="mt-4 text-base font-semibold text-zinc-950">
                    Your StyleRack bag is empty
                  </p>
                  <p className="mt-1 max-w-xs text-sm text-zinc-500">
                    Explore Women&apos;s, Men&apos;s, Kids&apos;, and
                    Traditional Outfits, and spin once before Pay Now for
                    instant savings.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsBagOpen(false)}
                    className="mt-6 min-h-[40px] rounded-lg bg-zinc-950 px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Browse Collections
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-zinc-200">
                  {cart.map((entry) => (
                    <li key={entry.key} className="flex gap-4 py-4">
                      <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                        {failedImages[entry.item.id] ? (
                          <GarmentFallback title={entry.item.name} />
                        ) : (
                          <img
                            src={entry.item.image}
                            alt={entry.item.alt}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top"
                          />
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-semibold text-zinc-950">
                              {entry.item.name}
                            </h4>
                            <p className="mt-0.5 text-xs text-zinc-500">
                              {entry.item.categoryLabel} · Size {entry.size} ·{' '}
                              <span className="tabular-nums">
                                {formatINR(entry.item.price)}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveEntry(entry.key)}
                            aria-label={`Remove ${entry.item.name} size ${entry.size}`}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-md border border-zinc-200 bg-white">
                            <button
                              type="button"
                              onClick={() => handleStepQuantity(entry.key, -1)}
                              aria-label={`Decrease quantity of ${entry.item.name}`}
                              className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:text-zinc-950"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[28px] text-center text-xs font-semibold text-zinc-950 tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleStepQuantity(entry.key, 1)}
                              aria-label={`Increase quantity of ${entry.item.name}`}
                              className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:text-zinc-950"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                            {formatINR(entry.item.price * entry.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && !confirmedOrder && (
              <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-5">
                <dl className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-zinc-600">
                    <dt>Item Subtotal</dt>
                    <dd className="font-medium text-zinc-950 tabular-nums">
                      {formatINR(cartSummary.subtotal)}
                    </dd>
                  </div>

                  {spinDiscount > 0 ? (
                    <div className="flex justify-between text-[#1D4ED8]">
                      <dt className="font-medium">
                        Spin Wheel Discount ({spinDiscount}% OFF)
                      </dt>
                      <dd className="font-semibold tabular-nums">
                        −{formatINR(cartSummary.discountAmount)}
                      </dd>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <dt>Spin Wheel Discount</dt>
                      <dd>
                        <button
                          type="button"
                          onClick={() => {
                            setIsBagOpen(false);
                            document
                              .getElementById('spin-wheel')
                              ?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="font-semibold text-[#1D4ED8] underline underline-offset-2"
                        >
                          Spin once to unlock 5%–25% off
                        </button>
                      </dd>
                    </div>
                  )}

                  <div className="flex justify-between text-zinc-600">
                    <dt>Delivery</dt>
                    <dd className="font-medium text-zinc-950 tabular-nums">
                      {cartSummary.shipping === 0
                        ? 'Complimentary'
                        : formatINR(cartSummary.shipping)}
                    </dd>
                  </div>

                  <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-semibold text-zinc-950">
                    <dt>Final Amount to Pay</dt>
                    <dd className="text-[#1D4ED8] tabular-nums">
                      {formatINR(cartSummary.finalPayable)}
                    </dd>
                  </div>
                </dl>

                <form onSubmit={handlePayNow} className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-700">
                      {user
                        ? `Paying as ${user.name}`
                        : 'Delivery Details (Creates Profile)'}
                    </span>
                    {!user && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsBagOpen(false);
                          setIsAuthOpen(true);
                        }}
                        className="text-xs font-semibold text-[#1D4ED8] underline underline-offset-2"
                      >
                        Login First
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    placeholder="Full Name"
                    value={checkoutName}
                    onChange={(e) => setCheckoutName(e.target.value)}
                    aria-label="Full Name"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <div className="relative">
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      placeholder="10-digit Phone Number"
                      value={checkoutPhone}
                      onChange={(e) =>
                        setCheckoutPhone(
                          e.target.value.replace(/\D/g, '').slice(0, 10)
                        )
                      }
                      aria-label="Phone Number (10 digits only)"
                      className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 pr-14 text-sm text-zinc-950 tabular-nums placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] font-medium text-zinc-400 tabular-nums">
                      {checkoutPhone.length}/10
                    </span>
                  </div>
                  <input
                    type="text"
                    placeholder="Location (City, State & PIN Code)"
                    value={checkoutLocation}
                    onChange={(e) => setCheckoutLocation(e.target.value)}
                    aria-label="Delivery Location"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
                  />

                  {checkoutError && (
                    <p className="text-xs font-medium text-red-700" role="alert">
                      {checkoutError}
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] tabular-nums"
                    >
                      Pay Now · {formatINR(cartSummary.finalPayable)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCart([])}
                      className="min-h-[44px] rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
                    >
                      Clear
                    </button>
                  </div>
                </form>
              </div>
            )}
          </aside>
        </div>
      )}
      </div>
    </div>
  );
}
