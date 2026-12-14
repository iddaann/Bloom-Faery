import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Minus,
  Plus,
  RotateCw,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useAppStore } from '../hooks/useAppStore';
import { Bracelet3DCanvas } from '../components/three/Bracelet3DCanvas';
import { METAL_PALETTE, STONE_PALETTE } from '../components/three/braceletBuilder';
import { Bracelet3DInspectModal } from '../components/modals/Bracelet3DInspectModal';
import { formatIDR } from '../lib/formatters';
import type {
  Bracelet3DConfig,
  BraceletStyle3D,
  CharmType,
  MetalFinish,
  Product,
  StoneColor,
} from '../types';

/**
 * Render vektor ilustrasi gelang yang bersih & akurat sesuai material produk
 * untuk kartu katalog agar tidak membebani banyak WebGL context sekaligus,
 * sementara inspeksi 3D penuh tersedia di Hero, Studio 3D, dan Modal 3D.
 */
const ProductBraceletIllustration: React.FC<{ product: Product }> = ({ product }) => {
  const metalHex = METAL_PALETTE[product.metalFinish].hex;
  const stoneHex = STONE_PALETTE[product.stoneColor].hex;

  const beadPositions = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    return {
      cx: 100 + Math.cos(angle) * 52,
      cy: 100 + Math.sin(angle) * 52,
      isAccent: i % 3 === 0,
    };
  });

  return (
    <svg viewBox="0 0 200 200" className="w-40 h-40 drop-shadow-md">
      <defs>
        <radialGradient id={`g-${product.id}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor={stoneHex} />
          <stop offset="100%" stopColor={stoneHex} stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id={`m-${product.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="50%" stopColor={metalHex} />
          <stop offset="100%" stopColor={metalHex} stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {product.style3D === 'twisted-bangle' ? (
        <>
          <circle
            cx="100"
            cy="100"
            r="54"
            fill="none"
            stroke={`url(#m-${product.id})`}
            strokeWidth="11"
          />
          <circle
            cx="100"
            cy="100"
            r="54"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="10 8"
          />
          <circle cx="82" cy="48" r="7" fill={`url(#g-${product.id})`} stroke={metalHex} strokeWidth="2" />
          <circle cx="118" cy="48" r="7" fill={`url(#g-${product.id})`} stroke={metalHex} strokeWidth="2" />
        </>
      ) : product.style3D === 'charm-chain' ? (
        <>
          <circle
            cx="100"
            cy="96"
            r="50"
            fill="none"
            stroke={`url(#m-${product.id})`}
            strokeWidth="6"
            strokeDasharray="11 4"
          />
          <circle cx="100" cy="148" r="4" fill={metalHex} />
          <path
            d="M100 152 L104 162 L114 162 L106 168 L109 178 L100 172 L91 178 L94 168 L86 162 L96 162 Z"
            fill={`url(#m-${product.id})`}
          />
          <circle cx="72" cy="138" r="7" fill={`url(#g-${product.id})`} />
          <circle cx="128" cy="138" r="7" fill={`url(#g-${product.id})`} />
        </>
      ) : product.style3D === 'braided-silk' ? (
        <>
          <circle
            cx="100"
            cy="100"
            r="52"
            fill="none"
            stroke={product.stoneColor === 'obsidian' ? '#2B2D35' : '#B98B93'}
            strokeWidth="8"
            strokeDasharray="6 2"
          />
          <rect
            x="72"
            y="43"
            width="56"
            height="14"
            rx="7"
            fill={`url(#m-${product.id})`}
          />
          <circle cx="64" cy="56" r="8" fill={`url(#g-${product.id})`} />
          <circle cx="136" cy="56" r="8" fill={`url(#g-${product.id})`} />
        </>
      ) : (
        <>
          <circle cx="100" cy="100" r="52" fill="none" stroke={metalHex} strokeWidth="2" />
          {beadPositions.map((b, idx) => (
            <circle
              key={idx}
              cx={b.cx}
              cy={b.cy}
              r={b.isAccent ? 7.5 : 10.5}
              fill={b.isAccent ? `url(#m-${product.id})` : `url(#g-${product.id})`}
              stroke={metalHex}
              strokeWidth="0.6"
            />
          ))}
          {product.charmType !== 'none' && (
            <circle
              cx="100"
              cy="165"
              r="8"
              fill={`url(#g-${product.id})`}
              stroke={metalHex}
              strokeWidth="2"
            />
          )}
        </>
      )}
    </svg>
  );
};

export const BrandMarketplacePage: React.FC = () => {
  const {
    products,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    checkoutCart,
    subscribeNewsletter,
    setRoute,
    user,
  } = useAppStore();
  const isAdmin = user?.role === 'admin';

  // AOS-style reveal choreography using native IntersectionObserver.
  // No extra runtime dependency and no impact on Three.js/WebGL canvases.
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = document.querySelectorAll<HTMLElement>(
      '.brand-marketplace main > section, .brand-marketplace main article, .brand-marketplace main > section > div'
    );

    targets.forEach((element, index) => {
      element.dataset.scrollReveal = 'true';
      element.style.setProperty('--reveal-delay', `${Math.min(index % 6, 5) * 85}ms`);
    });

    if (reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    targets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const [heroIdx, setHeroIdx] = useState(0);
  const [carouselOffset, setCarouselOffset] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchOpen, setSearchOpen] = useState(false);
  const [storeSearch, setStoreSearch] = useState('');
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);

  // Interactive 3D Studio Customizer state
  const [studioConfig, setStudioConfig] = useState<Bracelet3DConfig>({
    style: 'beaded',
    metal: 'rose-gold',
    stone: 'rose-quartz',
    charm: 'heart',
  });
  const [studioAutoRotate, setStudioAutoRotate] = useState(true);

  // Cart & Checkout Drawer
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutSuccessCode, setCheckoutSuccessCode] = useState<string | null>(null);

  // Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const heroProducts = useMemo(() => products.slice(0, 4), [products]);
  const activeHeroProduct = heroProducts[heroIdx] ?? products[0];

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const catMatch = categoryFilter === 'ALL' ? true : p.category === categoryFilter;
      const searchMatch = !storeSearch.trim()
        ? true
        : p.name.toLowerCase().includes(storeSearch.toLowerCase()) ||
          p.category.toLowerCase().includes(storeSearch.toLowerCase());
      return catMatch && searchMatch;
    });
  }, [products, categoryFilter, storeSearch]);

  const visibleCards = useMemo(() => {
    if (filteredProducts.length <= 3) return filteredProducts;
    const start = carouselOffset % filteredProducts.length;
    return [0, 1, 2].map((i) => filteredProducts[(start + i) % filteredProducts.length]);
  }, [filteredProducts, carouselOffset]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdmin) return;
    setCheckingOut(true);
    const res = await checkoutCart(customerName.trim() || 'Pelanggan Store 3D', orderNotes.trim());
    setCheckingOut(false);
    if (!res.error && res.orderCode) {
      setCheckoutSuccessCode(res.orderCode);
      setCustomerName('');
      setOrderNotes('');
    }
  };

  const handleAddCustomStudioToCart = () => {
    if (isAdmin) return;
    const baseProduct = products[0];
    if (!baseProduct) return;
    const customProd: Product = {
      ...baseProduct,
      id: `custom-${studioConfig.style}-${studioConfig.metal}-${studioConfig.stone}`,
      name: `Custom ${studioConfig.style === 'beaded' ? 'Beaded' : studioConfig.style === 'twisted-bangle' ? 'Twist Bangle' : studioConfig.style === 'charm-chain' ? 'Charm Chain' : 'Silk Cord'}`,
      price: 199000,
      costCogs: 72000,
      style3D: studioConfig.style,
      metalFinish: studioConfig.metal,
      stoneColor: studioConfig.stone,
      charmType: studioConfig.charm,
    };
    addToCart(customProd, 1, studioConfig);
    setCartOpen(true);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    await subscribeNewsletter(newsletterEmail.trim());
    setNewsletterDone(true);
    setNewsletterEmail('');
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="brand-marketplace min-h-screen bg-[#FAF7F5] text-[#2F2527]">
      {/* Top Dusty Rose Bar matching Rhode Reference */}
      <header className="sticky top-0 z-30 bg-[#B98B93] text-white border-b border-white/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-3">
          <nav className="hidden md:flex items-center gap-5 text-[10px] font-bold tracking-[0.18em] uppercase">
            <button type="button" onClick={() => scrollToSection('shop-grid')} className="hover:opacity-75">
              SHOP
            </button>
            <button type="button" onClick={() => scrollToSection('studio-3d')} className="hover:opacity-75">
              3D STUDIO
            </button>
            <button type="button" onClick={() => scrollToSection('editorial-grid')} className="hover:opacity-75">
              TENTANG
            </button>
          </nav>

          {/* Center Wordmark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-xl font-extrabold tracking-tight lowercase"
          >
            Bloom Faery
          </button>

          {/* Right Actions */}
          <div className="flex items-center gap-4 text-[10px] font-bold tracking-[0.16em] uppercase">
            <button
              type="button"
              onClick={() => setSearchOpen((s) => !s)}
              className="hover:opacity-75 inline-flex items-center gap-1"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SEARCH</span>
            </button>

            <button
              type="button"
              onClick={() => setRoute(!user ? 'login' : isAdmin ? 'dashboard' : 'brand')}
              className="hover:opacity-75 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15"
            >
              <LayoutDashboard className="w-3 h-3" />
              <span>{!user ? 'LOGIN' : isAdmin ? 'ADMIN DASHBOARD' : 'BRAND PROFILE'}</span>
            </button>

            <button
              type="button"
              disabled={isAdmin}
              onClick={() => {
                setCheckoutSuccessCode(null);
                setCartOpen(true);
              }}
              className="hover:opacity-75 inline-flex items-center gap-1"
            >
              {isAdmin ? 'ADMIN VIEW' : `CART (${cartCount})`}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="bg-[#FAF7F5] border-b border-[#E5D5D7] px-4 py-2.5">
            <div className="max-w-xl mx-auto flex items-center gap-2">
              <Search className="w-4 h-4 text-[#9A7279]" />
              <input
                type="text"
                value={storeSearch}
                onChange={(e) => {
                  setStoreSearch(e.target.value);
                  scrollToSection('shop-grid');
                }}
                placeholder="Cari koleksi gelang mutiara, rose quartz, bangle..."
                className="flex-1 bg-transparent text-xs text-[#2F2527] placeholder:text-[#A48A8F] focus:outline-none"
              />
              {storeSearch && (
                <button
                  type="button"
                  onClick={() => setStoreSearch('')}
                  className="text-xs text-[#9A7279]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 space-y-6 pt-3">
        {/* HERO BANNER — Giant Dusty Rose "lunea" + Interactive 3D Three.js Bracelet */}
        <section className="relative rounded-2xl bg-gradient-to-b from-[#FFFFFF] via-[#FBF7F6] to-[#F3E9EA] border border-[#EADCDD] overflow-hidden pt-4 pb-6 px-4 sm:px-8">
          {/* Oversized Rhode-style display typography behind 3D subject */}
          <div className="pointer-events-none select-none text-center leading-none -mb-14 sm:-mb-24 pt-2">
            <span className="font-editorial block text-[23vw] sm:text-[10.5rem] lg:text-[13.5rem] font-semibold italic tracking-[-0.055em] text-[#B97989]/90 lowercase leading-[0.82]">
              Bloom Faery
            </span>
          </div>

          {/* 3D Bracelet Centerpiece */}
          <div className="relative z-10 h-72 sm:h-[23rem] max-w-2xl mx-auto">
            {activeHeroProduct && !isAdmin && (
              <Bracelet3DCanvas
                config={{
                  style: activeHeroProduct.style3D,
                  metal: activeHeroProduct.metalFinish,
                  stone: activeHeroProduct.stoneColor,
                  charm: activeHeroProduct.charmType,
                }}
                cameraDistance={3.95}
                autoRotate
                enableZoom={false}
              />
            )}
          </div>

          {/* Hero Bottom Editorial Bar */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#E6D3D6]/70">
            <div className="text-center sm:text-left">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9B6E76]">
                3D Interactive Signature Collection • Geser 360°
              </div>
              <div className="text-sm font-bold text-[#2F2527] mt-0.5">
                {activeHeroProduct?.name} — {formatIDR(activeHeroProduct?.price ?? 185000)}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {heroProducts.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                    heroIdx === idx
                      ? 'bg-[#B98B93] text-white'
                      : 'bg-white/90 text-[#6F5358] border border-[#E3CFD2] hover:bg-white'
                  }`}
                >
                  {p.name.split(' ')[0]}
                </button>
              ))}
              {activeHeroProduct && (
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeHeroProduct, 1);
                    setCartOpen(true);
                  }}
                  className="px-4 py-1.5 rounded-full bg-[#2F2527] hover:bg-black text-white text-[10px] font-bold tracking-[0.15em] uppercase transition"
                >
                  ADD TO BAG
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 3-COLUMN MARKETPLACE CAROUSEL (Exact Rhode Product Grid Reference) */}
        <section id="shop-grid" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'Beaded Pearl', 'Natural Gemstone', 'Sculpted Metal', 'Charm Chain', 'Braided Cord'].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat);
                      setCarouselOffset(0);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition ${
                      categoryFilter === cat
                        ? 'bg-[#B98B93] text-white'
                        : 'bg-white text-[#6D5559] border border-[#E5D7D9] hover:border-[#B98B93]'
                    }`}
                  >
                    {cat === 'ALL' ? 'Semua Koleksi' : cat}
                  </button>
                )
              )}
            </div>
            <span className="text-[11px] font-semibold text-[#8A6D72]">
              {filteredProducts.length} produk gelang tersedia
            </span>
          </div>

          <div className="relative">
            {filteredProducts.length > 3 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setCarouselOffset(
                      (c) => (c - 1 + filteredProducts.length) % filteredProducts.length
                    )
                  }
                  className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white border border-[#DFCFD1] shadow-sm items-center justify-center text-[#5A4448] hover:bg-[#FAF2F3]"
                  aria-label="Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCarouselOffset((c) => (c + 1) % filteredProducts.length)}
                  className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white border border-[#DFCFD1] shadow-sm items-center justify-center text-[#5A4448] hover:bg-[#FAF2F3]"
                  aria-label="Berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleCards.map((prod) => (
                <article
                  key={prod.id}
                  className="rounded-2xl bg-[#F4EEED] border border-[#E2D4D6] p-4 flex flex-col justify-between group hover:border-[#B98B93] transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#8B686E]">
                      {prod.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspectProduct(prod)}
                      className="px-2.5 py-1 rounded-full bg-white/90 hover:bg-white text-[10px] font-bold text-[#7A565D] border border-[#E2D0D3] shadow-2xs transition"
                    >
                      Lihat 3D
                    </button>
                  </div>

                  <div
                    onClick={() => setInspectProduct(prod)}
                    className="my-4 h-48 flex items-center justify-center cursor-pointer transition-transform duration-300 group-hover:scale-105"
                  >
                    <ProductBraceletIllustration product={prod} />
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-[#E5D7D9]">
                    <div className="flex items-center justify-between text-[10px] text-[#7A5E63]">
                      <span className="inline-flex items-center gap-0.5 text-[#3B2E30] font-bold">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="w-2.5 h-2.5 fill-[#3B2E30]" />
                        ))}
                        <span className="ml-1 font-normal text-[#7A5E63]">
                          ({prod.reviewsCount})
                        </span>
                      </span>
                      <span className="font-semibold">Stok {prod.stock}</span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-xs font-extrabold tracking-wider uppercase text-[#2F2527] truncate">
                        {prod.name}
                      </h3>
                      <span className="text-xs font-bold text-[#2F2527] tabular-nums shrink-0">
                        {formatIDR(prod.price)}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isAdmin || prod.stock <= 0}
                      onClick={() => {
                        addToCart(prod, 1);
                        setCartOpen(true);
                      }}
                      className="w-full py-2 rounded-full bg-white hover:bg-[#B98B93] text-[#4A373A] hover:text-white border border-[#DECBD0] text-[10px] font-bold tracking-[0.16em] uppercase transition disabled:opacity-40"
                    >
                      {isAdmin ? 'ADMIN — VIEW ONLY' : prod.stock > 0 ? 'Add to Cart' : 'Sold Out'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* DUAL SPLIT EDITORIAL CARDS (Matching Rhode's middle pair + Dictionary card) */}
        <section className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#F5F1F0] border border-[#E3D6D8] p-6 flex flex-col justify-between min-h-[290px]">
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7279]">
                Curated Wrist Stack
              </div>
              <h3 className="font-editorial text-3xl font-semibold text-[#2F2527]">
                Everyday Shine, Effortless Layering.
              </h3>
              <p className="text-xs text-[#6B575A] max-w-sm leading-relaxed">
                Padukan gelang mutiara, batu rose quartz, dan bangle emas ulir dalam satu komposisi
                tangan yang ringan, anti-karat, dan siap menemani aktivitas harian.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 my-4">
              {products.slice(0, 3).map((p) => (
                <div
                  key={p.id}
                  onClick={() => setInspectProduct(p)}
                  className="w-20 h-20 rounded-2xl bg-white border border-[#E5D5D7] flex items-center justify-center cursor-pointer hover:scale-105 transition"
                >
                  <span
                    className="w-9 h-9 rounded-full border-4 shadow-sm"
                    style={{
                      backgroundColor: STONE_PALETTE[p.stoneColor].hex,
                      borderColor: METAL_PALETTE[p.metalFinish].hex,
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => scrollToSection('shop-grid')}
                className="px-10 py-2 rounded-full bg-[#B98B93] hover:bg-[#a6767e] text-white text-[10px] font-bold tracking-[0.2em] uppercase transition"
              >
                Shop All
              </button>
            </div>
          </div>

          {/* Lunea Dictionary matching "rhode dictionary" */}
          <div className="rounded-2xl bg-[#F5F1F0] border border-[#E3D6D8] p-6 flex flex-col justify-between min-h-[290px]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[10px] font-bold tracking-widest text-[#9A7279] uppercase">
                  Bloom Faery dictionary
                </div>
                <h3 className="text-2xl font-extrabold text-[#2F2527] mt-2">
                  artisan jewelry
                </h3>
                <div className="text-[11px] font-semibold text-[#8A6D72] mt-0.5">
                  /ˈɑː.tɪ.zæn ˈdʒuː.əl.ri/
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-full bg-white border border-[#E5D5D7] text-[10px] font-bold text-[#7A565D]">
                18K Vermeil
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#5E4B4E] my-4 bg-white/70 p-4 rounded-xl border border-[#EAE0E1]">
              <p>
                <strong>1.</strong> Perhiasan gelang berbahan batu alam pilihan (Rose Quartz,
                Freshwater Pearl, Giok) yang dirangkai tangan dengan presisi tinggi.
              </p>
              <p>
                <strong>2.</strong> Lapisan emas 18K vermeil dan sterling silver tahan air &
                ramah kulit sensitif.
              </p>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => scrollToSection('studio-3d')}
                className="px-10 py-2 rounded-full bg-[#B98B93] hover:bg-[#a6767e] text-white text-[10px] font-bold tracking-[0.2em] uppercase transition"
              >
                Learn More
              </button>
            </div>
          </div>
        </section>

        {/* INTERACTIVE 3D BRACELET STUDIO (Three.js Full Customizer Showcase) */}
        <section
          id="studio-3d"
          className="rounded-2xl bg-[#241B1D] text-white overflow-hidden border border-[#433337]"
        >
          <div className="grid lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 relative h-80 sm:h-[26rem] bg-gradient-to-br from-[#352629] via-[#241B1D] to-[#1A1315]">
              <div className="pointer-events-none absolute top-4 left-5 z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs text-[10px] font-bold uppercase tracking-[0.18em] text-[#E6B1BA]">
                  <Sparkles className="w-3 h-3" />
                  Studio Kustomisasi Gelang 3D
                </span>
              </div>

              <Bracelet3DCanvas
                config={studioConfig}
                autoRotate={studioAutoRotate}
                enableZoom
                cameraDistance={3.9}
              />

              <button
                type="button"
                onClick={() => setStudioAutoRotate((r) => !r)}
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-semibold text-white transition"
              >
                <RotateCw className={`w-3.5 h-3.5 ${studioAutoRotate ? 'animate-spin' : ''}`} />
                {studioAutoRotate ? 'Auto-Rotate On' : 'Putar Manual'}
              </button>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 space-y-5">
              <div>
                <h3 className="font-editorial text-3xl font-semibold text-white">
                  Rancang Gelang 3D Pilihanmu
                </h3>
                <p className="text-xs text-[#D4BFC3] mt-1 leading-relaxed">
                  Uji kombinasi model, material logam, warna batu alam, dan charm dalam tampilan 3D
                  interaktif sebelum memesan.
                </p>
              </div>

              {/* Style Selector */}
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#D8B2B8] mb-2">
                  Model Gelang
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['beaded', 'Beaded Gem/Pearl'],
                      ['twisted-bangle', 'Twisted Bangle'],
                      ['charm-chain', 'Charm Chain'],
                      ['braided-silk', 'Braided Cord'],
                      ['fairy-tide', 'Fairy Tide'],
                      ['dottie', 'Dottie'],
                      ['rose-blossom', 'Rose Blossom'],
                    ] as Array<[BraceletStyle3D, string]>
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStudioConfig((c) => ({ ...c, style: val }))}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold text-left transition border ${
                        studioConfig.style === val
                          ? 'bg-[#C89EA4] text-[#1E1517] border-[#C89EA4]'
                          : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Metal & Stone Swatches */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#D8B2B8] mb-2">
                    Logam
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(METAL_PALETTE) as MetalFinish[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        title={METAL_PALETTE[m].label}
                        onClick={() => setStudioConfig((c) => ({ ...c, metal: m }))}
                        className={`w-7 h-7 rounded-full border-2 transition ${
                          studioConfig.metal === m ? 'border-white scale-110' : 'border-white/25'
                        }`}
                        style={{ backgroundColor: METAL_PALETTE[m].hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#D8B2B8] mb-2">
                    Batu / Manik
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(STONE_PALETTE) as StoneColor[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        title={STONE_PALETTE[st].label}
                        onClick={() => setStudioConfig((c) => ({ ...c, stone: st }))}
                        className={`w-7 h-7 rounded-full border-2 transition ${
                          studioConfig.stone === st ? 'border-white scale-110' : 'border-white/25'
                        }`}
                        style={{ backgroundColor: STONE_PALETTE[st].hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Charm Selector */}
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#D8B2B8] mb-2">
                  Liontin / Charm
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['pearl-drop', 'Pearl Drop'],
                      ['heart', 'Heart'],
                      ['star', 'Star'],
                      ['solitaire', 'Solitaire'],
                      ['none', 'Polos'],
                    ] as Array<[CharmType, string]>
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStudioConfig((c) => ({ ...c, charm: val }))}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                        studioConfig.charm === val
                          ? 'bg-white text-[#241B1D]'
                          : 'bg-white/10 text-white/80 hover:bg-white/20'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddCustomStudioToCart}
                disabled={isAdmin}
                className="w-full py-3 rounded-full bg-[#C89EA4] hover:bg-[#b58990] text-[#1E1517] text-xs font-extrabold tracking-[0.16em] uppercase transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                {isAdmin ? 'ADMIN — LIHAT SAJA' : 'Pesan Desain 3D Ini — Rp 199.000'}
              </button>
            </div>
          </div>
        </section>

        {/* 2x2 CHECKERBOARD EDITORIAL GRID (Exact Rhode "Tint. Treat. Repeat" & "Dew It Your Way" Reference) */}
        <section id="editorial-grid" className="rounded-2xl overflow-hidden border border-[#E4D5D7]">
          <div className="grid md:grid-cols-2">
            {/* Top-Left Visual */}
            <div className="bg-[#EFE9E7] p-8 sm:p-10 flex flex-col items-center justify-center text-center min-h-[260px]">
              <div className="w-36 h-36 rounded-full bg-white shadow-md flex items-center justify-center border border-[#E6D6D8] mb-4">
                <div className="text-center">
                  <div className="text-2xl font-extrabold tracking-tight text-[#B98B93] lowercase">
                    Bloom Faery
                  </div>
                  <div className="text-[9px] tracking-[0.25em] uppercase text-[#8E6C72]">
                    Est. Jakarta
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#6B5659] max-w-xs">
                Dikemas dalam velvet box eksklusif siap untuk hadiah orang tersayang.
              </p>
            </div>

            {/* Top-Right Dusty Rose Copy */}
            <div className="bg-[#CCA4AB] text-white p-8 sm:p-10 flex flex-col items-center justify-center text-center min-h-[260px] space-y-4">
              <h3 className="text-2xl font-bold tracking-tight">Stack. Shine. Repeat</h3>
              <p className="text-xs sm:text-sm text-white/90 max-w-xs leading-relaxed">
                Gelang batu alam serbaguna yang memancarkan kilau lembut dan terasa ringan di
                pergelangan tangan sepanjang hari.
              </p>
              <button
                type="button"
                onClick={() => scrollToSection('shop-grid')}
                className="px-10 py-2 rounded-full bg-[#B5858D] hover:bg-[#a2727a] border border-white/30 text-[10px] font-bold tracking-[0.2em] uppercase transition"
              >
                Shop All
              </button>
            </div>

            {/* Bottom-Left Dusty Rose Copy */}
            <div className="bg-[#D5B0B6] text-white p-8 sm:p-10 flex flex-col items-center justify-center text-center min-h-[260px] space-y-4 order-2 md:order-none">
              <h3 className="text-2xl font-bold tracking-tight">Wear It Your Way</h3>
              <p className="text-xs sm:text-sm text-white/90 max-w-xs leading-relaxed">
                Kilau dimulai dari detail kecil—pilih ukuran wrist, material logam, hingga charm
                yang paling mencerminkan gayamu.
              </p>
              <button
                type="button"
                onClick={() => scrollToSection('studio-3d')}
                className="px-10 py-2 rounded-full bg-[#B98B93] hover:bg-[#a6767e] border border-white/30 text-[10px] font-bold tracking-[0.2em] uppercase transition"
              >
                Learn More
              </button>
            </div>

            {/* Bottom-Right Visual */}
            <div className="bg-[#F6EFEF] p-8 sm:p-10 flex flex-col items-center justify-center text-center min-h-[260px]">
              <div className="grid grid-cols-2 gap-3 max-w-xs w-full">
                {[
                  { label: 'Hypoallergenic', sub: 'Bebas Nikel' },
                  { label: 'Water Resistant', sub: 'Aman Harian' },
                  { label: 'Handcrafted', sub: 'Kualitas Studio' },
                  { label: 'Gift Ready', sub: 'Hardbox Velvet' },
                ].map((badge) => (
                  <div
                    key={badge.label}
                    className="p-3.5 rounded-xl bg-white border border-[#E7D8DA] text-left"
                  >
                    <div className="text-xs font-extrabold text-[#4A373A]">{badge.label}</div>
                    <div className="text-[11px] text-[#9A7279] mt-0.5">{badge.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* NEWSLETTER & FOOTER (Matching Rhode's Bottom Dusty Rose Banner) */}
        <footer className="rounded-2xl bg-[#BA8D95] text-white p-7 sm:p-9 text-center space-y-4">
          <div className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.18em]">
            Join Us On The Bloom Faery Journey To Effortless Shine
          </div>
          <p className="text-xs text-white/85 max-w-md mx-auto">
            Dapatkan kabar peluncuran koleksi gelang edisi terbatas, tips layering, dan akses awal
            diskon studio.
          </p>

          {newsletterDone ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#6D474E] text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Terima kasih! Email Anda telah terdaftar di Bloom Faery Circle.
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="max-w-md mx-auto flex items-center bg-white rounded-sm overflow-hidden p-1 shadow-sm"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="EMAIL..."
                className="flex-1 px-3 py-2 text-xs text-[#2F2527] placeholder:text-[#A48A8F] focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 bg-[#F5ECEE] hover:bg-[#ebdadd] text-[#4A373A] text-[10px] font-extrabold tracking-widest uppercase transition"
              >
                Subscribe
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-white/20 flex flex-wrap items-center justify-center gap-6 text-[11px] font-semibold text-white/85">
            <button type="button" onClick={() => setRoute('welcome')} className="hover:text-white">
              Welcome Page
            </button>
            <button
              type="button"
              onClick={() => setRoute(user ? 'dashboard' : 'login')}
              className="hover:text-white"
            >
              Seller Dashboard & Laporan Laba Rugi
            </button>
            <span>© 2026 bloom faery bracelet studio</span>
          </div>
        </footer>
      </main>

      {/* Slide-Over Shopping Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#FAF7F5] h-full shadow-2xl flex flex-col justify-between p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E5D5D7]">
              <div>
                <h3 className="text-base font-extrabold tracking-wide uppercase text-[#2F2527]">
                  Your Bag ({cartCount})
                </h3>
                <p className="text-[11px] text-[#8A6D72]">
                  Checkout langsung tercatat ke Laporan Penjualan Hari Ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-1.5 rounded-lg text-[#7A5E63] hover:bg-[#EDE3E4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {checkoutSuccessCode ? (
                <div className="p-5 rounded-2xl bg-white border border-emerald-200 text-center space-y-3 my-6">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <div className="text-base font-extrabold text-slate-900">
                    Pesanan Berhasil Dibuat!
                  </div>
                  <div className="text-xs text-slate-600">
                    Kode Order: <strong className="text-blue-600">{checkoutSuccessCode}</strong>
                    <br />
                    Transaksi otomatis masuk ke buku penjualan real-time hari ini.
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      setRoute(user ? 'dashboard' : 'login');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-blue-600 text-white text-xs font-bold"
                  >
                    Cek di Seller Dashboard
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-16 text-center text-xs text-[#8A6D72]">
                  Keranjang belanja masih kosong. Pilih gelang di etalase 3D untuk mencoba
                  checkout real-time.
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="p-3.5 rounded-xl bg-white border border-[#E6D8DA] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#2F2527] truncate">
                        {item.product.name}
                      </div>
                      <div className="text-[11px] text-[#8A6D72] tabular-nums">
                        {formatIDR(item.product.price)} / pcs
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-full bg-[#F4EEED] flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold tabular-nums w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-full bg-[#F4EEED] flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right space-y-2">
                      <div className="text-xs font-extrabold text-[#2F2527] tabular-nums">
                        {formatIDR(item.product.price * item.quantity)}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && !checkoutSuccessCode && (
              <form
                onSubmit={handleCheckout}
                className="pt-4 border-t border-[#E5D5D7] space-y-3"
              >
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama Lengkap Pembeli"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DECBD0] text-xs"
                />
                <input
                  type="text"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Ukuran wrist / catatan kartu ucapan (opsional)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DECBD0] text-xs"
                />

                <div className="flex items-center justify-between text-sm font-extrabold pt-1">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatIDR(cartTotal)}</span>
                </div>

                <button
                  type="submit"
                  disabled={checkingOut}
                  className="w-full py-3 rounded-full bg-[#B98B93] hover:bg-[#a6767e] text-white text-xs font-bold tracking-[0.16em] uppercase transition"
                >
                  {checkingOut ? 'Memproses Pesanan...' : 'Checkout Pesanan'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <Bracelet3DInspectModal
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
        onAddToCart={(p) => {
          if (isAdmin) return;
          addToCart(p, 1);
          setCartOpen(true);
        }}
      />
    </div>
  );
};
