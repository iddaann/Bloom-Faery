import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowRight, CheckCircle2, ChevronDown, Heart, LayoutDashboard,
  Minus, Plus, RotateCw, Search, ShoppingBag, Sparkles, Star, Trash2, X
} from 'lucide-react';
import { useAppStore } from '../hooks/useAppStore';
import { Bracelet3DCanvas } from '../components/three/Bracelet3DCanvas';
import { METAL_PALETTE, STONE_PALETTE } from '../components/three/braceletBuilder';
import { Bracelet3DInspectModal } from '../components/modals/Bracelet3DInspectModal';
import { formatIDR } from '../lib/formatters';
import type { Bracelet3DConfig, BraceletStyle3D, CharmType, MetalFinish, Product, StoneColor } from '../types';

const categories = ['Semua', 'Fairy Collection', 'Beaded Pearl', 'Natural Gemstone', 'Sculpted Metal', 'Charm Chain', 'Braided Cord'];

const ProductArtwork: React.FC<{ product: Product; compact?: boolean }> = ({ product, compact = false }) => {
  const metal = METAL_PALETTE[product.metalFinish].hex;
  const stone = STONE_PALETTE[product.stoneColor].hex;
  const dots = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    return { x: 100 + Math.cos(angle) * 53, y: 100 + Math.sin(angle) * 53, r: i % 3 === 0 ? 7 : 9 };
  });
  return (
    <svg viewBox="0 0 200 200" className={compact ? 'w-24 h-24' : 'w-44 h-44 sm:w-52 sm:h-52'} role="img" aria-label={product.name}>
      <defs>
        <radialGradient id={'stone-' + product.id} cx="30%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#fff" /><stop offset="55%" stopColor={stone} /><stop offset="100%" stopColor={stone} />
        </radialGradient>
        <linearGradient id={'gold-' + product.id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff1ce" /><stop offset="50%" stopColor={metal} /><stop offset="100%" stopColor="#9e6d45" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="171" rx="54" ry="8" fill="#8e5864" opacity=".12" />
      {product.style3D === 'twisted-bangle' ? (
        <><circle cx="100" cy="98" r="55" fill="none" stroke={'url(#gold-' + product.id + ')'} strokeWidth="12" /><circle cx="100" cy="98" r="55" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="7 8" opacity=".7" /></>
      ) : product.style3D === 'braided-silk' || product.style3D === 'dottie' || product.style3D === 'fairy-tide' || product.style3D === 'rose-blossom' ? (
        <><circle cx="100" cy="98" r="54" fill="none" stroke={product.style3D === 'dottie' ? '#fff' : '#d9a0ae'} strokeWidth="13" strokeDasharray={product.style3D === 'dottie' ? '3 8' : '7 3'} /><circle cx="100" cy="98" r="54" fill="none" stroke={metal} strokeWidth="2" opacity=".7" /></>
      ) : (
        <><circle cx="100" cy="98" r="54" fill="none" stroke={metal} strokeWidth="2" opacity=".8" />{dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={i % 3 === 0 ? 'url(#gold-' + product.id + ')' : 'url(#stone-' + product.id + ')'} stroke={metal} strokeWidth="1" />)}</>
      )}
      <path d="M100 151 L105 162 L117 164 L108 172 L110 184 L100 178 L90 184 L92 172 L83 164 L95 162 Z" fill={product.charmType === 'none' ? 'none' : 'url(#gold-' + product.id + ')'} stroke={metal} strokeWidth="1.5" />
      <circle cx="100" cy="151" r="4" fill={metal} />
    </svg>
  );
};

export const BrandMarketplacePage: React.FC = () => {
  const {
    products, cart, addToCart, updateCartQty, removeFromCart, checkoutCart,
    subscribeNewsletter, setRoute, user
  } = useAppStore();
  const isAdmin = user?.role === 'admin';
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeHero, setActiveHero] = useState(0);
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [studioAutoRotate, setStudioAutoRotate] = useState(true);
  const [studioConfig, setStudioConfig] = useState<Bracelet3DConfig>({
    style: 'fairy-tide', metal: 'rose-gold', stone: 'freshwater-pearl', charm: 'heart'
  });

  const featured = useMemo(() => products.filter(p => p.isFeatured).slice(0, 4), [products]);
  const heroProduct = featured[activeHero] ?? products[0];
  const filteredProducts = useMemo(() => products.filter(p => {
    const categoryMatch = activeCategory === 'Semua' || p.category === activeCategory;
    const searchMatch = !query.trim() || (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().includes(query.toLowerCase());
    return categoryMatch && searchMatch;
  }), [products, activeCategory, query]);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  useEffect(() => {
    const root = document.querySelector('.bf-store');
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach(node => node.classList.add('is-in'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -55px 0px' });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [filteredProducts.length]);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const addProduct = (product: Product) => {
    if (isAdmin || product.stock <= 0) return;
    addToCart(product, 1);
    setOrderCode(null);
    setCartOpen(true);
  };

  const addCustomDesign = () => {
    if (isAdmin || !products[0]) return;
    const custom: Product = {
      ...products[0],
      id: 'custom-' + studioConfig.style + '-' + studioConfig.metal + '-' + studioConfig.stone + '-' + studioConfig.charm,
      name: 'Bloom Custom ' + studioConfig.style.replaceAll('-', ' '),
      price: 199000, costCogs: 72000, style3D: studioConfig.style,
      metalFinish: studioConfig.metal, stoneColor: studioConfig.stone, charmType: studioConfig.charm
    };
    addToCart(custom, 1, studioConfig);
    setOrderCode(null);
    setCartOpen(true);
  };

  const submitCheckout = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isAdmin || !cart.length) return;
    setCheckingOut(true);
    const result = await checkoutCart(customerName.trim() || 'Pelanggan Bloom Faery', orderNotes.trim());
    setCheckingOut(false);
    if (!result.error && result.orderCode) {
      setOrderCode(result.orderCode);
      setCustomerName('');
      setOrderNotes('');
    }
  };

  const submitNewsletter = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    const result = await subscribeNewsletter(newsletterEmail.trim());
    if (!result.error) {
      setNewsletterDone(true);
      setNewsletterEmail('');
    }
  };

  const styleOptions: Array<[BraceletStyle3D, string]> = [
    ['fairy-tide', 'Fairy Tide'], ['dottie', 'Dottie'], ['rose-blossom', 'Rose Blossom'],
    ['beaded', 'Beaded Gem'], ['twisted-bangle', 'Twisted Bangle'], ['charm-chain', 'Charm Chain'], ['braided-silk', 'Braided Cord']
  ];
  const charmOptions: Array<[CharmType, string]> = [
    ['heart', 'Heart'], ['pearl-drop', 'Pearl Drop'], ['star', 'Star'], ['solitaire', 'Solitaire'], ['none', 'Minimal']
  ];

  return (
    <div className="bf-store min-h-screen text-[#4c2938]">
      <div className="bf-announcement">A LITTLE MAGIC, MADE TO BE WORN <span>✦</span> FREE SHIPPING FOR SELECTED ORDERS</div>
      <header className="bf-header sticky top-0 z-40">
        <div className="bf-nav wrap">
          <button className="bf-menu-link" onClick={() => scrollTo('collections')}>SHOP</button>
          <button className="bf-menu-link" onClick={() => scrollTo('our-story')}>OUR STORY</button>
          <button className="bf-wordmark" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>bloom faery<span>✳</span></button>
          <button className="bf-menu-link bf-studio-link" onClick={() => scrollTo('studio')}>3D STUDIO</button>
          <div className="bf-nav-actions">
            <button aria-label="Cari produk" onClick={() => { setSearchOpen(v => !v); scrollTo('collections'); }}><Search size={17} /></button>
            <button aria-label="Akun" onClick={() => setRoute(!user ? 'login' : isAdmin ? 'dashboard' : 'brand')}><LayoutDashboard size={17} /></button>
            <button className="bf-bag-button" onClick={() => { setOrderCode(null); setCartOpen(true); }} disabled={isAdmin}><ShoppingBag size={16} /><span>{cartCount}</span></button>
          </div>
        </div>
        {searchOpen && <div className="bf-search wrap"><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari gelang favoritmu..." autoFocus /><button onClick={() => { setQuery(''); setSearchOpen(false); }}><X size={16}/></button></div>}
      </header>

      <main>
        <section className="bf-hero wrap">
          <div className="bf-hero-copy" data-reveal>
            <span className="bf-kicker"><i/> JEWELRY FOR YOUR LITTLE UNIVERSE</span>
            <h1>Love is in<br/><em>the details.</em></h1>
            <p>Perhiasan kecil untuk merayakan hal-hal besar. Temukan kilau yang terasa seperti dirimu sendiri.</p>
            <div className="bf-hero-actions">
              <button className="bf-button bf-button-dark" onClick={() => scrollTo('collections')}>EXPLORE COLLECTION <ArrowRight size={15}/></button>
              <span>Handmade with a little magic ✳</span>
            </div>
            <div className="bf-hero-note"><span>01 / 03</span><span>THE EVERYDAY ROMANCE COLLECTION</span></div>
          </div>
          <div className="bf-hero-art" data-reveal>
            <div className="bf-orbit orbit-one"/><div className="bf-orbit orbit-two"/>
            <div className="bf-hero-sticker">made<br/>with love <Heart size={17} fill="currentColor"/></div>
            <div className="bf-hero-product">
              {heroProduct && <Bracelet3DCanvas config={{ style: heroProduct.style3D, metal: heroProduct.metalFinish, stone: heroProduct.stoneColor, charm: heroProduct.charmType }} cameraDistance={4.05} autoRotate enableZoom={false}/>}
            </div>
            <div className="bf-hero-caption"><span>THE SIGNATURE PIECE</span><strong>{heroProduct?.name ?? 'Bloom Faery'}</strong><b>{formatIDR(heroProduct?.price ?? 0)}</b></div>
            <div className="bf-hero-pager">{featured.map((p, i) => <button key={p.id} aria-label={'Tampilkan ' + p.name} className={i === activeHero ? 'active' : ''} onClick={() => setActiveHero(i)}/>)}</div>
          </div>
          <div className="bf-hero-bottom"><span>✳</span> LITTLE THINGS. LASTING FEELINGS. <span>✳</span></div>
        </section>

        <section className="bf-marquee" aria-label="Brand message"><div>MADE TO FEEL LIKE YOU <b>✳</b> A LITTLE SPARKLE EVERY DAY <b>✳</b> KEEP YOUR MAGIC CLOSE <b>✳</b> MADE TO FEEL LIKE YOU <b>✳</b></div></section>

        <section id="collections" className="bf-section wrap">
          <div className="bf-section-heading" data-reveal>
            <div><span className="bf-kicker"><i/> FIND YOUR EVERYDAY MAGIC</span><h2>Meet your new<br/><em>favourite things.</em></h2></div>
            <p>Dirangkai dengan detail, dipilih dengan hati. Cari satu yang paling dekat dengan ceritamu.</p>
          </div>
          <div className="bf-filter-row" data-reveal>
            <div className="bf-filters">{categories.map(cat => <button key={cat} className={activeCategory === cat ? 'active' : ''} onClick={() => setActiveCategory(cat)}>{cat}</button>)}</div>
            <span>{filteredProducts.length} PIECES</span>
          </div>
          <div className="bf-products-grid">
            {filteredProducts.map((product, index) => (
              <article className="bf-product-card" data-reveal key={product.id} style={{ '--reveal-delay': (index % 4) * 90 + 'ms' } as React.CSSProperties}>
                <div className="bf-product-visual" onClick={() => setInspectProduct(product)} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && setInspectProduct(product)}>
                  <span className="bf-product-tag">{product.category}</span>
                  <button className="bf-favourite" aria-label="Lihat detail produk" onClick={e => { e.stopPropagation(); setInspectProduct(product); }}><Heart size={17}/></button>
                  <ProductArtwork product={product}/>
                  <span className="bf-view-3d">VIEW IN 3D <ArrowRight size={12}/></span>
                </div>
                <div className="bf-product-info">
                  <div className="bf-rating"><span>★★★★★</span> <small>({product.reviewsCount} reviews)</small></div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="bf-product-buy"><strong>{formatIDR(product.price)}</strong><button disabled={isAdmin || product.stock <= 0} onClick={() => addProduct(product)}>{product.stock <= 0 ? 'SOLD OUT' : 'ADD TO BAG'} <Plus size={14}/></button></div>
                </div>
              </article>
            ))}
            {filteredProducts.length === 0 && <div className="bf-empty">Belum ada produk yang cocok. Coba kata kunci lain.</div>}
          </div>
        </section>

        <section className="bf-editorial wrap" id="our-story">
          <div className="bf-editorial-image" data-reveal>
            <div className="bf-editorial-image-inner"><span className="bf-sunburst">✳</span><div className="bf-editorial-ribbon">BLOOM<br/>YOUR<br/>OWN WAY</div><div className="bf-editorial-orb"><span>bf</span></div></div>
            <span className="bf-image-caption">A LITTLE LOVE, IN EVERY DETAIL — EST. 2026</span>
          </div>
          <div className="bf-editorial-copy" data-reveal>
            <span className="bf-kicker"><i/> A NOTE FROM OUR LITTLE STUDIO</span>
            <h2>Not just jewellery.<br/><em>A feeling to keep.</em></h2>
            <p>Bloom Faery percaya bahwa keindahan tidak harus selalu mencolok. Kadang, satu detail kecil cukup untuk membuat hari terasa lebih istimewa.</p>
            <p>Setiap gelang kami dirancang untuk menemani keseharianmu — dari momen sederhana sampai cerita yang ingin kamu kenang.</p>
            <button className="bf-text-link" onClick={() => scrollTo('studio')}>DISCOVER OUR WORLD <ArrowRight size={15}/></button>
            <div className="bf-signature">with love, <span>Bloom Faery ♡</span></div>
          </div>
        </section>

        <section className="bf-feature-band">
          <div className="wrap bf-feature-grid">
            <div data-reveal><span>01</span><Sparkles/><h3>Thoughtful details</h3><p>Setiap elemen dipilih untuk memberi sentuhan personal.</p></div>
            <div data-reveal><span>02</span><Heart/><h3>Made with care</h3><p>Desain yang terasa ringan, manis, dan mudah dipadukan.</p></div>
            <div data-reveal><span>03</span><Star/><h3>Your own story</h3><p>Pilih detail yang paling mewakili karakter dan ceritamu.</p></div>
          </div>
        </section>

        <section id="studio" className="bf-studio wrap">
          <div className="bf-studio-heading" data-reveal><span className="bf-kicker"><i/> YOUR IDEA, YOUR BRACELET</span><h2>Make it <em>yours.</em></h2><p>Atur model, warna, material, dan charm. Putar gelang untuk melihat detailnya dari berbagai sisi.</p></div>
          <div className="bf-studio-panel">
            <div className="bf-studio-preview" data-reveal>
              <div className="bf-studio-label"><span className="bf-live-dot"/> LIVE 3D PREVIEW</div>
              <Bracelet3DCanvas config={studioConfig} autoRotate={studioAutoRotate} enableZoom cameraDistance={3.9}/>
              <button className="bf-rotate-button" onClick={() => setStudioAutoRotate(v => !v)}><RotateCw size={14}/>{studioAutoRotate ? 'AUTO ROTATE ON' : 'MANUAL ROTATION'}</button>
              <span className="bf-preview-watermark">BLOOM FAERY · CUSTOM STUDIO</span>
            </div>
            <div className="bf-studio-controls" data-reveal>
              <span className="bf-kicker"><i/> CUSTOMISE YOUR PIECE</span>
              <h3>A little piece<br/>of <em>you.</em></h3>
              <label>01 — CHOOSE YOUR SILHOUETTE</label>
              <div className="bf-choice-grid">{styleOptions.map(([value, label]) => <button key={value} className={studioConfig.style === value ? 'selected' : ''} onClick={() => setStudioConfig(v => ({...v, style: value}))}>{label}</button>)}</div>
              <label>02 — PICK YOUR METAL</label>
              <div className="bf-swatches">{(Object.keys(METAL_PALETTE) as MetalFinish[]).map(m => <button key={m} title={METAL_PALETTE[m].label} aria-label={METAL_PALETTE[m].label} className={studioConfig.metal === m ? 'selected' : ''} style={{'--swatch': METAL_PALETTE[m].hex} as React.CSSProperties} onClick={() => setStudioConfig(v => ({...v, metal: m}))}/>)}</div>
              <label>03 — CHOOSE YOUR STONE</label>
              <div className="bf-swatches">{(Object.keys(STONE_PALETTE) as StoneColor[]).map(s => <button key={s} title={STONE_PALETTE[s].label} aria-label={STONE_PALETTE[s].label} className={studioConfig.stone === s ? 'selected' : ''} style={{'--swatch': STONE_PALETTE[s].hex} as React.CSSProperties} onClick={() => setStudioConfig(v => ({...v, stone: s}))}/>)}</div>
              <label>04 — ADD A LITTLE CHARM</label>
              <div className="bf-choice-grid">{charmOptions.map(([value, label]) => <button key={value} className={studioConfig.charm === value ? 'selected' : ''} onClick={() => setStudioConfig(v => ({...v, charm: value}))}>{label}</button>)}</div>
              <div className="bf-custom-total"><div><small>YOUR CUSTOM DESIGN</small><strong>Rp 199.000</strong></div><button disabled={isAdmin} onClick={addCustomDesign}>ADD YOUR DESIGN <ArrowRight size={15}/></button></div>
            </div>
          </div>
        </section>

        <section className="bf-last-call wrap" data-reveal>
          <div><span className="bf-kicker"><i/> A LITTLE SOMETHING FOR YOU</span><h2>Keep a little<br/><em>magic close.</em></h2><p>Temukan detail kecil yang membuat setiap hari terasa lebih personal.</p><button className="bf-button bf-button-light" onClick={() => scrollTo('collections')}>FIND YOUR PIECE <ArrowRight size={15}/></button></div>
          <div className="bf-last-call-art"><div className="bf-last-flower">✿</div><div className="bf-last-word">bloom<br/><em>faery</em></div><span>MADE WITH LOVE · WORN WITH JOY</span></div>
        </section>
      </main>

      <footer className="bf-footer">
        <div className="wrap">
          <div className="bf-footer-top"><div><button className="bf-footer-logo" onClick={() => window.scrollTo({top:0,behavior:'smooth'})}>bloom faery<span>✳</span></button><p>Little things. Lasting feelings.</p></div><div className="bf-footer-news"><span>LETTERS FROM OUR LITTLE WORLD</span><p>Berlangganan untuk kabar koleksi dan cerita terbaru.</p>{newsletterDone ? <div className="bf-news-success"><CheckCircle2 size={16}/> You're on the list. Thank you!</div> : <form onSubmit={submitNewsletter}><input type="email" required value={newsletterEmail} onChange={e => setNewsletterEmail(e.target.value)} placeholder="Your email address"/><button type="submit" aria-label="Subscribe"><ArrowRight size={17}/></button></form>}</div></div>
          <div className="bf-footer-bottom"><span>© 2026 BLOOM FAERY. MADE WITH LOVE.</span><div><button onClick={() => setRoute(user ? 'dashboard' : 'login')}>SELLER ACCESS</button><button onClick={() => scrollTo('collections')}>SHOP COLLECTION</button></div><span>JAKARTA · INDONESIA</span></div>
        </div>
      </footer>

      {cartOpen && <div className="bf-overlay" onClick={() => setCartOpen(false)}><aside className="bf-cart" onClick={e => e.stopPropagation()}>
        <div className="bf-cart-head"><div><span>YOUR LITTLE TREASURES</span><h3>Your bag ({cartCount})</h3></div><button onClick={() => setCartOpen(false)} aria-label="Tutup keranjang"><X/></button></div>
        <div className="bf-cart-items">
          {orderCode ? <div className="bf-order-success"><CheckCircle2 size={42}/><h3>Order received!</h3><p>Terima kasih sudah memilih Bloom Faery.</p><strong>{orderCode}</strong><button onClick={() => setCartOpen(false)}>CONTINUE EXPLORING</button></div> : cart.length === 0 ? <div className="bf-cart-empty"><ShoppingBag size={30}/><p>Your bag is waiting for a little magic.</p><button onClick={() => {setCartOpen(false);scrollTo('collections')}}>EXPLORE COLLECTION</button></div> : cart.map(item => <div className="bf-cart-item" key={item.product.id}><div className="bf-cart-thumb"><ProductArtwork product={item.product} compact/></div><div className="bf-cart-item-copy"><strong>{item.product.name}</strong><span>{formatIDR(item.product.price)}</span><div className="bf-quantity"><button onClick={() => updateCartQty(item.product.id,item.quantity-1)} aria-label="Kurangi"><Minus size={13}/></button><span>{item.quantity}</span><button onClick={() => updateCartQty(item.product.id,item.quantity+1)} aria-label="Tambah"><Plus size={13}/></button><button className="bf-remove" onClick={() => removeFromCart(item.product.id)} aria-label="Hapus"><Trash2 size={13}/></button></div></div></div>)}
        </div>
        {cart.length > 0 && !orderCode && <form className="bf-checkout" onSubmit={submitCheckout}><label>YOUR NAME<input required value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Nama lengkap"/></label><label>NOTE (OPTIONAL)<input value={orderNotes} onChange={e => setOrderNotes(e.target.value)} placeholder="Catatan pesanan"/></label><div className="bf-subtotal"><span>SUBTOTAL</span><strong>{formatIDR(cartTotal)}</strong></div><button disabled={checkingOut || isAdmin}>{checkingOut ? 'PROCESSING...' : 'CONTINUE TO CHECKOUT'} <ArrowRight size={15}/></button></form>}
      </aside></div>}

      <Bracelet3DInspectModal product={inspectProduct} onClose={() => setInspectProduct(null)} onAddToCart={product => addProduct(product)}/>
      <button className="bf-back-top" aria-label="Kembali ke atas" onClick={() => window.scrollTo({top:0,behavior:'smooth'})}><ChevronDown size={17}/></button>
    </div>
  );
};
