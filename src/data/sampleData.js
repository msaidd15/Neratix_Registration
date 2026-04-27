export const samplePackages = [
  {
    name: "Early Bird",
    description: "Akses event utama + e-certificate",
    price: 150000,
    isActive: true,
  },
  {
    name: "Regular",
    description: "Akses event + recording + e-certificate",
    price: 250000,
    isActive: true,
  },
  {
    name: "VIP",
    description: "Semua benefit + sesi eksklusif",
    price: 500000,
    isActive: true,
  },
];

export const sampleVouchers = [
  {
    code: "NERATIX50",
    isActive: true,
    validFrom: "2026-01-01T00:00:00.000Z",
    validUntil: "2026-12-31T23:59:59.000Z",
    quota: 200,
    usedCount: 0,
    type: "FIXED",
    value: 50000,
    maxDiscount: null,
    appliesToAll: true,
    packageIds: [],
  },
  {
    code: "VIP20",
    isActive: true,
    validFrom: "2026-01-01T00:00:00.000Z",
    validUntil: "2026-12-31T23:59:59.000Z",
    quota: 50,
    usedCount: 0,
    type: "PERCENT",
    value: 20,
    maxDiscount: 100000,
    appliesToAll: false,
    packageIds: [],
  },
];
