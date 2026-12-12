require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const Category = require("../models/category");
const Product = require("../models/product");
const User = require("../models/users");

const categories = [
  {
    name: "Online UPS",
    slug: "online-ups",
    icon: "⚡",
    description: "High-performance online double conversion UPS systems for IT & data centers",
  },
  {
    name: "Three Phase UPS",
    slug: "three-phase-ups",
    icon: "🔌",
    description: "Industrial three phase UPS for critical power backup",
  },
  {
    name: "Industrial UPS Systems",
    slug: "industrial-ups-systems",
    icon: "🏭",
    description: "Heavy-duty industrial UPS for manufacturing & data centers",
  },
  {
    name: "IGBT Online UPS",
    slug: "igbt-online-ups",
    icon: "🔋",
    description: "Advanced IGBT-based online UPS systems with high efficiency",
  },
  {
    name: "Refurbished UPS",
    slug: "refurbished-ups",
    icon: "♻️",
    description: "Quality refurbished UPS with warranty at competitive prices",
  },
  {
    name: "UPS Rental",
    slug: "ups-rental",
    icon: "📦",
    description: "Industrial UPS on rent across Delhi NCR & PAN India",
  },
  {
    name: "Used UPS",
    slug: "used-ups",
    icon: "🔄",
    description: "Pre-owned UPS systems tested and certified",
  },
  {
    name: "UPS Repairing Services",
    slug: "ups-repairing-services",
    icon: "🔧",
    description: "Expert UPS repair, AMC and maintenance services",
  },
  {
    name: "UPS Batteries & Accessories",
    slug: "ups-batteries-accessories",
    icon: "🔋",
    description: "SMF VRLA batteries, battery banks and UPS accessories",
  },
  {
    name: "Servo Stabilizers",
    slug: "servo-stabilizers",
    icon: "📊",
    description: "Single & three phase servo voltage stabilizers",
  },
];

const productTemplates = {
  "online-ups": [
    { cap: "1 kVA", price: 18500 },
    { cap: "3 kVA", price: 42000 },
    { cap: "6 kVA", price: 68000 },
    { cap: "10 kVA", price: 95000 },
    { cap: "20 kVA", price: 185000 },
  ],
  "three-phase-ups": [
    { cap: "10 kVA", price: 95000 },
    { cap: "20 kVA", price: 165000 },
    { cap: "30 kVA", price: 245000 },
    { cap: "40 kVA", price: 315000 },
    { cap: "60 kVA", price: 465000 },
  ],
  "industrial-ups-systems": [
    { cap: "10 kVA", price: 95000 },
    { cap: "50 kVA", price: 315000 },
    { cap: "100 kVA", price: 625000 },
    { cap: "160 kVA", price: 975000 },
    { cap: "200 kVA", price: 1150000 },
  ],
  "igbt-online-ups": [
    { cap: "10 kVA", price: 105000 },
    { cap: "30 kVA", price: 265000 },
    { cap: "60 kVA", price: 485000 },
    { cap: "120 kVA", price: 875000 },
    { cap: "220 kVA", price: 1150000 },
  ],
  "refurbished-ups": [
    { cap: "10 kVA", price: 65000 },
    { cap: "20 kVA", price: 115000 },
    { cap: "40 kVA", price: 225000 },
    { cap: "80 kVA", price: 425000 },
    { cap: "160 kVA", price: 575000 },
  ],
  "ups-rental": [
    { cap: "10 kVA", price: 8500 },
    { cap: "20 kVA", price: 15000 },
    { cap: "50 kVA", price: 35000 },
    { cap: "100 kVA", price: 65000 },
    { cap: "350 kVA", price: 110000 },
  ],
  "used-ups": [
    { cap: "5 kVA", price: 35000 },
    { cap: "10 kVA", price: 55000 },
    { cap: "20 kVA", price: 95000 },
    { cap: "40 kVA", price: 185000 },
    { cap: "80 kVA", price: 325000 },
  ],
  "ups-repairing-services": [
    { cap: "AMC Basic", price: 5000 },
    { cap: "AMC Standard", price: 12000 },
    { cap: "AMC Premium", price: 25000 },
    { cap: "On-Site Repair", price: 3500 },
    { cap: "Battery Replacement", price: 8000 },
  ],
  "ups-batteries-accessories": [
    { cap: "7 Ah 12V", price: 800 },
    { cap: "42 Ah 12V", price: 3200 },
    { cap: "65 Ah 12V", price: 4800 },
    { cap: "100 Ah 12V", price: 7200 },
    { cap: "150 Ah 12V", price: 10500 },
  ],
  "servo-stabilizers": [
    { cap: "5 kVA Single Phase", price: 12500 },
    { cap: "10 kVA Single Phase", price: 22000 },
    { cap: "15 kVA Three Phase", price: 45000 },
    { cap: "30 kVA Three Phase", price: 85000 },
    { cap: "50 kVA Three Phase", price: 135000 },
  ],
};

function buildProducts(categorySlug, categoryName) {
  const templates = productTemplates[categorySlug] || [];
  const isRental = categorySlug === "ups-rental";
  const isService = categorySlug === "ups-repairing-services";
  const isBattery = categorySlug === "ups-batteries-accessories";
  const isStabilizer = categorySlug === "servo-stabilizers";

  return templates.map((t, i) => {
    const slugBase = categorySlug.replace(/-/g, "");
    const slug = `${slugBase}-${t.cap.toLowerCase().replace(/\s+/g, "-").replace(/\//g, "")}-${i + 1}`;
    const name = isService
      ? `${t.cap} — ${categoryName}`
      : isBattery
        ? `${t.cap} Quanta SMF Battery`
        : isStabilizer
          ? `${t.cap} Servo Stabilizer`
          : `${t.cap} ${categoryName}`;

    const specs = isService
      ? [
          { key: "Service Type", value: t.cap },
          { key: "Coverage", value: "Delhi NCR & PAN India" },
          { key: "Response Time", value: "24×7 Support" },
        ]
      : isBattery
        ? [
            { key: "Battery Capacity", value: t.cap.split(" ")[0] + " Ah" },
            { key: "Battery Technology", value: "SMF VRLA" },
            { key: "Brand", value: "Amaron Quanta" },
          ]
        : isStabilizer
          ? [
              { key: "Capacity", value: t.cap },
              { key: "Input Voltage", value: "170–270V / 340–480V" },
              { key: "Accuracy", value: "±1%" },
            ]
          : [
              { key: "Capacity", value: t.cap },
              { key: "Configuration", value: "3 Phase In / 1 Phase Out" },
              { key: "UPS Topology", value: "Online Double Conversion" },
              { key: "Input Voltage Range", value: "300–480 V" },
              { key: "Battery Type", value: "SMF VRLA" },
              { key: "Efficiency", value: "92–94%" },
            ];

    return {
      name,
      slug,
      price: t.price,
      priceUnit: isRental ? "Month" : "Piece",
      categorySlug,
      isFeatured: i < 2,
      minOrderQuantity: 1,
      specs,
      description: `${name} from Power Solution Services — reliable power backup for commercial, industrial, medical, telecom and data center applications across Delhi NCR and PAN India. Zero transfer time, advanced protection, and expert after-sales support.`,
      technicalDetails:
        "* Input Phase: 3 Phase\n* Output Phase: 1 Phase\n* Frequency: 50 Hz ± 0.1%\n* Waveform: Pure Sine Wave\n* Protection: Overload, Short Circuit, Over Temperature\n* Display: LCD with LED indicators\n* Communication: RS232 / SNMP (optional)",
    };
  });
}

async function seed() {
  await connectDB();

  await Category.deleteMany({});
  await Product.deleteMany({});

  const createdCategories = {};
  for (const cat of categories) {
    const doc = await Category.create(cat);
    createdCategories[cat.slug] = doc._id;
  }

  let productCount = 0;
  for (const cat of categories) {
    const prods = buildProducts(cat.slug, cat.name);
    for (const prod of prods) {
      const { categorySlug, ...rest } = prod;
      await Product.create({
        ...rest,
        category: createdCategories[categorySlug],
      });
      productCount++;
    }
  }

  const adminEmail = "admin@powersolutions.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashed = await bcrypt.hash("admin123", 10);
    await User.create({
      role: "admin",
      fullName: "Admin",
      email: adminEmail,
      phone: "9876543210",
      password: hashed,
    });
    console.log("Admin created: admin@powersolutions.com / admin123");
  } else {
    console.log("Admin already exists");
  }

  console.log(`Seeded ${categories.length} categories and ${productCount} products`);
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
