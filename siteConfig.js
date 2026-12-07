/**
 * MaaZeen Centralized Site Configuration (siteConfig)
 * ===================================================
 * Edit all business info, phone numbers, addresses, social links,
 * doctor profiles, stats, testimonials, and SEO metadata in this single file.
 */

const siteConfig = {
  brand: {
    name: "MaaZeen",
    legalName: "MaaZeen Ayurvedic Postnatal Care Private Limited",
    tagline: "Postnatal Care & Ayurvedic Wellness",
    taglineUrdu: "ماں کی دیکھ بھال",
    foundedYear: 2014,
    description: "A sanctuary of traditional Ayurvedic postnatal care, restorative mother-and-baby therapies, and Vaidya-supervised healing in Chengannur, Kerala.",
    sanctuarySlogan: "A sanctuary for every new mother.",
    siteUrl: "https://maazeen.com",
    logoUrl: "https://maazeen.com/brand/logo-full.png",
    shareImageUrl: "https://maazeen.com/brand/og-image.jpg"
  },

  contact: {
    phone: "+91 94470 00000",
    phoneTel: "+919447000000",
    whatsapp: "+91 94470 00001",
    whatsappLink: "https://wa.me/919447000001",
    email: "care@maazeen.com",
    bookingEmailNotification: "admissions@maazeen.com",
    hours: "Mon – Sat, 8:30 AM – 6:30 PM",
    emergencySupport: "24/7 Vaidya telephone helpline for enrolled mothers",
    address: {
      street: "Kizhisseri",
      city: "Chengannur",
      state: "Kerala",
      postalCode: "689121",
      country: "India",
      countryCode: "IN",
      full: "MaaZeen Ayurvedic Care Centre, Kizhisseri, Chengannur, Kerala 689121",
      geo: {
        latitude: 9.3176,
        longitude: 76.6194
      },
      googleMapsUrl: "https://maps.google.com/?q=Chengannur,Kerala"
    }
  },

  social: {
    instagram: "https://instagram.com/maazeen_ayurveda",
    facebook: "https://facebook.com/maazeenayurveda",
    youtube: "https://youtube.com/@maazeenayurveda",
    whatsapp: "https://wa.me/919447000001"
  },

  stats: {
    mothersCaredFor: "2,400+",
    satisfactionRate: "98.6%",
    yearsExperience: "10+",
    vaidyasAndTherapists: "24"
  },

  doctors: [
    {
      id: "lead-vaidya",
      name: "Dr. [Name]",
      credentials: "BAMS, MD (Ayu), Garbhini Paricharya Specialist",
      role: "[Role] — Lead Vaidya & Medical Director",
      experience: "[Years] clinical practice",
      speciality: "Classical Postnatal Restoration & Herbal Decoction Formulations",
      portrait: "team_lead_doctor.jpg",
      quote: "Postpartum recovery is not mere rest; it is the fundamental rejuvenation that anchors a mother's vitality for decades to come."
    },
    {
      id: "paediatric-vaidya",
      name: "Dr. [Name]",
      credentials: "BAMS, Kaumarbhritya (Ayurvedic Paediatrics)",
      role: "[Role] — Infant & Maternal Care",
      experience: "[Years] clinical practice",
      speciality: "Newborn Abhyanga, Lactation Therapeutics & Infant Digestion",
      portrait: "team_doctor_2.jpg",
      quote: "When a mother is deeply nurtured with warm oils and attuned herbal care, the newborn thrives instinctively."
    },
    {
      id: "lead-therapist",
      name: "Dr. [Name]",
      credentials: "Certified Panchakarma & Soothika Therapist",
      role: "[Role] — Residential Therapies",
      experience: "[Years] clinical practice",
      speciality: "Kashaya Dhara, Medicated Vethu Steams & Abhyanga Protocols",
      portrait: "team_therapist.jpg",
      quote: "Every herbal bath and warm oil stroke is prepared with rhythmic care tailored to each mother's dosha balance."
    },
    {
      id: "counselor",
      name: "Dr. [Name]",
      credentials: "M.Sc. Clinical Psychology, Perinatal Wellness",
      role: "[Role] — Maternal Mental Health",
      experience: "[Years] supportive care",
      speciality: "Emotional Re-anchoring, Postpartum Transition & Family Guidance",
      portrait: "team_counselor.jpg",
      quote: "Caring for a new mother means listening with reverence to both body and heart during her most transformative days."
    }
  ],

  packages: [
    {
      id: "pkg-14",
      duration: "14 Days",
      name: "Prathama Care",
      subtitle: "Foundational Postnatal Reset",
      bestFor: "Mothers seeking immediate physical recovery and perineal healing",
      inclusions: [
        "Daily tailored Abhyanga oil application",
        "Herbal Kashaya Snana medicated baths",
        "Gentle abdominal Vethu support",
        "Customized Pathya nutrition regimen"
      ]
    },
    {
      id: "pkg-21",
      duration: "21 Days",
      name: "Madhya Recovery",
      subtitle: "Deep Tissue & Lactation Vitality",
      bestFor: "Natural births and cesarean recovery needing systemic renewal",
      inclusions: [
        "All Prathama foundational treatments",
        "Stanya Vardhana lactation herbal tonics",
        "Medicated Shirodhara for restorative sleep",
        "Daily infant Abhyanga & gentle bath training"
      ]
    },
    {
      id: "pkg-28",
      duration: "28 Days",
      name: "Sampurna Rejuvenation",
      subtitle: "Complete Classical Paricharya",
      isMostChosen: true,
      bestFor: "Comprehensive hormonal rebalance and pelvic muscle alignment",
      inclusions: [
        "All Madhya therapeutic sequences",
        "Traditional belly binding (Udaraveshtanam)",
        "Herbal Lehyam rasayana formulations",
        "In-home or sanctuary dedicated female therapist"
      ]
    },
    {
      id: "pkg-42",
      duration: "42 Days",
      name: "Maharani Sanctum",
      subtitle: "The Sacred 6-Week Rebirth",
      bestFor: "Long-term vitality, joint strengthening, and whole-life restoration",
      inclusions: [
        "Complete 42-day classical Soothika cycle",
        "Twice-daily customized therapies",
        "Individualized postpartum yoga & breathing",
        "Lifetime pediatric and maternal herbal guidance"
      ]
    }
  ],

  testimonials: [
    {
      id: "story-1",
      motherName: "[Mother's name]",
      location: "Kochi, Kerala",
      packageTaken: "28-Day Sampurna Care",
      deliveryType: "Natural Delivery",
      quote: "The warmth of the medicated baths and the quiet, devoted care of the Vaidyas gave me my strength back after weeks of exhaustion.",
      excerpt: "MaaZeen became my quiet harbor. I felt completely held and healed.",
      initial: "M1"
    },
    {
      id: "story-2",
      motherName: "[Mother's name]",
      location: "Trivandrum, Kerala",
      packageTaken: "42-Day Maharani Sanctum",
      deliveryType: "Cesarean Delivery",
      quote: "As a physician, I appreciated their uncompromising hygiene and clinical precision with classical herbs. My surgical recovery was remarkably smooth.",
      excerpt: "Uncompromising clinical precision combined with gentle, ancient warmth.",
      initial: "M2"
    },
    {
      id: "story-3",
      motherName: "[Mother's name]",
      location: "Calicut, Kerala",
      packageTaken: "21-Day Madhya Recovery",
      deliveryType: "Natural Delivery",
      quote: "The baby massage lessons gave my husband and me such confidence. And the herbal Kashayas worked wonders for my milk supply.",
      excerpt: "Confidence, rest, and abundant nourishment for both me and my newborn.",
      initial: "M3"
    }
  ],

  seo: {
    defaultTitle: "MaaZeen — Ayurvedic Postnatal Care & Maternal Wellness | Kerala Sanctuary",
    titleTemplate: "%s | MaaZeen Ayurvedic Postnatal Care",
    description: "MaaZeen is Kerala's premier Ayurvedic postnatal sanctuary in Chengannur. Experience authentic 14 to 42-day maternal recovery, classical Abhyanga, Kashaya baths, baby care, and Vaidya supervision.",
    keywords: [
      "ayurvedic postnatal care",
      "kerala postnatal sanctuary",
      "soothika paricharya",
      "postpartum ayurvedic retreat",
      "ayurveda baby massage kerala",
      "chengannur ayurvedic centre",
      "mother and baby wellness kerala"
    ],
    canonicalUrl: "https://maazeen.com",
    locale: "en_IN",
    alternateLocale: "en_US"
  }
};

// CommonJS export for Node / server.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = siteConfig;
}

// Browser global
if (typeof window !== 'undefined') {
  window.siteConfig = siteConfig;
}
