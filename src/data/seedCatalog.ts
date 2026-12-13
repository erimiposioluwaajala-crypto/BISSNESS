import { Product, SiteContentRecord, TestimonialRecord } from '../types';

export const IMG_HERO = '/src/assets/images/hero_construction_supply_1797184764353.jpg';
export const IMG_CEMENT_STEEL = '/src/assets/images/product_cement_steel_1797184763191.jpg';
export const IMG_ROOFING_MASONRY = '/src/assets/images/product_roofing_masonry_1797184762675.jpg';
export const IMG_PLUMBING_ELECTRICAL = '/src/assets/images/product_plumbing_electrical_1797184763645.jpg';
export const IMG_FINISHING_TOOLS = '/src/assets/images/product_finishing_tools_1797184764779.jpg';

export const CATEGORY_IMAGE_MAP: Record<string, string> = {
  'Cement': IMG_CEMENT_STEEL,
  'Iron rods and steel': IMG_CEMENT_STEEL,
  'Roofing sheets': IMG_ROOFING_MASONRY,
  'Roofing accessories': IMG_ROOFING_MASONRY,
  'Blocks and bricks': IMG_ROOFING_MASONRY,
  'Granite and sharp sand': IMG_HERO,
  'Plumbing materials': IMG_PLUMBING_ELECTRICAL,
  'Electrical materials': IMG_PLUMBING_ELECTRICAL,
  'Paints and accessories': IMG_FINISHING_TOOLS,
  'Tiles and flooring': IMG_FINISHING_TOOLS,
  'Doors and windows': IMG_FINISHING_TOOLS,
  'Ceiling materials': IMG_FINISHING_TOOLS,
  'Building tools': IMG_FINISHING_TOOLS,
  'Pipes and fittings': IMG_PLUMBING_ELECTRICAL,
};

export const DEFAULT_SITE_CONTENT: SiteContentRecord = {
  businessName: 'AJALA BUILDING MATERIALS',
  ownerName: 'MR AJALA BABATUNDE ELIEGHA',
  heroHeading: 'YOUR TRUSTED PARTNER FOR QUALITY BUILDING MATERIALS.',
  heroDescription:
    'We supply quality and affordable building materials for residential, commercial and industrial construction projects.',
  phone: '+234 803 123 4567',
  whatsappNumber: '+2348031234567',
  email: 'info@ajalabuildingmaterials.com',
  address: 'Plot 18, KM 22 Lagos–Ibadan Expressway Building Materials Hub, Lagos, Nigeria',
  officeHours: 'Mon – Sat: 7:30 AM – 6:00 PM',
  aboutStory:
    'Founded and led by MR AJALA BABATUNDE ELIEGHA, AJALA BUILDING MATERIALS is a premier wholesale and retail construction supply enterprise serving residential builders, civil contractors, and industrial developers across Nigeria. From factory-direct Portland cement and certified high-yield reinforcement steel to architectural roofing, plumbing, electrical, and interior finishing systems, we deliver verified structural quality at competitive site-delivered prices.',
};

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod_cement_dangote_3x',
    sku: 'AJL-CEM-001',
    name: 'Portland Limestone Cement (50kg, Grade 42.5N)',
    category: 'Cement',
    description:
      'High-strength general-purpose Portland limestone cement ideal for structural concrete, foundations, slabs, and plastering.',
    unit: '50kg Bag',
    priceNgn: 9200,
    priceOnRequest: false,
    imageUrl: IMG_CEMENT_STEEL,
    inStock: true,
    featured: true,
    isSeedOnly: true,
  },
  {
    id: 'prod_cement_supaset_bulk',
    sku: 'AJL-CEM-002',
    name: 'Rapid-Hardening Structural Cement (600-Bag Trailer)',
    category: 'Cement',
    description:
      'Factory-direct trailer load of 42.5R grade cement for commercial estates, block factories, and bridge piling.',
    unit: 'Trailer (600 Bags)',
    priceNgn: 0,
    priceOnRequest: true,
    imageUrl: IMG_CEMENT_STEEL,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_steel_12mm_rebar',
    sku: 'AJL-STL-012',
    name: '12mm High-Tensile Ribbed Iron Rod (BS4449)',
    category: 'Iron rods and steel',
    description:
      'Full-gauge TMT thermo-mechanically treated reinforcement steel bars for beams, lintels, and reinforced concrete slabs.',
    unit: 'Length (12m)',
    priceNgn: 11800,
    priceOnRequest: false,
    imageUrl: IMG_CEMENT_STEEL,
    inStock: true,
    featured: true,
    isSeedOnly: true,
  },
  {
    id: 'prod_steel_16mm_ton',
    sku: 'AJL-STL-016',
    name: '16mm & 20mm Structural Rebar (Per Metric Ton)',
    category: 'Iron rods and steel',
    description:
      'Heavy structural reinforcement steel bundles cut and weighed directly from mill certification for multi-storey builds.',
    unit: 'Metric Ton',
    priceNgn: 1180000,
    priceOnRequest: false,
    imageUrl: IMG_CEMENT_STEEL,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_roof_stone_coated',
    sku: 'AJL-ROF-101',
    name: 'Stone-Coated Steel Roof Tiles (Bond / Shingle)',
    category: 'Roofing sheets',
    description:
      'Weather-resistant galvalume steel tiles coated with natural stone granules; 50-year fade & corrosion warranty.',
    unit: 'Panel Sheet',
    priceNgn: 8900,
    priceOnRequest: false,
    imageUrl: IMG_ROOFING_MASONRY,
    inStock: true,
    featured: true,
    isSeedOnly: true,
  },
  {
    id: 'prod_roof_longspan_alu',
    sku: 'AJL-ROF-102',
    name: '0.55mm Long-Span Aluminum Roofing Sheets',
    category: 'Roofing sheets',
    description:
      'Custom cut-to-length oven-baked color aluminum roofing sheets in Metcopo, Step-Tile, and Industrial profiles.',
    unit: 'Square Metre',
    priceNgn: 0,
    priceOnRequest: true,
    imageUrl: IMG_ROOFING_MASONRY,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_roof_acc_ridge_flash',
    sku: 'AJL-RAC-201',
    name: 'Roofing Ridge Caps, Rain Gutters & EPDM Fasteners',
    category: 'Roofing accessories',
    description:
      'Matching stone-coated and aluminum ridge caps, valley gutters, flashing trims, and weather-sealed roofing screws.',
    unit: 'Set / Pack',
    priceNgn: 14500,
    priceOnRequest: false,
    imageUrl: IMG_ROOFING_MASONRY,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_blocks_9inch_vibrated',
    sku: 'AJL-BLK-301',
    name: '9-Inch Machine-Vibrated Hollow Sandcrete Blocks',
    category: 'Blocks and bricks',
    description:
      'High-density hydraulic vibrated 225mm sandcrete blocks cured for load-bearing exterior and perimeter walls.',
    unit: 'Block',
    priceNgn: 850,
    priceOnRequest: false,
    imageUrl: IMG_ROOFING_MASONRY,
    inStock: true,
    featured: true,
    isSeedOnly: true,
  },
  {
    id: 'prod_blocks_clay_bricks',
    sku: 'AJL-BLK-302',
    name: 'Kiln-Fired Facing Clay Bricks',
    category: 'Blocks and bricks',
    description:
      'Thermal-insulating terracotta clay bricks ideal for architectural facades, retaining walls, and low-maintenance exteriors.',
    unit: '100 Bricks',
    priceNgn: 48000,
    priceOnRequest: false,
    imageUrl: IMG_ROOFING_MASONRY,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_granite_20ton',
    sku: 'AJL-AGG-401',
    name: '3/4-Inch Crushed Granite Aggregate (30-Ton Tipper)',
    category: 'Granite and sharp sand',
    description:
      'Washed quarry-direct 19mm granite chippings delivered in calibrated tipper loads for high-grade concrete batching.',
    unit: '30-Ton Truck',
    priceNgn: 0,
    priceOnRequest: true,
    imageUrl: IMG_HERO,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_sharpsand_20ton',
    sku: 'AJL-AGG-402',
    name: 'Washed River Sharp Sand (20-Ton Tipper)',
    category: 'Granite and sharp sand',
    description:
      'Clean, low-silt river sharp sand suitable for concrete slabs, block molding, floor screeding, and masonry mortar.',
    unit: '20-Ton Truck',
    priceNgn: 295000,
    priceOnRequest: false,
    imageUrl: IMG_HERO,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_plumbing_brass_valves',
    sku: 'AJL-PLB-501',
    name: 'Heavy-Duty Brass Gate Valves & PPR Manifold Kit',
    category: 'Plumbing materials',
    description:
      'Corrosion-resistant forged brass gate valves, non-return check valves, and pressure-tested PPR hot/cold fittings.',
    unit: 'Valve Set',
    priceNgn: 26500,
    priceOnRequest: false,
    imageUrl: IMG_PLUMBING_ELECTRICAL,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_electrical_armoured_cable',
    sku: 'AJL-ELC-601',
    name: 'Pure Copper 2.5mm & 4mm PVC Insulated Cable (100m)',
    category: 'Electrical materials',
    description:
      'SON-certified 99.9% oxygen-free copper wiring coils plus 16mm 4-core armoured service cables and distribution boards.',
    unit: '100m Coil',
    priceNgn: 78500,
    priceOnRequest: false,
    imageUrl: IMG_PLUMBING_ELECTRICAL,
    inStock: true,
    featured: true,
    isSeedOnly: true,
  },
  {
    id: 'prod_paints_emulsion_20l',
    sku: 'AJL-PNT-701',
    name: 'Weather-Shield Exterior Textured & Satin Paint (20L)',
    category: 'Paints and accessories',
    description:
      'UV-stable, anti-fungal acrylic emulsion and satin finish paints with high opacity coverage plus primers and rollers.',
    unit: '20L Drum',
    priceNgn: 64000,
    priceOnRequest: false,
    imageUrl: IMG_FINISHING_TOOLS,
    inStock: true,
    featured: true,
    isSeedOnly: true,
  },
  {
    id: 'prod_tiles_porcelain_60x60',
    sku: 'AJL-TIL-801',
    name: '60×60cm Rectified Vitrified Porcelain Floor Tiles',
    category: 'Tiles and flooring',
    description:
      'Full-body matte & polished porcelain floor tiles (1.44 sqm/carton) with matching waterproof tile adhesive and grout.',
    unit: 'Carton (4 pcs)',
    priceNgn: 18500,
    priceOnRequest: false,
    imageUrl: IMG_FINISHING_TOOLS,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_doors_security_steel',
    sku: 'AJL-DOR-901',
    name: 'Turkish Galvanized Steel Security Entrance Door',
    category: 'Doors and windows',
    description:
      'Multi-point deadbolt galvanized security door (900×2100mm) alongside powder-coated aluminum casement window frames.',
    unit: 'Door Unit',
    priceNgn: 285000,
    priceOnRequest: false,
    imageUrl: IMG_FINISHING_TOOLS,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_ceiling_pop_gypsum',
    sku: 'AJL-CLG-1001',
    name: 'Moisture-Resistant Gypsum Boards & POP Plaster Bag',
    category: 'Ceiling materials',
    description:
      '12.5mm acoustic/moisture-resistant gypsum ceiling boards, galvanized furring channels, and ultra-white POP casting plaster.',
    unit: 'Board / Bag',
    priceNgn: 13200,
    priceOnRequest: false,
    imageUrl: IMG_FINISHING_TOOLS,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_tools_site_kit',
    sku: 'AJL-TLS-1101',
    name: 'Pro Contractor Masonry & Site Tool Bundle',
    category: 'Building tools',
    description:
      'Heavy-duty steel wheelbarrows, forged shovels, spirit levels, masonry trowels, safety helmets, and angle grinders.',
    unit: 'Kit',
    priceNgn: 54000,
    priceOnRequest: false,
    imageUrl: IMG_FINISHING_TOOLS,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
  {
    id: 'prod_pipes_upvc_pressure',
    sku: 'AJL-PIP-1201',
    name: 'PN16 Heavy-Duty uPVC Pressure Pipes & Fittings (3m)',
    category: 'Pipes and fittings',
    description:
      'High-pressure 50mm–110mm uPVC drainage and bore-hole pipes with solvent-weld elbows, tees, and reducers.',
    unit: '3m Length',
    priceNgn: 12400,
    priceOnRequest: false,
    imageUrl: IMG_PLUMBING_ELECTRICAL,
    inStock: true,
    featured: false,
    isSeedOnly: true,
  },
];

export const SEED_TESTIMONIALS: TestimonialRecord[] = [
  {
    id: 'test_1',
    authorName: 'Engr. Tunde Adeyemi',
    role: 'Lead Project Engineer',
    company: 'Crestline Civil Works Ltd.',
    location: 'Victoria Island, Lagos',
    quote:
      'When our 14-unit terrace project needed 1,800 bags of cement and 18 tons of verified 16mm steel on a tight slab schedule, Ajala Building Materials delivered every consignment on time with zero shortage.',
    rating: 5,
  },
  {
    id: 'test_2',
    authorName: 'Arc. Ngozi Okafor',
    role: 'Principal Architect',
    company: 'Okafor & Partners Studio',
    location: 'Abuja FCT',
    quote:
      'From stone-coated roofing profiles to rectified porcelain tiles and aluminum casement sections, Mr. Ajala’s team provides transparent quotations and consistent factory quality across every site.',
    rating: 5,
  },
  {
    id: 'test_3',
    authorName: 'Chief Babajide Ogunleye',
    role: 'Estate Developer',
    company: 'Havenridge Properties',
    location: 'Ibadan, Oyo State',
    quote:
      'Competitive wholesale pricing without compromising structural integrity. Their pay-on-delivery coordination and real-time dispatch tracking have made them our primary materials partner for four years.',
    rating: 5,
  },
];

export const FAQS = [
  {
    question: 'Do you supply both retail quantities and wholesale truckloads?',
    answer:
      'Yes. AJALA BUILDING MATERIALS supplies individual bags, bundles, and units for residential renovations as well as full 30-ton aggregate tippers and 600-bag cement trailer loads for commercial and industrial sites.',
  },
  {
    question: 'How does the multi-item Quotation System work?',
    answer:
      'Add any combination of materials to your Enquiry Basket, adjust your estimated quantities, and submit a Quotation Request. Our sales desk and MR AJALA BABATUNDE ELIEGHA’s team will review transport distance and bulk discounts, then respond with a formal itemized quote linked to your tracking code.',
  },
  {
    question: 'Which states in Nigeria do you deliver to?',
    answer:
      'We offer same-day and next-day dispatch across Lagos, Ogun, and Oyo states, and scheduled interstate haulage to Abuja FCT, Port Harcourt, Enugu, Benin, and major construction corridors nationwide.',
  },
  {
    question: 'Are all cement, steel rods, and electrical cables certified?',
    answer:
      'Every structural product we stock—including 42.5N/42.5R Portland cement, BS4449 thermo-mechanically treated iron rods, and pure copper cables—is sourced directly from approved Nigerian and international manufacturers with SON/MANCAP compliance.',
  },
  {
    question: 'What payment options are available for orders?',
    answer:
      'We support verified corporate bank transfers, direct invoice settlement for approved quotes, and Pay-on-Delivery for eligible Lagos & Ogun metro orders.',
  },
];
