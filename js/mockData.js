// SVG templates to keep UI clean, vector-based and premium
const SVGs = {
  laptopSwift: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23131520"/><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%238a2be2"/><stop offset="100%" stop-color="%234a00e0"/></linearGradient></defs><rect x="200" y="150" width="400" height="250" rx="12" fill="url(%23g1)" stroke="%233a3d52" stroke-width="4"/><rect x="220" y="170" width="360" height="210" rx="6" fill="%230f1015"/><path d="M150,400 L650,400 L660,420 L140,420 Z" fill="%232c2f3d"/><rect x="360" y="420" width="80" height="6" rx="3" fill="%231e212b"/><circle cx="400" cy="160" r="3" fill="%23ffffff" opacity="0.3"/><path d="M300,240 L500,240 M300,280 L450,280 M300,320 L400,320" stroke="%238a2be2" stroke-width="4" stroke-linecap="round" opacity="0.8"/></svg>`,
  laptopAspire: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23131520"/><defs><linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2300b4db"/><stop offset="100%" stop-color="%230083b0"/></linearGradient></defs><rect x="200" y="150" width="400" height="250" rx="12" fill="url(%23g2)" stroke="%233a3d52" stroke-width="4"/><rect x="220" y="170" width="360" height="210" rx="6" fill="%230f1015"/><path d="M150,400 L650,400 L660,420 L140,420 Z" fill="%232c2f3d"/><rect x="360" y="420" width="80" height="6" rx="3" fill="%231e212b"/><circle cx="400" cy="160" r="3" fill="%23ffffff" opacity="0.3"/><path d="M300,240 L480,240 M300,280 L420,280 M300,320 L460,320" stroke="%2300b4db" stroke-width="4" stroke-linecap="round" opacity="0.8"/></svg>`,
  monitorPredator: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23131520"/><defs><linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23ff416c"/><stop offset="100%" stop-color="%23ff4b2b"/></linearGradient></defs><rect x="150" y="100" width="500" height="280" rx="8" fill="url(%23g3)" stroke="%233a3d52" stroke-width="4"/><rect x="165" y="115" width="470" height="250" rx="4" fill="%230f1015"/><path d="M370,380 L430,380 L450,480 L350,480 Z" fill="%232c2f3d"/><rect x="300" y="480" width="200" height="15" rx="5" fill="%231e212b"/><path d="M250,200 L550,200 M250,240 L450,240 M250,280 L350,280" stroke="%23ff416c" stroke-width="4" stroke-linecap="round" opacity="0.8"/></svg>`,
  monitorNitro: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23131520"/><defs><linearGradient id="g4" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23f857a6"/><stop offset="100%" stop-color="%23ff5858"/></linearGradient></defs><rect x="150" y="100" width="500" height="280" rx="8" fill="url(%23g4)" stroke="%233a3d52" stroke-width="4"/><rect x="165" y="115" width="470" height="250" rx="4" fill="%230f1015"/><path d="M370,380 L430,380 L450,480 L350,480 Z" fill="%232c2f3d"/><rect x="300" y="480" width="200" height="15" rx="5" fill="%231e212b"/><circle cx="400" cy="240" r="50" fill="none" stroke="%23f857a6" stroke-width="4" opacity="0.8"/></svg>`,
  mouse: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23131520"/><defs><linearGradient id="g5" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2311998e"/><stop offset="100%" stop-color="%2338ef7d"/></linearGradient></defs><rect x="320" y="150" width="160" height="280" rx="80" fill="%231e212b" stroke="url(%23g5)" stroke-width="4"/><path d="M400,150 L400,290 M320,290 L480,290" stroke="%233a3d52" stroke-width="3"/><rect x="388" y="190" width="24" height="40" rx="12" fill="url(%23g5)"/></svg>`,
  keyboard: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23131520"/><defs><linearGradient id="g6" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23fc00ff"/><stop offset="100%" stop-color="%2300fffc"/></linearGradient></defs><rect x="150" y="200" width="500" height="180" rx="12" fill="%231e212b" stroke="url(%23g6)" stroke-width="4"/><rect x="180" y="230" width="50" height="30" rx="4" fill="%232c2f3d"/><rect x="240" y="230" width="50" height="30" rx="4" fill="%232c2f3d"/><rect x="300" y="230" width="50" height="30" rx="4" fill="%232c2f3d"/><rect x="360" y="230" width="50" height="30" rx="4" fill="%232c2f3d"/><rect x="420" y="230" width="50" height="30" rx="4" fill="%232c2f3d"/><rect x="480" y="230" width="50" height="30" rx="4" fill="%232c2f3d"/><rect x="540" y="230" width="80" height="30" rx="4" fill="%232c2f3d"/><rect x="180" y="280" width="70" height="30" rx="4" fill="%232c2f3d"/><rect x="260" y="280" width="240" height="30" rx="4" fill="url(%23g6)" opacity="0.8"/><rect x="510" y="280" width="110" height="30" rx="4" fill="%232c2f3d"/></svg>`,
  backpack: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23131520"/><defs><linearGradient id="g7" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23ff9900"/><stop offset="100%" stop-color="%23ff5500"/></linearGradient></defs><path d="M300,180 C300,120 500,120 500,180 L520,450 C520,480 480,500 400,500 C320,500 280,480 280,450 Z" fill="%231e212b" stroke="url(%23g7)" stroke-width="4"/><path d="M330,300 L470,300 L450,450 L350,450 Z" fill="%232c2f3d" stroke="%233a3d52" stroke-width="2"/><path d="M300,180 L500,180" stroke="url(%23g7)" stroke-width="3"/></svg>`
};

export const initialProducts = [
  {
    id: "acer-predator-helios-16",
    name: "Acer Predator Helios 16",
    category: "laptops",
    price: 24500000,
    oldPrice: 28000000,
    discount: 13,
    rating: 4.9,
    reviewsCount: 124,
    images: [
      "./assets/acer_predator.png",
      SVGs.laptopSwift,
      SVGs.laptopAspire
    ],
    description: "Predator Helios 16 - bu haqiqiy o'yin giganti. Intel Core i9 protsessori va NVIDIA GeForce RTX 4080 grafik kartasi bilan jihozlangan ushbu noutbuk sizga eng og'ir o'yinlar va 3D grafika ishlarida cheksiz quvvat beradi. Kuchaytirilgan AeroBlade 3D sovutish tizimi va 240Hz IPS ekrani o'yin jarayonini maksimal darajada ravon qiladi.",
    specs: {
      "Protsessor": "Intel Core i9-13900HX (up to 5.4 GHz)",
      "Tezkor xotira (RAM)": "32 GB DDR5 5600MHz",
      "Doimiy xotira (SSD)": "2 TB PCIe Gen4 NVMe M.2 SSD",
      "Grafika (GPU)": "NVIDIA GeForce RTX 4080 12GB GDDR6",
      "Ekran": "16 WQXGA (2560x1600) IPS, 240Hz, G-Sync, 500 nits",
      "Operatsion tizim": "Windows 11 Home",
      "Og'irligi": "2.6 kg",
      "Kafolat": "1 yil"
    },
    popular: true,
    newArrival: false
  },
  {
    id: "acer-swift-go-14",
    name: "Acer Swift Go 14 OLED",
    category: "laptops",
    price: 11200000,
    oldPrice: 12500000,
    discount: 10,
    rating: 4.7,
    reviewsCount: 78,
    images: [
      SVGs.laptopSwift,
      SVGs.laptopAspire
    ],
    description: "Acer Swift Go 14 - yengillik va yuqori unumdorlikning mukammal uyg'unligi. Uning 2.8K OLED ekrani ranglarni ajoyib aniqlikda ko'rsatib beradi. Noutbuk alyuminiy korpusi, uzoq muddatga chiquvchi batareyasi va ixcham o'lchamlari bilan yo'lda ishlash uchun eng yaxshi tanlovdir.",
    specs: {
      "Protsessor": "AMD Ryzen 7 7840U (up to 5.1 GHz)",
      "Tezkor xotira (RAM)": "16 GB LPDDR5X",
      "Doimiy xotira (SSD)": "512 GB PCIe NVMe M.2 SSD",
      "Grafika (GPU)": "AMD Radeon 780M Graphics",
      "Ekran": "14 2.8K (2880x1800) OLED, 90Hz, 100% DCI-P3",
      "Operatsion tizim": "Windows 11 Home",
      "Og'irligi": "1.25 kg",
      "Kafolat": "1 yil"
    },
    popular: true,
    newArrival: true
  },
  {
    id: "acer-aspire-5",
    name: "Acer Aspire 5 A515",
    category: "laptops",
    price: 6800000,
    oldPrice: 7500000,
    discount: 9,
    rating: 4.5,
    reviewsCount: 231,
    images: [
      SVGs.laptopAspire,
      SVGs.laptopSwift
    ],
    description: "Kundalik vazifalar, o'qish va ofis ishlari uchun ideal noutbuk. Kuchli Intel Core i5 protsessori, tezkor SSD xotirasi va Full HD ekrani bilan sizning barcha ishlaringiz tez va qulay bajariladi. Yupqa ramkali ekrani ko'rish burchagini kengaytiradi.",
    specs: {
      "Protsessor": "Intel Core i5-1235U (up to 4.4 GHz)",
      "Tezkor xotira (RAM)": "8 GB DDR4 3200MHz",
      "Doimiy xotira (SSD)": "512 GB NVMe SSD",
      "Grafika (GPU)": "Intel Iris Xe Graphics",
      "Ekran": "15.6 Full HD (1920x1080) IPS, Matte",
      "Operatsion tizim": "FreeDOS (Linux)",
      "Og'irligi": "1.76 kg",
      "Kafolat": "1 yil"
    },
    popular: false,
    newArrival: false
  },
  {
    id: "acer-predator-x34",
    name: "Acer Predator X34 Gaming Monitor",
    category: "monitors",
    price: 13900000,
    oldPrice: 15500000,
    discount: 10,
    rating: 4.8,
    reviewsCount: 36,
    images: [
      SVGs.monitorPredator,
      SVGs.monitorNitro
    ],
    description: "Predator X34 - kavisli (curved) ultra-keng geyming monitori. U sizni o'yin dunyosining markaziga olib kiradi. NVIDIA G-Sync texnologiyasi, 180Hz yangilanish tezligi va 1ms javob qaytarish vaqti bilan tasvir yirtilishlarisiz o'ta ravon harakatni ta'minlaydi.",
    specs: {
      "Ekran o'lchami": "34 dyuym Curved 1900R",
      "Ruxsat (Resolution)": "UWQHD (3440 x 1440)",
      "Matritsa turi": "IPS",
      "Yangilanish tezligi": "180Hz overclocked",
      "Javob berish vaqti": "1 ms (G to G)",
      "Yorqinlik": "400 nits (VESA DisplayHDR 400)",
      "Portlar": "DisplayPort, HDMI, USB Hub",
      "Kafolat": "2 yil"
    },
    popular: true,
    newArrival: true
  },
  {
    id: "acer-nitro-vg270",
    name: "Acer Nitro VG270 IPS 165Hz",
    category: "monitors",
    price: 3400000,
    oldPrice: 3800000,
    discount: 11,
    rating: 4.6,
    reviewsCount: 189,
    images: [
      SVGs.monitorNitro,
      SVGs.monitorPredator
    ],
    description: "Hamyonbop va sifatli geymerlar monitori. 27 dyuymli IPS panel ranglarning tabiiyligi va keng ko'rish burchagini kafolatlaydi. AMD FreeSync Premium va 165Hz chastota o'yinlarda muammosiz harakatlanish imkonini beradi.",
    specs: {
      "Ekran o'lchami": "27 dyuym",
      "Ruxsat (Resolution)": "Full HD (1920 x 1080)",
      "Matritsa turi": "IPS",
      "Yangilanish tezligi": "165Hz",
      "Javob berish vaqti": "1 ms (Visual Response Boost)",
      "Yorqinlik": "250 nits",
      "Portlar": "2x HDMI, 1x DisplayPort",
      "Kafolat": "1 yil"
    },
    popular: false,
    newArrival: false
  },
  {
    id: "acer-predator-cestus-330",
    name: "Acer Predator Cestus 330 Mouse",
    category: "accessories",
    price: 850000,
    oldPrice: 950000,
    discount: 10,
    rating: 4.7,
    reviewsCount: 54,
    images: [
      SVGs.mouse
    ],
    description: "Predator Cestus 330 - professional geymerlar uchun ergonomik sichqoncha. Pixart 3335 optik sensori 16,000 DPI gacha aniqlikni ta'minlaydi. 5 ta dasturlashtiriladigan tugma va 16.8 million rangli RGB yoritish tizimiga ega.",
    specs: {
      "Sensor turi": "Optik Pixart PMW3335",
      "Ruxsat": "16,000 DPI",
      "Tugmalar soni": "7 ta (5 tasi dasturlanuvchi)",
      "Ulanish turi": "Simli USB (oltin suvi yuritilgan)",
      "RGB yoritish": "Bor (Cayan RGB)",
      "Kabel uzunligi": "1.8 m"
    },
    popular: false,
    newArrival: true
  },
  {
    id: "acer-predator-akeyboard",
    name: "Acer Predator Aether 300 Keyboard",
    category: "accessories",
    price: 1800000,
    oldPrice: 2100000,
    discount: 14,
    rating: 4.8,
    reviewsCount: 42,
    images: [
      SVGs.keyboard
    ],
    description: "Mexanik geymerlar klaviaturasi. Moviy kalitlar (Blue Switches) bilan ajoyib taktil aloqa va yoqimli tovushga ega. Har bir tugma alohida RGB yoritishga va to'liq Anti-Ghosting texnologiyasiga ega.",
    specs: {
      "Klaviatura turi": "Mexanik",
      "Kalitlar turi": "Outemu Blue (mexanik)",
      "Yoritish tizimi": "Har bir tugma uchun RGB (10+ rejimlar)",
      "Korpus": "Aviatsiya alyuminiyi",
      "Ulanish": "Simli (USB-C to dynamic USB-A)"
    },
    popular: true,
    newArrival: false
  },
  {
    id: "acer-predator-backpack",
    name: "Acer Predator Rolltop Backpack 15.6",
    category: "accessories",
    price: 1100000,
    oldPrice: 1300000,
    discount: 15,
    rating: 4.9,
    reviewsCount: 96,
    images: [
      SVGs.backpack
    ],
    description: "Noutbuk va aksessuarlar uchun suv o'tkazmaydigan, o'ta chidamli sayohat xaltasi. Yuk ko'tarish hajmini oshirish uchun rolltop yuqori qismiga ega. Ichki yumshoq bo'linmalari qimmatbaho texnikalaringizni zarbalardan himoya qiladi.",
    specs: {
      "Sig'imi": "22 Litr",
      "Mos keladigan o'lcham": "15.6 dyuymgacha bo'lgan noutbuklar",
      "Material": "Suv o'tmaydigan poliester / neylon",
      "Qo'shimcha cho'ntaklar": "Bor (yashirin cho'ntaklar va shisha ushlagich)",
      "Og'irligi": "0.85 kg"
    },
    popular: false,
    newArrival: false
  }
];

export const initialUsers = [
  {
    id: "usr-admin",
    name: "Admin",
    surname: "MiniShop",
    email: "admin@minishop.uz",
    phone: "+998901234567",
    address: "Toshkent shahri, Yunusobod tumani",
    password: "admin123", // Real hashing can be mocked or basic compared
    role: "admin",
    wishlist: []
  },
  {
    id: "usr-demo",
    name: "Kamron",
    surname: "Karimov",
    email: "kamron@gmail.com",
    phone: "+998997654321",
    address: "Samarqand shahri, Registon ko'chasi 12-uy",
    password: "user123",
    role: "user",
    wishlist: ["acer-swift-go-14"]
  }
];

export const initialPromoCodes = [
  { code: "PROMO10", discountPercent: 10, minSum: 1000000 },
  { code: "ACER20", discountPercent: 20, minSum: 10000000 },
  { code: "WELCOME", discountPercent: 5, minSum: 100000 }
];

export const initialOrders = [
  {
    id: "ORD-98231",
    userId: "usr-demo",
    userName: "Kamron Karimov",
    phone: "+998997654321",
    address: "Samarqand shahri, Registon ko'chasi 12-uy",
    date: "2026-05-18T10:30:00Z",
    items: [
      {
        productId: "acer-nitro-vg270",
        name: "Acer Nitro VG270 IPS 165Hz",
        price: 3400000,
        quantity: 1
      }
    ],
    deliveryMethod: "standard",
    paymentMethod: "payme",
    promoUsed: null,
    discountAmount: 0,
    totalAmount: 3400000,
    status: "yetkazilgan" // yangi, tasdiqlangan, jo'natilgan, yetkazilgan, bekor qilingan
  },
  {
    id: "ORD-12093",
    userId: "usr-demo",
    userName: "Kamron Karimov",
    phone: "+998997654321",
    address: "Samarqand shahri, Registon ko'chasi 12-uy",
    date: "2026-05-20T08:15:00Z",
    items: [
      {
        productId: "acer-predator-cestus-330",
        name: "Acer Predator Cestus 330 Mouse",
        price: 850000,
        quantity: 2
      }
    ],
    deliveryMethod: "express",
    paymentMethod: "click",
    promoUsed: "PROMO10",
    discountAmount: 170000,
    totalAmount: 1530000,
    status: "yangi"
  }
];
