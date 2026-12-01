import { icons } from 'lucide-react';

export type LucideIconName = keyof typeof icons;

export const ALL_ICON_NAMES = Object.keys(icons) as LucideIconName[];

export type BusinessSector =
  | 'All'
  | 'Medical & Care'
  | 'Retail & Fashion'
  | 'Food & Agriculture'
  | 'Hardware & Building'
  | 'Tech & Auto'
  | 'Services & Trade';

export const BUSINESS_SECTORS: BusinessSector[] = [
  'All',
  'Medical & Care',
  'Retail & Fashion',
  'Food & Agriculture',
  'Hardware & Building',
  'Tech & Auto',
  'Services & Trade',
];

export interface BusinessCategory {
  id: string;
  label: string;
  sector: Exclude<BusinessSector, 'All'>;
  keywords: string[];
  icons: LucideIconName[];
}

function isValidIconName(name: string): name is LucideIconName {
  return Object.prototype.hasOwnProperty.call(icons, name);
}

const RAW_BUSINESS_CATEGORIES: {
  id: string;
  label: string;
  sector: Exclude<BusinessSector, 'All'>;
  keywords: string[];
  icons: string[];
}[] = [
  {
    id: 'medical',
    label: 'Medical & Pharmacy',
    sector: 'Medical & Care',
    keywords: [
      'clinic', 'hospital', 'medical', 'medicos', 'pharmacy', 'pharma', 'chemist',
      'medicine', 'medicines', 'drug', 'health', 'healthcare', 'diagnostic',
      'lab', 'laboratory', 'surgical', 'doctor', 'dr.', 'physician',
    ],
    icons: ['Cross', 'Stethoscope', 'Pill', 'HeartPulse', 'Syringe', 'Microscope', 'Activity', 'Bandage'],
  },
  {
    id: 'dental',
    label: 'Dental Clinic',
    sector: 'Medical & Care',
    keywords: ['dental', 'dentist', 'orthodontic', 'teeth', 'tooth', 'smile'],
    icons: ['Smile', 'HeartPulse', 'Cross', 'ShieldCheck', 'Stethoscope'],
  },
  {
    id: 'optics',
    label: 'Optics & Eyewear',
    sector: 'Medical & Care',
    keywords: ['optic', 'optics', 'optical', 'optician', 'eyewear', 'glasses', 'lens', 'frames'],
    icons: ['Glasses', 'Eye', 'ScanEye', 'Focus'],
  },
  {
    id: 'vet',
    label: 'Pets & Veterinary',
    sector: 'Medical & Care',
    keywords: ['pet', 'pets', 'vet', 'veterinary', 'animal', 'dog', 'cat', 'kennel'],
    icons: ['PawPrint', 'Dog', 'Cat', 'HeartPulse', 'Stethoscope'],
  },
  {
    id: 'salon',
    label: 'Salon, Barber & Beauty',
    sector: 'Medical & Care',
    keywords: ['salon', 'saloon', 'barber', 'hair', 'beauty', 'parlour', 'parlor', 'cosmetic', 'cosmetics', 'spa', 'wellness', 'perfume'],
    icons: ['Scissors', 'Flower2', 'Heart', 'Feather', 'Droplet', 'Gem'],
  },
  {
    id: 'hardware',
    label: 'Hardware, Sanitary & Tools',
    sector: 'Hardware & Building',
    keywords: [
      'hardware', 'tools', 'tool', 'sanitary', 'plumbing', 'plumber', 'pipe', 'pipes',
      'fittings', 'nut', 'bolt', 'wrench', 'hammer', 'workshop', 'machinery', 'engineering',
    ],
    icons: ['Wrench', 'Hammer', 'Drill', 'Nut', 'Cog', 'Settings', 'Factory', 'Axe'],
  },
  {
    id: 'welding',
    label: 'Steel, Iron & Welding',
    sector: 'Hardware & Building',
    keywords: ['welding', 'weld', 'steel', 'iron', 'metal', 'fabrication', 'aluminum', 'aluminium', 'forge'],
    icons: ['Flame', 'Anvil', 'Wrench', 'Factory', 'Shield', 'Hammer'],
  },
  {
    id: 'paints',
    label: 'Paints, Marble & Tiles',
    sector: 'Hardware & Building',
    keywords: ['paint', 'paints', 'color', 'colour', 'marble', 'granite', 'tiles', 'tile', 'ceramic', 'ceramics', 'glass'],
    icons: ['Paintbrush', 'PaintBucket', 'Palette', 'Layers', 'Grid2x2', 'Brush'],
  },
  {
    id: 'furniture',
    label: 'Furniture, Timber & Decor',
    sector: 'Hardware & Building',
    keywords: ['timber', 'wood', 'plywood', 'carpenter', 'carpentry', 'furniture', 'sofa', 'bed', 'mattress', 'foam', 'carpet', 'curtain', 'interior', 'decor'],
    icons: ['Armchair', 'Sofa', 'BedDouble', 'Lamp', 'Trees', 'DoorOpen', 'Frame'],
  },
  {
    id: 'construction',
    label: 'Construction & Real Estate',
    sector: 'Hardware & Building',
    keywords: ['builders', 'builder', 'construction', 'contractor', 'real estate', 'estate', 'property', 'properties', 'developers', 'housing', 'cement', 'bricks'],
    icons: ['Building2', 'HardHat', 'House', 'BrickWall', 'Construction', 'Landmark'],
  },
  {
    id: 'architecture',
    label: 'Architects & Surveying',
    sector: 'Hardware & Building',
    keywords: ['architect', 'architects', 'architecture', 'drafting', 'survey', 'blueprint'],
    icons: ['Compass', 'DraftingCompass', 'Ruler', 'Building2', 'Layers'],
  },
  {
    id: 'electronics',
    label: 'Electronics & Computers',
    sector: 'Tech & Auto',
    keywords: ['electronics', 'electronic', 'electric', 'electrical', 'appliances', 'computer', 'computers', 'laptop', 'tech', 'digital', 'software', 'it ', 'cctv'],
    icons: ['Cpu', 'CircuitBoard', 'Laptop', 'Monitor', 'PlugZap', 'Zap', 'Server', 'Code', 'Cctv'],
  },
  {
    id: 'mobile',
    label: 'Mobile & Telecom',
    sector: 'Tech & Auto',
    keywords: ['mobile', 'mobiles', 'phone', 'phones', 'telecom', 'cellular', 'wireless', 'wifi'],
    icons: ['Smartphone', 'PhoneCall', 'Wifi', 'Radio', 'TabletSmartphone', 'Signal'],
  },
  {
    id: 'solar',
    label: 'Solar & Power Systems',
    sector: 'Tech & Auto',
    keywords: ['solar', 'energy', 'power', 'battery', 'batteries', 'inverter', 'ups', 'generator'],
    icons: ['Sun', 'BatteryCharging', 'Zap', 'Plug', 'Lightbulb', 'Power'],
  },
  {
    id: 'cooling',
    label: 'AC, Cooling & Appliances',
    sector: 'Tech & Auto',
    keywords: ['ac ', 'air condition', 'hvac', 'cooling', 'refrigeration', 'fridge', 'freezer', 'chiller'],
    icons: ['Snowflake', 'Fan', 'Wind', 'Thermometer', 'Refrigerator'],
  },
  {
    id: 'automotive',
    label: 'Motors, Cars & Spare Parts',
    sector: 'Tech & Auto',
    keywords: ['motor', 'motors', 'auto', 'autos', 'automotive', 'car', 'cars', 'showroom', 'garage', 'mechanic', 'spare', 'parts', 'tyre', 'tyres', 'lubricant', 'oil'],
    icons: ['Car', 'CarFront', 'Gauge', 'Wrench', 'Cog', 'Fuel'],
  },
  {
    id: 'bikes',
    label: 'Bikes & Cycles',
    sector: 'Tech & Auto',
    keywords: ['bike', 'bikes', 'motorcycle', 'scooter', 'cycle', 'bicycle'],
    icons: ['Bike', 'Gauge', 'Wrench', 'Navigation'],
  },
  {
    id: 'transport',
    label: 'Transport, Cargo & Logistics',
    sector: 'Tech & Auto',
    keywords: ['transport', 'transporters', 'truck', 'trucking', 'cargo', 'freight', 'logistics', 'courier', 'delivery', 'shipping', 'warehouse'],
    icons: ['Truck', 'Package', 'Warehouse', 'Ship', 'Plane', 'Box', 'Forklift'],
  },
  {
    id: 'jewellery',
    label: 'Jewellery & Gold',
    sector: 'Retail & Fashion',
    keywords: ['jewel', 'jewels', 'jeweller', 'jewellers', 'jewellery', 'jewelry', 'gold', 'silver', 'diamond', 'diamonds', 'gem', 'sarafa', 'ornament', 'pearl'],
    icons: ['Gem', 'Crown', 'Award', 'Star', 'Watch'],
  },
  {
    id: 'watches',
    label: 'Watches & Clocks',
    sector: 'Retail & Fashion',
    keywords: ['watch', 'watches', 'clock', 'timepiece', 'horology'],
    icons: ['Watch', 'Clock', 'Timer', 'Hourglass'],
  },
  {
    id: 'fashion',
    label: 'Garments, Textiles & Boutique',
    sector: 'Retail & Fashion',
    keywords: ['fashion', 'boutique', 'garment', 'garments', 'textile', 'textiles', 'fabric', 'fabrics', 'cloth', 'clothes', 'silk', 'cotton', 'apparel', 'wear', 'emporium', 'bridal'],
    icons: ['Shirt', 'Scissors', 'Tag', 'Crown', 'Ribbon', 'Feather', 'ShoppingBag'],
  },
  {
    id: 'tailor',
    label: 'Tailors & Stitching',
    sector: 'Retail & Fashion',
    keywords: ['tailor', 'tailors', 'tailoring', 'stitching', 'bespoke', 'embroidery', 'sewing'],
    icons: ['Scissors', 'Ruler', 'Shirt', 'PenTool'],
  },
  {
    id: 'footwear',
    label: 'Shoes, Bags & Leather',
    sector: 'Retail & Fashion',
    keywords: ['shoe', 'shoes', 'footwear', 'leather', 'bag', 'bags', 'luggage', 'boots', 'sandals'],
    icons: ['Footprints', 'Briefcase', 'ShoppingBag', 'Luggage'],
  },
  {
    id: 'grocery',
    label: 'Grocery, Kiryana & Supermart',
    sector: 'Retail & Fashion',
    keywords: ['mart', 'supermarket', 'grocery', 'grocers', 'kiryana', 'provision', 'departmental', 'general store', 'store', 'bazaar', 'retail'],
    icons: ['ShoppingBag', 'ShoppingCart', 'Store', 'ShoppingBasket', 'Package', 'Tag'],
  },
  {
    id: 'bakery',
    label: 'Bakery, Cakes & Sweets',
    sector: 'Food & Agriculture',
    keywords: ['bakery', 'bakers', 'bake', 'cake', 'cakes', 'pastry', 'sweets', 'sweet', 'mithai', 'dessert', 'donut', 'croissant', 'confectionery'],
    icons: ['Cake', 'CakeSlice', 'Croissant', 'Cookie', 'Donut', 'Candy', 'ChefHat'],
  },
  {
    id: 'coffee',
    label: 'Coffee, Tea & Cafe',
    sector: 'Food & Agriculture',
    keywords: ['coffee', 'cafe', 'café', 'espresso', 'tea', 'chai', 'teahouse', 'beverage'],
    icons: ['Coffee', 'CupSoda', 'Leaf', 'Bean'],
  },
  {
    id: 'restaurant',
    label: 'Restaurant, Foods & Catering',
    sector: 'Food & Agriculture',
    keywords: ['restaurant', 'food', 'foods', 'kitchen', 'catering', 'caterers', 'grill', 'bbq', 'pizza', 'burger', 'biryani', 'tandoor', 'hotel', 'dhaba'],
    icons: ['Utensils', 'ChefHat', 'Pizza', 'Soup', 'Flame', 'UtensilsCrossed', 'Sandwich'],
  },
  {
    id: 'poultry',
    label: 'Dairy, Poultry & Meat',
    sector: 'Food & Agriculture',
    keywords: ['dairy', 'milk', 'butter', 'cheese', 'poultry', 'hatchery', 'chicken', 'egg', 'eggs', 'meat', 'butcher', 'beef', 'mutton'],
    icons: ['Milk', 'Egg', 'Bird', 'Beef', 'Tractor', 'Wheat'],
  },
  {
    id: 'seafood',
    label: 'Fish & Seafood',
    sector: 'Food & Agriculture',
    keywords: ['fish', 'seafood', 'fishery', 'aquarium', 'marine', 'prawn'],
    icons: ['Fish', 'Anchor', 'Waves', 'Ship'],
  },
  {
    id: 'agriculture',
    label: 'Agriculture, Fruits & Nursery',
    sector: 'Food & Agriculture',
    keywords: ['agriculture', 'agro', 'farm', 'seeds', 'fertilizer', 'pesticide', 'wheat', 'rice', 'flour', 'fruit', 'vegetable', 'organic', 'spices', 'nursery', 'garden', 'flower', 'florist'],
    icons: ['Wheat', 'Sprout', 'Leaf', 'Flower2', 'Apple', 'Carrot', 'Trees', 'Tractor'],
  },
  {
    id: 'water',
    label: 'Water Plant & Ice',
    sector: 'Food & Agriculture',
    keywords: ['water', 'mineral', 'ro plant', 'aqua', 'juice', 'juices', 'ice', 'cold storage'],
    icons: ['Droplet', 'Droplets', 'GlassWater', 'Waves', 'Snowflake', 'CupSoda'],
  },
  {
    id: 'traders',
    label: 'General Traders & Enterprises',
    sector: 'Services & Trade',
    keywords: ['traders', 'trading', 'trade', 'enterprise', 'enterprises', 'import', 'export', 'agency', 'distributors', 'suppliers', 'merchants', 'brothers', 'sons', 'company', 'group'],
    icons: ['Briefcase', 'Globe', 'Handshake', 'Layers', 'Building', 'Box', 'TrendingUp'],
  },
  {
    id: 'travel',
    label: 'Travel, Tours & Hotels',
    sector: 'Services & Trade',
    keywords: ['travel', 'travels', 'tour', 'tours', 'tourism', 'hajj', 'umrah', 'ticketing', 'airlines', 'flight', 'visa', 'holiday', 'resort'],
    icons: ['Plane', 'Compass', 'Globe', 'Luggage', 'MapPin', 'Hotel', 'Tent'],
  },
  {
    id: 'printing',
    label: 'Books, Printing & Stationery',
    sector: 'Services & Trade',
    keywords: ['book', 'books', 'bookshop', 'stationery', 'stationers', 'library', 'press', 'print', 'printers', 'printing', 'graphics', 'packaging', 'paper'],
    icons: ['BookOpen', 'Printer', 'PenTool', 'Newspaper', 'Library', 'ScrollText', 'Stamp'],
  },
  {
    id: 'education',
    label: 'School, Academy & Institute',
    sector: 'Services & Trade',
    keywords: ['academy', 'school', 'college', 'university', 'institute', 'tuition', 'coaching', 'education', 'training'],
    icons: ['GraduationCap', 'School', 'University', 'BookOpen', 'Award', 'Atom'],
  },
  {
    id: 'legal',
    label: 'Law, Tax & Accounting',
    sector: 'Services & Trade',
    keywords: ['law', 'legal', 'advocate', 'advocates', 'attorney', 'associates', 'chambers', 'notary', 'consultants', 'tax', 'audit', 'accountant', 'finance'],
    icons: ['Scale', 'Landmark', 'Gavel', 'Briefcase', 'FileCheck2', 'Banknote', 'ShieldCheck'],
  },
  {
    id: 'photo',
    label: 'Photography & Media Studio',
    sector: 'Services & Trade',
    keywords: ['studio', 'photo', 'photography', 'photographer', 'video', 'videography', 'film', 'media'],
    icons: ['Camera', 'Aperture', 'Video', 'Film', 'Focus', 'Frame'],
  },
  {
    id: 'music',
    label: 'Music & Sound Instruments',
    sector: 'Services & Trade',
    keywords: ['music', 'musical', 'sound', 'audio', 'instruments', 'guitar', 'dj', 'records'],
    icons: ['Music', 'Guitar', 'Headphones', 'Mic', 'Speaker', 'Radio'],
  },
  {
    id: 'sports',
    label: 'Sports, Gym & Fitness',
    sector: 'Services & Trade',
    keywords: ['gym', 'fitness', 'sports', 'sport', 'athletic', 'cricket', 'football', 'club'],
    icons: ['Dumbbell', 'Trophy', 'Medal', 'Target', 'Activity', 'Award'],
  },
  {
    id: 'security',
    label: 'Security, Locks & Keys',
    sector: 'Services & Trade',
    keywords: ['security', 'guard', 'guards', 'safety', 'lock', 'locks', 'locksmith', 'key', 'keys', 'safe'],
    icons: ['ShieldCheck', 'KeyRound', 'Lock', 'Shield', 'Siren'],
  },
  {
    id: 'laundry',
    label: 'Laundry & Cleaning Services',
    sector: 'Services & Trade',
    keywords: ['laundry', 'dry clean', 'dryclean', 'cleaning', 'cleaners', 'wash', 'janitorial'],
    icons: ['Droplets', 'Wind', 'Shirt', 'SprayCan', 'Waves'],
  },
];

export const BUSINESS_CATEGORIES: BusinessCategory[] = RAW_BUSINESS_CATEGORIES.map((cat) => ({
  ...cat,
  icons: cat.icons.filter(isValidIconName),
}));

export function getBusinessById(id: string): BusinessCategory | undefined {
  return BUSINESS_CATEGORIES.find((b) => b.id === id);
}

export function filterBusinesses(
  query: string,
  sector: BusinessSector = 'All'
): BusinessCategory[] {
  const q = query.trim().toLowerCase();
  return BUSINESS_CATEGORIES.filter((cat) => {
    if (sector !== 'All' && cat.sector !== sector) return false;
    if (!q) return true;
    return (
      cat.label.toLowerCase().includes(q) ||
      cat.sector.toLowerCase().includes(q) ||
      cat.keywords.some((kw) => kw.includes(q))
    );
  });
}

export interface LogoMatchResult {
  business: BusinessCategory | null;
  iconName: LucideIconName;
  matchedLabel: string;
}

function splitCamelCase(name: string): string[] {
  return name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([0-9]+)/g, ' $1 ')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

const INDEXED_ICONS = ALL_ICON_NAMES.map((name) => ({
  name,
  lower: name.toLowerCase(),
  tokens: splitCamelCase(name),
}));

export function detectBestLogo(shopName: string): LogoMatchResult {
  const raw = shopName.trim();
  if (!raw) {
    return {
      business: getBusinessById('grocery') ?? null,
      iconName: 'Store',
      matchedLabel: 'General Business',
    };
  }

  const padded = ` ${raw.toLowerCase()} `;
  const words = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  let bestCat: BusinessCategory | null = null;
  let bestCatScore = 0;

  for (const cat of BUSINESS_CATEGORIES) {
    let score = 0;
    for (const kw of cat.keywords) {
      if (padded.includes(` ${kw} `) || (kw.length >= 4 && padded.includes(kw))) {
        score += kw.length >= 6 ? 4 : 3;
      }
    }
    if (score > bestCatScore) {
      bestCatScore = score;
      bestCat = cat;
    }
  }

  if (bestCat && bestCatScore > 0 && bestCat.icons.length > 0) {
    return {
      business: bestCat,
      iconName: bestCat.icons[0],
      matchedLabel: bestCat.label,
    };
  }

  const skipGenericWords = new Set(['the', 'and', 'for', 'pvt', 'ltd', 'inc', 'new', 'best', 'good', 'super', 'al']);
  let bestIcon: LucideIconName | null = null;
  let bestIconScore = 0;
  let matchedWord = '';

  for (const w of words) {
    if (skipGenericWords.has(w)) continue;
    for (const item of INDEXED_ICONS) {
      if (item.lower === w) {
        return {
          business: null,
          iconName: item.name,
          matchedLabel: `Matched "${w}"`,
        };
      }
      if (item.tokens.includes(w)) {
        const sc = w.length * 2 - item.tokens.length;
        if (sc > bestIconScore) {
          bestIconScore = sc;
          bestIcon = item.name;
          matchedWord = w;
        }
      }
    }
  }

  if (bestIcon) {
    return {
      business: null,
      iconName: bestIcon,
      matchedLabel: `Matched "${matchedWord}"`,
    };
  }

  return {
    business: getBusinessById('traders') ?? null,
    iconName: 'Building2',
    matchedLabel: 'Enterprise Mark',
  };
}

const SHOWCASE_ICONS: string[] = [
  'Store', 'Building2', 'Briefcase', 'Crown', 'Gem', 'Award', 'ShieldCheck',
  'Cross', 'Stethoscope', 'Pill', 'HeartPulse', 'Wrench', 'Hammer', 'Drill',
  'Cog', 'Cpu', 'Laptop', 'Smartphone', 'Zap', 'Sun', 'BatteryCharging',
  'Flame', 'Paintbrush', 'Palette', 'Armchair', 'Sofa', 'BedDouble',
  'Cake', 'Coffee', 'Utensils', 'ChefHat', 'Pizza', 'ShoppingBag',
  'Milk', 'Egg', 'Bird', 'Fish', 'Wheat', 'Sprout', 'Leaf', 'Flower2',
  'Droplet', 'Snowflake', 'Shirt', 'Scissors', 'Footprints', 'Watch',
  'House', 'HardHat', 'Compass', 'Car', 'Bike', 'Truck', 'Plane', 'Ship',
  'Anchor', 'Globe', 'BookOpen', 'Printer', 'GraduationCap', 'Scale',
  'Landmark', 'Glasses', 'Camera', 'Music', 'Dumbbell', 'Trophy',
  'KeyRound', 'PawPrint', 'Trees', 'Mountain', 'Star', 'Feather',
];

export function searchAllLogos(query: string, limit = 84): LucideIconName[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return SHOWCASE_ICONS.filter(isValidIconName).slice(0, limit);
  }

  const terms = q.split(/\s+/).filter(Boolean);
  const scored = new Map<LucideIconName, number>();

  for (const cat of BUSINESS_CATEGORIES) {
    const labelHit = cat.label.toLowerCase().includes(q);
    const kwHit = cat.keywords.some((kw) => terms.some((t) => kw.includes(t) || t.includes(kw)));
    if (labelHit || kwHit) {
      cat.icons.forEach((iconStr, idx) => {
        const bonus = (labelHit ? 40 : 25) - idx;
        scored.set(iconStr, Math.max(scored.get(iconStr) ?? 0, bonus));
      });
    }
  }

  for (const item of INDEXED_ICONS) {
    let score = 0;
    if (item.lower === q) {
      score = 100;
    } else if (item.lower.startsWith(q)) {
      score = 70;
    } else if (terms.every((t) => item.tokens.some((tok) => tok === t))) {
      score = 60;
    } else if (terms.every((t) => item.lower.includes(t))) {
      score = 35;
    } else if (terms.some((t) => t.length >= 3 && item.lower.includes(t))) {
      score = 15;
    }

    if (score > 0) {
      scored.set(item.name, Math.max(scored.get(item.name) ?? 0, score));
    }
  }

  return Array.from(scored.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([name]) => name);
}

export function extractInitials(shopName: string): string {
  const cleaned = shopName
    .replace(/&/g, ' ')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim();

  if (!cleaned) return 'LH';

  const ignoreWords = new Set(['the', 'and', 'of', 'for', 'co', 'pvt', 'ltd', 'inc']);
  const words = cleaned
    .split(/\s+/)
    .filter((w) => w.length > 0 && !ignoreWords.has(w.toLowerCase()));

  const source = words.length > 0 ? words : cleaned.split(/\s+/);

  if (source.length === 1) {
    return source[0].slice(0, 2).toUpperCase();
  }

  return `${source[0][0]}${source[1][0]}`.toUpperCase();
}
