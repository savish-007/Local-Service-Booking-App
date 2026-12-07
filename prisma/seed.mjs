import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  console.log("Seeding LocalSeva database...");

  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.service.deleteMany();
  await prisma.user.deleteMany();

  const demoPasswordHash = hashPassword("demo1234");

  const customer = await prisma.user.create({
    data: {
      name: "Aarav Mehta",
      email: "customer@localseva.in",
      passwordHash: demoPasswordHash,
      role: "CUSTOMER",
      phone: "+91 98201 44510",
      city: "Mumbai",
      address: "Flat 402, Lotus Residency, Andheri West, Mumbai",
      verified: true,
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: "Priya Nair",
      email: "priya@localseva.in",
      passwordHash: demoPasswordHash,
      role: "CUSTOMER",
      phone: "+91 98450 22319",
      city: "Bengaluru",
      address: "12th Main, Indiranagar, Bengaluru",
      verified: true,
    },
  });

  const providers = await Promise.all([
    prisma.user.create({
      data: {
        name: "Pandit Raghavendra Shastri",
        email: "provider@localseva.in",
        passwordHash: demoPasswordHash,
        role: "PROVIDER",
        phone: "+91 98204 11022",
        city: "Mumbai",
        address: "Dadar West, Mumbai",
        bio: "Vedic Acharya with 14+ years performing Griha Pravesh, Satyanarayan Katha, Vastu Shanti, and marriage rituals in Hindi, Sanskrit, and Marathi.",
        experienceYears: 14,
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "Suraj Audio & Events",
        email: "sound@localseva.in",
        passwordHash: demoPasswordHash,
        role: "PROVIDER",
        phone: "+91 98112 77890",
        city: "Mumbai",
        address: "Goregaon East, Mumbai",
        bio: "Complete JBL/QSC PA systems, wireless UHF mics, digital mixers, and live acoustic sound engineering for weddings, society events, and corporate meets.",
        experienceYears: 9,
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "Annapurna Royal Catering",
        email: "catering@localseva.in",
        passwordHash: demoPasswordHash,
        role: "PROVIDER",
        phone: "+91 98220 55104",
        city: "Mumbai",
        address: "Bandra West, Mumbai",
        bio: "Hygienic North & South Indian festive catering, pure-veg puja prasad, live chaat counters, and full buffet service with uniformed staff.",
        experienceYears: 12,
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "SevaCare Home Helpers",
        email: "househelp@localseva.in",
        passwordHash: demoPasswordHash,
        role: "PROVIDER",
        phone: "+91 97654 33011",
        city: "Mumbai",
        address: "Powai, Mumbai",
        bio: "Police-verified, trained domestic helpers for daily cleaning, utensil care, home-style cooking, and post-party kitchen support.",
        experienceYears: 6,
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "DJ Kabir & VJ Neon",
        email: "djvj@localseva.in",
        passwordHash: demoPasswordHash,
        role: "PROVIDER",
        phone: "+91 98330 88912",
        city: "Mumbai",
        address: "Juhu, Mumbai",
        bio: "Bollywood, EDM, Punjabi, and Sufi sets paired with synced LED wall VJ visuals, truss lighting, and Pioneer CDJ-3000 console.",
        experienceYears: 8,
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "Ramesh QuickFix Plumbing & Electrical",
        email: "trades@localseva.in",
        passwordHash: demoPasswordHash,
        role: "PROVIDER",
        phone: "+91 98921 64210",
        city: "Mumbai",
        address: "Thane West, Mumbai",
        bio: "Certified plumber & licensed wireman team for rapid leak repairs, geyser/RO installation, MCB boards, inverter wiring, and festive lighting.",
        experienceYears: 11,
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "SparkleCrew Deep Cleaning",
        email: "cleaning@localseva.in",
        passwordHash: demoPasswordHash,
        role: "PROVIDER",
        phone: "+91 98451 90432",
        city: "Bengaluru",
        address: "Koramangala, Bengaluru",
        bio: "Eco-safe mechanized home deep cleaning, sofa & mattress shampooing, kitchen degreasing, and post-event venue cleanup.",
        experienceYears: 7,
        verified: true,
      },
    }),
  ]);

  const [purohit, sound, catering, househelp, djvj, trades, cleaning] = providers;

  const services = await Promise.all([
    prisma.service.create({
      data: {
        providerId: purohit.id,
        title: "Satyanarayan Puja & Griha Pravesh Vidhi",
        category: "purohit",
        description:
          "Complete Vedic ceremony including Ganpati Sthapana, Navagraha Puja, Kalash Puja, and Katha recitation. Samagri checklist provided immediately on booking; optional samagri kit add-on available.",
        price: 2500,
        priceUnit: "per ceremony",
        durationMins: 150,
        city: "Mumbai",
        timeSlots: "07:00,09:00,11:00,16:00,18:00",
        highlights:
          "14+ yrs Vedic Acharya|Samagri list sent in advance|Multilingual (Hindi, Sanskrit, Marathi)|Punctual arrival guaranteed",
        ratingAvg: 4.9,
        reviewCount: 2,
        bookingCount: 18,
      },
    }),
    prisma.service.create({
      data: {
        providerId: purohit.id,
        title: "Havan, Vastu Shanti & Office Opening Puja",
        category: "purohit",
        description:
          "Auspicious Havan and Vastu Shanti ritual for new homes, shops, and offices. Includes sacred fire ritual, Sankalp, and blessings for prosperity.",
        price: 3500,
        priceUnit: "per ceremony",
        durationMins: 180,
        city: "Mumbai",
        timeSlots: "07:00,09:00,11:00,17:00",
        highlights:
          "Vastu & Muhurat consultation included|Havan kund arranged on request|Clear explanation of mantras",
        ratingAvg: 4.8,
        reviewCount: 1,
        bookingCount: 9,
      },
    }),
    prisma.service.create({
      data: {
        providerId: sound.id,
        title: "Event PA Sound System (2 Tops + 1 Sub + 2 Wireless Mics)",
        category: "sound-system",
        description:
          "Crystal-clear 2400W active PA setup ideal for house parties, society gatherings, bhajan sandhya, and corporate town halls up to 180 guests. Includes delivery, soundcheck, and on-site technician.",
        price: 5500,
        priceUnit: "per event (6 hrs)",
        durationMins: 360,
        city: "Mumbai",
        timeSlots: "09:00,13:00,17:00,19:00",
        highlights:
          "JBL PRX speakers & Shure wireless mics|12-channel digital mixer|Dedicated audio technician included|Backup cables & power spike guard",
        ratingAvg: 4.8,
        reviewCount: 1,
        bookingCount: 14,
      },
    }),
    prisma.service.create({
      data: {
        providerId: sound.id,
        title: "Wedding Sangeet & Outdoor Line-Array Sound Rig",
        category: "sound-system",
        description:
          "High-output dual subwoofer and line-array setup with stage monitors, lapel mics, and live instrument DI boxes for 300-500 guests.",
        price: 12000,
        priceUnit: "per event",
        durationMins: 480,
        city: "Mumbai",
        timeSlots: "11:00,16:00,18:00",
        highlights:
          "Dual 18-inch subwoofers|4 wireless handheld + 2 lapel mics|2-person sound crew",
        ratingAvg: 4.9,
        reviewCount: 0,
        bookingCount: 6,
      },
    }),
    prisma.service.create({
      data: {
        providerId: catering.id,
        title: "Pure Veg Festive & Puja Catering Package (25 Guests)",
        category: "catering",
        description:
          "Freshly prepared satvik or classic festive menu (2 starters, 2 main courses, dal, jeera rice/pulao, assorted rotis, 1 dessert, raita & papad) with chafing dishes and 2 serving staff.",
        price: 9500,
        priceUnit: "per 25 guests",
        durationMins: 240,
        city: "Mumbai",
        timeSlots: "11:00,13:00,19:00,21:00",
        highlights:
          "Customizable Jain / No-onion-garlic menu|Stainless steel buffet & biodegradable plates|2 uniformed servers included",
        ratingAvg: 4.9,
        reviewCount: 1,
        bookingCount: 22,
      },
    }),
    prisma.service.create({
      data: {
        providerId: catering.id,
        title: "House Party Live Chaat & Multi-Cuisine Buffet",
        category: "catering",
        description:
          "Interactive live chaat counter + North Indian & Indo-Chinese party buffet for birthdays, anniversaries, and terrace get-togethers.",
        price: 13500,
        priceUnit: "per 30 guests",
        durationMins: 300,
        city: "Mumbai",
        timeSlots: "13:00,17:00,19:00",
        highlights:
          "Live Pani Puri & Papdi Chaat chef|100% FSSAI certified kitchen|Zero cleanup hassle after event",
        ratingAvg: 4.7,
        reviewCount: 0,
        bookingCount: 11,
      },
    }),
    prisma.service.create({
      data: {
        providerId: househelp.id,
        title: "Full-Day Verified Househelp (Cleaning, Dishes & Prep)",
        category: "househelp",
        description:
          "Reliable 6-hour domestic support for sweeping, mopping, utensil washing, laundry folding, and vegetable chopping — ideal for busy weekdays or guest hosting.",
        price: 900,
        priceUnit: "per 6-hr shift",
        durationMins: 360,
        city: "Mumbai",
        timeSlots: "07:00,09:00,11:00,13:00",
        highlights:
          "Police-verified & ID checked|Trained in apartment hygiene|Same-day replacement guarantee",
        ratingAvg: 4.6,
        reviewCount: 1,
        bookingCount: 31,
      },
    }),
    prisma.service.create({
      data: {
        providerId: househelp.id,
        title: "Home Cook & Party Kitchen Helper (4 Hours)",
        category: "househelp",
        description:
          "Experienced home cook to prepare daily meals or assist with multi-dish family dinners, roti making, and post-meal kitchen tidying.",
        price: 850,
        priceUnit: "per 4-hr session",
        durationMins: 240,
        city: "Mumbai",
        timeSlots: "07:00,11:00,17:00,19:00",
        highlights:
          "North & South Indian home menus|Hygienic food handling|Includes kitchen counter cleanup",
        ratingAvg: 4.7,
        reviewCount: 0,
        bookingCount: 15,
      },
    }),
    prisma.service.create({
      data: {
        providerId: djvj.id,
        title: "DJ + VJ Visual Show with LED Backdrop & Party Lights",
        category: "dj-vj",
        description:
          "High-energy DJ performance with Pioneer controller, synced VJ music videos/motion graphics, 4 LED par lights, moving heads, and smoke effect for sangeet, birthdays, and terrace parties.",
        price: 11000,
        priceUnit: "per night (5 hrs)",
        durationMins: 300,
        city: "Mumbai",
        timeSlots: "17:00,19:00,21:00",
        highlights:
          "Custom playlist curation (Bollywood, EDM, Punjabi)|8x6 ft LED VJ screen option|DMX party lighting truss included",
        ratingAvg: 5.0,
        reviewCount: 1,
        bookingCount: 19,
      },
    }),
    prisma.service.create({
      data: {
        providerId: trades.id,
        title: "Express Plumbing Inspection, Leak & Tap Repair",
        category: "plumbing",
        description:
          "Fast doorstep plumbing visit covering leaking faucets, flush tank repair, drain blockages, washbasin trap replacement, and pressure pump checks.",
        price: 499,
        priceUnit: "visit + 1 hr labor",
        durationMins: 90,
        city: "Mumbai",
        timeSlots: "09:00,11:00,13:00,15:00,17:00,19:00",
        highlights:
          "30-day workmanship warranty|Transparent spare parts billing|Clean post-repair workspace",
        ratingAvg: 4.7,
        reviewCount: 1,
        bookingCount: 42,
      },
    }),
    prisma.service.create({
      data: {
        providerId: trades.id,
        title: "Certified Electrician — Switchboard, Inverter & Event Lighting",
        category: "electrician",
        description:
          "Safe electrical troubleshooting, MCB/RCCB tripping fixes, ceiling fan & geyser point installation, inverter backup wiring, and festive/balcony fairy light setup.",
        price: 450,
        priceUnit: "visit + 1 hr labor",
        durationMins: 90,
        city: "Mumbai",
        timeSlots: "09:00,11:00,13:00,15:00,17:00,19:00",
        highlights:
          "Licensed wireman with insulated tools|Surge & earthing safety check|30-day service guarantee",
        ratingAvg: 4.8,
        reviewCount: 0,
        bookingCount: 37,
      },
    }),
    prisma.service.create({
      data: {
        providerId: cleaning.id,
        title: "2BHK Complete Deep Cleaning & Sanitization",
        category: "cleaning",
        description:
          "4-person mechanized cleaning crew with single-disc floor scrubber, industrial vacuum, steam bathroom descaling, kitchen chimney/cabinet degreasing, and balcony wash.",
        price: 3499,
        priceUnit: "per 2BHK",
        durationMins: 300,
        city: "Bengaluru",
        timeSlots: "09:00,11:00,13:00",
        highlights:
          "Non-toxic eco-safe chemicals|Includes windows, fans & wardrobes|4-member trained crew",
        ratingAvg: 4.9,
        reviewCount: 1,
        bookingCount: 28,
      },
    }),
    prisma.service.create({
      data: {
        providerId: cleaning.id,
        title: "Post-Event & House Party Express Cleanup",
        category: "cleaning",
        description:
          "Next-morning rapid cleanup after pujas, weddings, or house parties: garbage sorting, floor stain removal, terrace washdown, and furniture reset.",
        price: 1999,
        priceUnit: "per session",
        durationMins: 180,
        city: "Mumbai",
        timeSlots: "07:00,09:00,11:00,15:00",
        highlights:
          "Next-morning 7 AM slot available|Heavy-duty wet/dry vacuum|Eco waste segregation",
        ratingAvg: 4.8,
        reviewCount: 0,
        bookingCount: 12,
      },
    }),
  ]);

  // Create sample bookings (completed + upcoming) and reviews
  const completedBooking1 = await prisma.booking.create({
    data: {
      serviceId: services[0].id,
      customerId: customer.id,
      providerId: purohit.id,
      bookingDate: "2026-11-22",
      timeSlot: "09:00",
      address: "Flat 402, Lotus Residency, Andheri West, Mumbai",
      city: "Mumbai",
      notes: "Griha Pravesh puja for 3BHK apartment, please bring havan samagri checklist.",
      status: "COMPLETED",
      totalAmount: 2500,
      paymentMethod: "UPI",
      paymentStatus: "PAID",
      paymentRef: "TXN-UPI-984120",
    },
  });

  const completedBooking2 = await prisma.booking.create({
    data: {
      serviceId: services[0].id,
      customerId: customer2.id,
      providerId: purohit.id,
      bookingDate: "2026-11-28",
      timeSlot: "11:00",
      address: "Sea Breeze Towers, Bandra West, Mumbai",
      city: "Mumbai",
      notes: "Satyanarayan Katha for parents anniversary.",
      status: "COMPLETED",
      totalAmount: 2500,
      paymentMethod: "CARD",
      paymentStatus: "PAID",
      paymentRef: "TXN-CARD-771204",
    },
  });

  const completedBooking3 = await prisma.booking.create({
    data: {
      serviceId: services[8].id,
      customerId: customer.id,
      providerId: djvj.id,
      bookingDate: "2026-12-01",
      timeSlot: "19:00",
      address: "Lotus Club Terrace, Andheri West, Mumbai",
      city: "Mumbai",
      notes: "Birthday bash for 60 people — Bollywood + 90s retro mix!",
      status: "COMPLETED",
      totalAmount: 11000,
      paymentMethod: "UPI",
      paymentStatus: "PAID",
      paymentRef: "TXN-UPI-552189",
    },
  });

  const completedBooking4 = await prisma.booking.create({
    data: {
      serviceId: services[9].id,
      customerId: customer.id,
      providerId: trades.id,
      bookingDate: "2026-12-03",
      timeSlot: "11:00",
      address: "Flat 402, Lotus Residency, Andheri West, Mumbai",
      city: "Mumbai",
      notes: "Kitchen sink mixer tap leaking.",
      status: "COMPLETED",
      totalAmount: 499,
      paymentMethod: "PAY_AFTER_SERVICE",
      paymentStatus: "PAID",
      paymentRef: "TXN-CASH-310944",
    },
  });

  // Upcoming bookings
  await prisma.booking.create({
    data: {
      serviceId: services[4].id,
      customerId: customer.id,
      providerId: catering.id,
      bookingDate: "2026-12-14",
      timeSlot: "13:00",
      address: "Flat 402, Lotus Residency, Andheri West, Mumbai",
      city: "Mumbai",
      notes: "Pure veg family lunch, mild spice level please.",
      status: "CONFIRMED",
      totalAmount: 9500,
      paymentMethod: "UPI",
      paymentStatus: "PAID",
      paymentRef: "TXN-UPI-601233",
    },
  });

  await prisma.booking.create({
    data: {
      serviceId: services[2].id,
      customerId: customer.id,
      providerId: sound.id,
      bookingDate: "2026-12-18",
      timeSlot: "17:00",
      address: "Lotus Society Lawn, Andheri West, Mumbai",
      city: "Mumbai",
      notes: "Society winter acoustic night, need 2 cordless mics.",
      status: "PENDING",
      totalAmount: 5500,
      paymentMethod: "CARD",
      paymentStatus: "PAID",
      paymentRef: "TXN-CARD-894102",
    },
  });

  await prisma.booking.create({
    data: {
      serviceId: services[1].id,
      customerId: customer2.id,
      providerId: purohit.id,
      bookingDate: "2026-12-15",
      timeSlot: "09:00",
      address: "Horizon Business Park, Lower Parel, Mumbai",
      city: "Mumbai",
      notes: "New studio inauguration havan.",
      status: "PENDING",
      totalAmount: 3500,
      paymentMethod: "UPI",
      paymentStatus: "PAID",
      paymentRef: "TXN-UPI-445201",
    },
  });

  // Reviews
  await prisma.review.createMany({
    data: [
      {
        bookingId: completedBooking1.id,
        serviceId: services[0].id,
        customerId: customer.id,
        rating: 5,
        comment:
          "Pandit ji arrived 15 minutes early, explained every mantra clearly to our family, and conducted a serene Griha Pravesh puja.",
      },
      {
        bookingId: completedBooking2.id,
        serviceId: services[0].id,
        customerId: customer2.id,
        rating: 5,
        comment:
          "Very authentic and peaceful Satyanarayan Katha. Samagri list was super clear.",
      },
      {
        bookingId: completedBooking3.id,
        serviceId: services[8].id,
        customerId: customer.id,
        rating: 5,
        comment:
          "Kabir & his VJ setup turned our terrace into a mini club! Sound levels were crisp without rattling neighbors.",
      },
      {
        bookingId: completedBooking4.id,
        serviceId: services[9].id,
        customerId: customer.id,
        rating: 5,
        comment:
          "Fixed the concealed kitchen leak in 35 minutes and left the sink spotless.",
      },
    ],
  });

  console.log("Seeded 2 customers, 7 providers, 13 services, 7 bookings, 4 reviews.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
