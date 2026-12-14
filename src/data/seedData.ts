import type { ExpenseRecord, Product, SaleRecord } from '../types';
import { offsetLocalDateKey } from '../lib/formatters';

export function createSeedProducts(): Product[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'prod-pearl-serenity',
      sku: 'LUN-PRL-01',
      name: 'Pearl Serenity Bracelet',
      description:
        'Gelang mutiara air tawar grade AAA berpadu spacer emas 18K vermeil dan liontin pearl drop elegan.',
      category: 'Beaded Pearl',
      price: 185000,
      costCogs: 68000,
      stock: 28,
      rating: 4.9,
      reviewsCount: 128,
      style3D: 'beaded',
      metalFinish: 'gold',
      stoneColor: 'freshwater-pearl',
      charmType: 'pearl-drop',
      isFeatured: true,
      createdAt: nowIso,
    },
    {
      id: 'prod-rose-quartz-halo',
      sku: 'LUN-RQZ-02',
      name: 'Rose Quartz Halo',
      description:
        'Batu natural Rose Quartz pilihan dengan finishing rose gold hangat untuk kilau lembut sehari-hari.',
      category: 'Natural Gemstone',
      price: 165000,
      costCogs: 59000,
      stock: 34,
      rating: 4.9,
      reviewsCount: 94,
      style3D: 'beaded',
      metalFinish: 'rose-gold',
      stoneColor: 'rose-quartz',
      charmType: 'heart',
      isFeatured: true,
      createdAt: nowIso,
    },
    {
      id: 'prod-aurelia-twist-cuff',
      sku: 'LUN-TWB-03',
      name: 'Aurelia Twist Bangle',
      description:
        'Bangle ulir berlapis emas 18K tahan pudar dengan siluet minimalis modern yang mudah di-stack.',
      category: 'Sculpted Metal',
      price: 229000,
      costCogs: 85000,
      stock: 19,
      rating: 4.8,
      reviewsCount: 76,
      style3D: 'twisted-bangle',
      metalFinish: 'gold',
      stoneColor: 'champagne',
      charmType: 'none',
      isFeatured: true,
      createdAt: nowIso,
    },
    {
      id: 'prod-celeste-charm-chain',
      sku: 'LUN-CHN-04',
      name: 'Celeste Star Charm Chain',
      description:
        'Rantai link sterling silver dengan liontin bintang berukir dan batu solitaire berkilau.',
      category: 'Charm Chain',
      price: 198000,
      costCogs: 74000,
      stock: 22,
      rating: 5.0,
      reviewsCount: 64,
      style3D: 'charm-chain',
      metalFinish: 'silver',
      stoneColor: 'amethyst',
      charmType: 'star',
      isFeatured: true,
      createdAt: nowIso,
    },
    {
      id: 'prod-obsidian-silk-cord',
      sku: 'LUN-OBS-05',
      name: 'Obsidian Silk Knot',
      description:
        'Anyaman tali sutra premium tahan air dipadukan batu obsidian matte dan bar emas minimalis.',
      category: 'Braided Cord',
      price: 135000,
      costCogs: 45000,
      stock: 41,
      rating: 4.8,
      reviewsCount: 53,
      style3D: 'braided-silk',
      metalFinish: 'obsidian-metal',
      stoneColor: 'obsidian',
      charmType: 'solitaire',
      isFeatured: false,
      createdAt: nowIso,
    },
    {
      id: 'prod-emerald-jade-harmony',
      sku: 'LUN-JDE-06',
      name: 'Jade Harmony Stack',
      description:
        'Kombinasi giok hijau alami dan aksen gold vermeil yang menghadirkan nuansa tenang dan mewah.',
      category: 'Natural Gemstone',
      price: 210000,
      costCogs: 79000,
      stock: 15,
      rating: 4.9,
      reviewsCount: 41,
      style3D: 'beaded',
      metalFinish: 'gold',
      stoneColor: 'emerald-jade',
      charmType: 'solitaire',
      isFeatured: false,
      createdAt: nowIso,
    },
    {
      id: 'prod-fairy-tide',
      sku: 'BF-FT-001',
      name: 'Fairy Tide',
      description: 'Gelang dusty pink dengan detail renda lembut, pita kecil, dan aksen mutiara.',
      category: 'Fairy Collection',
      price: 89000,
      costCogs: 32000,
      stock: 12,
      rating: 5.0,
      reviewsCount: 0,
      style3D: 'fairy-tide',
      metalFinish: 'rose-gold',
      stoneColor: 'freshwater-pearl',
      charmType: 'pearl-drop',
      isFeatured: true,
      createdAt: nowIso,
    },
    {
      id: 'prod-dottie',
      sku: 'BF-DT-002',
      name: 'Dottie',
      description: 'Gelang kain putih lembut dengan motif polkadot hitam yang playful.',
      category: 'Fairy Collection',
      price: 69000,
      costCogs: 25000,
      stock: 12,
      rating: 5.0,
      reviewsCount: 0,
      style3D: 'dottie',
      metalFinish: 'silver',
      stoneColor: 'obsidian',
      charmType: 'none',
      isFeatured: true,
      createdAt: nowIso,
    },
    {
      id: 'prod-rose-blossom',
      sku: 'BF-RB-003',
      name: 'Rose Blossom',
      description: 'Gelang pink dengan hiasan bunga mungil dan detail mutiara bernuansa romantis.',
      category: 'Fairy Collection',
      price: 99000,
      costCogs: 36000,
      stock: 12,
      rating: 5.0,
      reviewsCount: 0,
      style3D: 'rose-blossom',
      metalFinish: 'rose-gold',
      stoneColor: 'freshwater-pearl',
      charmType: 'pearl-drop',
      isFeatured: true,
      createdAt: nowIso,
    },
  ];
}

export function createSeedSales(products: Product[], now: Date = new Date()): SaleRecord[] {
  const bySku = (idx: number) => products[idx % products.length];

  const templates: Array<{
    dayOffset: number;
    hour: number;
    minute: number;
    prodIdx: number;
    qty: number;
    customer: string;
    channel: SaleRecord['channel'];
    status: SaleRecord['status'];
    notes: string;
  }> = [
    // Hari ini (offset 0)
    {
      dayOffset: 0,
      hour: 9,
      minute: 18,
      prodIdx: 0,
      qty: 2,
      customer: 'Nadia Kusuma',
      channel: 'Brand Store 3D',
      status: 'Selesai',
      notes: 'Request gift box pita dusty rose',
    },
    {
      dayOffset: 0,
      hour: 11,
      minute: 42,
      prodIdx: 1,
      qty: 3,
      customer: 'Clarissa Tan',
      channel: 'Instagram Shop',
      status: 'Dikirim',
      notes: 'Ukuran wrist 15cm',
    },
    {
      dayOffset: 0,
      hour: 13,
      minute: 10,
      prodIdx: 2,
      qty: 1,
      customer: 'Raka Pratama',
      channel: 'TikTok Shop',
      status: 'Diproses',
      notes: 'Hadiah ulang tahun + kartu ucapan',
    },
    {
      dayOffset: 0,
      hour: 13,
      minute: 55,
      prodIdx: 3,
      qty: 2,
      customer: 'Salsa Putri',
      channel: 'WhatsApp Direct',
      status: 'Selesai',
      notes: 'Repeat order paket couple',
    },
    // Kemarin (offset -1)
    {
      dayOffset: -1,
      hour: 10,
      minute: 15,
      prodIdx: 1,
      qty: 4,
      customer: 'Bella Maharani',
      channel: 'Brand Store 3D',
      status: 'Selesai',
      notes: 'Bridesmaid set 4 pcs',
    },
    {
      dayOffset: -1,
      hour: 14,
      minute: 30,
      prodIdx: 0,
      qty: 2,
      customer: 'Dinda Permata',
      channel: 'Shopee',
      status: 'Selesai',
      notes: 'Pengiriman reguler',
    },
    {
      dayOffset: -1,
      hour: 16,
      minute: 45,
      prodIdx: 4,
      qty: 3,
      customer: 'Kevin Wijaya',
      channel: 'TikTok Shop',
      status: 'Selesai',
      notes: 'Varian hitam matte',
    },
    {
      dayOffset: -1,
      hour: 19,
      minute: 5,
      prodIdx: 5,
      qty: 1,
      customer: 'Vina Aurelia',
      channel: 'Instagram Shop',
      status: 'Dibatalkan',
      notes: 'Pembeli batal ganti varian',
    },
    // -2 hari lalu
    {
      dayOffset: -2,
      hour: 11,
      minute: 20,
      prodIdx: 2,
      qty: 2,
      customer: 'Tania Halim',
      channel: 'Brand Store 3D',
      status: 'Selesai',
      notes: 'Stack 2 bangle emas',
    },
    {
      dayOffset: -2,
      hour: 15,
      minute: 40,
      prodIdx: 3,
      qty: 3,
      customer: 'Maya Sari',
      channel: 'Shopee',
      status: 'Selesai',
      notes: 'Bungkus bubble wrap tebal',
    },
    // -3 hari lalu
    {
      dayOffset: -3,
      hour: 12,
      minute: 10,
      prodIdx: 0,
      qty: 5,
      customer: 'Hana Lestari',
      channel: 'Pop-up Studio',
      status: 'Selesai',
      notes: 'Pembelian langsung booth weekend',
    },
    {
      dayOffset: -3,
      hour: 17,
      minute: 50,
      prodIdx: 1,
      qty: 2,
      customer: 'Farel Putra',
      channel: 'WhatsApp Direct',
      status: 'Selesai',
      notes: 'Same day courier',
    },
    // -4 s/d -12 hari lalu untuk grafik historis & P&L multi-hari
    { dayOffset: -4, hour: 14, minute: 12, prodIdx: 5, qty: 3, customer: 'Grace Natalia', channel: 'Brand Store 3D', status: 'Selesai', notes: '' },
    { dayOffset: -5, hour: 16, minute: 30, prodIdx: 1, qty: 4, customer: 'Amara Dewi', channel: 'Instagram Shop', status: 'Selesai', notes: '' },
    { dayOffset: -6, hour: 11, minute: 5, prodIdx: 2, qty: 2, customer: 'Dimas Aditya', channel: 'TikTok Shop', status: 'Selesai', notes: '' },
    { dayOffset: -7, hour: 13, minute: 22, prodIdx: 0, qty: 3, customer: 'Kezia Olivia', channel: 'Brand Store 3D', status: 'Selesai', notes: '' },
    { dayOffset: -8, hour: 18, minute: 40, prodIdx: 3, qty: 2, customer: 'Naufal Hakim', channel: 'Shopee', status: 'Selesai', notes: '' },
    { dayOffset: -9, hour: 15, minute: 15, prodIdx: 4, qty: 5, customer: 'Larasati Ayu', channel: 'Pop-up Studio', status: 'Selesai', notes: '' },
    { dayOffset: -10, hour: 10, minute: 45, prodIdx: 1, qty: 3, customer: 'Celine Gunawan', channel: 'Instagram Shop', status: 'Selesai', notes: '' },
    { dayOffset: -11, hour: 14, minute: 5, prodIdx: 0, qty: 2, customer: 'Tiara Andini', channel: 'Brand Store 3D', status: 'Selesai', notes: '' },
    { dayOffset: -12, hour: 16, minute: 18, prodIdx: 2, qty: 3, customer: 'Rizky Ramadhan', channel: 'TikTok Shop', status: 'Selesai', notes: '' },
  ];

  return templates.map((item, idx) => {
    const product = bySku(item.prodIdx);
    const dateKey = offsetLocalDateKey(item.dayOffset, now);
    const [y, m, d] = dateKey.split('-').map(Number);
    const createdObj = new Date(y, m - 1, d, item.hour, item.minute, 0);

    return {
      id: `sale-seed-${idx + 1}`,
      orderCode: `#LN${10480 - idx}`,
      recordDate: dateKey,
      productId: product.id,
      productName: product.name,
      customerName: item.customer,
      quantity: item.qty,
      unitPrice: product.price,
      unitCost: product.costCogs,
      totalAmount: product.price * item.qty,
      totalCogs: product.costCogs * item.qty,
      channel: item.channel,
      status: item.status,
      notes: item.notes,
      createdAt: createdObj.toISOString(),
    };
  });
}

export function createSeedExpenses(now: Date = new Date()): ExpenseRecord[] {
  const templates: Array<{
    dayOffset: number;
    hour: number;
    title: string;
    category: ExpenseRecord['category'];
    amount: number;
    method: ExpenseRecord['paymentMethod'];
    vendor: string;
    notes: string;
  }> = [
    // Hari ini
    {
      dayOffset: 0,
      hour: 8,
      title: 'Restock Mutiara Air Tawar & Spacer 18K',
      category: 'Bahan Baku & Manik',
      amount: 320000,
      method: 'Transfer Bank',
      vendor: 'Supplier Manik Nusantara',
      notes: 'Batch mutiara 6mm untuk stok minggu ini',
    },
    {
      dayOffset: 0,
      hour: 10,
      title: 'Iklan Instagram & TikTok Ads Harian',
      category: 'Iklan & Endorse',
      amount: 150000,
      method: 'QRIS',
      vendor: 'Meta & TikTok Ads',
      notes: 'Campaign koleksi Rose Quartz',
    },
    // Kemarin
    {
      dayOffset: -1,
      hour: 9,
      title: 'Cetak Hardbox Velvet Dusty Rose (50 pcs)',
      category: 'Kemasan & Kotak',
      amount: 275000,
      method: 'Transfer Bank',
      vendor: 'PackCraft Studio',
      notes: 'Include pouch suede & thank you card',
    },
    {
      dayOffset: -1,
      hour: 17,
      title: 'Biaya Kirim & Pick-up Kurir Express',
      category: 'Ongkir & Logistik',
      amount: 85000,
      method: 'E-Wallet',
      vendor: 'J&T / SiCepat',
      notes: 'Subsidi gratis ongkir pelanggan',
    },
    // Hari-hari sebelumnya
    {
      dayOffset: -2,
      hour: 13,
      title: 'Pembelian Batu Rose Quartz & Giok Grade A',
      category: 'Bahan Baku & Manik',
      amount: 410000,
      method: 'Transfer Bank',
      vendor: 'GemStone Surabaya',
      notes: '',
    },
    {
      dayOffset: -3,
      hour: 10,
      title: 'Sewa Booth Pop-up Weekend Market',
      category: 'Operasional Studio',
      amount: 350000,
      method: 'Transfer Bank',
      vendor: 'Senopati Creative Hub',
      notes: '',
    },
    {
      dayOffset: -5,
      hour: 14,
      title: 'Micro-Influencer Endorsement Gelang',
      category: 'Iklan & Endorse',
      amount: 300000,
      method: 'Transfer Bank',
      vendor: 'Talenta Studio',
      notes: '2 Reels + 3 Story',
    },
    {
      dayOffset: -7,
      hour: 11,
      title: 'Pembelian Tali Sutra & Clasp Magnetik',
      category: 'Bahan Baku & Manik',
      amount: 245000,
      method: 'QRIS',
      vendor: 'Beads & Findings ID',
      notes: '',
    },
    {
      dayOffset: -9,
      hour: 15,
      title: 'Pita Satin, Bubble Mailer & Stiker Segel',
      category: 'Kemasan & Kotak',
      amount: 165000,
      method: 'E-Wallet',
      vendor: 'Toko Kemas Jaya',
      notes: '',
    },
    {
      dayOffset: -11,
      hour: 12,
      title: 'Listrik, WiFi & Perlengkapan Kerja Studio',
      category: 'Operasional Studio',
      amount: 280000,
      method: 'Transfer Bank',
      vendor: 'Operasional Bulanan',
      notes: '',
    },
  ];

  return templates.map((item, idx) => {
    const dateKey = offsetLocalDateKey(item.dayOffset, now);
    const [y, m, d] = dateKey.split('-').map(Number);
    const createdObj = new Date(y, m - 1, d, item.hour, 30, 0);

    return {
      id: `exp-seed-${idx + 1}`,
      recordDate: dateKey,
      title: item.title,
      category: item.category,
      amount: item.amount,
      paymentMethod: item.method,
      vendor: item.vendor,
      notes: item.notes,
      createdAt: createdObj.toISOString(),
    };
  });
}
