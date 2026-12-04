export type DepartmentId = 'women' | 'men' | 'kids' | 'traditional';

export type CountryId = 'india' | 'japan' | 'scotland' | 'morocco';

export interface CatalogItem {
  id: string;
  department: Exclude<DepartmentId, 'traditional'>;
  subCategory: string;
  name: string;
  material: string;
  price: number; // Price in Indian Rupees (₹)
  slogan: string;
  description: string;
  fitNote: string;
  careNote: string;
  sizes: string[];
  image: string;
  alt: string;
  tag?: string;
}

export interface TraditionalCountry {
  id: CountryId;
  name: string;
  region: string;
  heritageLabel: string;
  tagline: string;
}

export interface TraditionalOutfit {
  id: string;
  countryId: CountryId;
  countryName: string;
  name: string;
  material: string;
  price: number; // Price in Indian Rupees (₹)
  slogan: string;
  description: string;
  culturalNote: string;
  sizes: string[];
  image: string;
  alt: string;
}

export const DEPARTMENT_META: {
  id: DepartmentId;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'women',
    label: "Women's Wear",
    subtitle: '15 Distinct Styles: Crop Tops, Jeans, Sarees, Half Sarees & Couture',
  },
  {
    id: 'men',
    label: "Men's Wear",
    subtitle: '10 Distinct Styles: Bombers, Blazers, Knit Polos, Cargo, Jeans & Kurtas',
  },
  {
    id: 'kids',
    label: "Kids' Wear",
    subtitle: '5 Distinct Styles: Party Frocks, Pinafores, Overshirts, Kurtas & Hoodies',
  },
  {
    id: 'traditional',
    label: 'Traditional Outfit',
    subtitle: 'Heritage Attire from India, Japan, Scotland & Morocco',
  },
];

export const SUBCATEGORIES_BY_DEPARTMENT: Record<
  Exclude<DepartmentId, 'traditional'>,
  string[]
> = {
  women: [
    "All Women's",
    'Crop Top',
    'Top & Outerwear',
    'Jeans',
    'Saree',
    'Half Saree',
    'Dresses & Trousers',
    'Global Heritage',
  ],
  men: [
    "All Men's",
    'Shirts & Knitwear',
    'Blazers & Jackets',
    'Jeans & Cargo',
    'Ethnic & Heritage',
  ],
  kids: ["All Kids'", "Girls' Dresses", "Boys' Casual & Ethnic"],
};

export const CATALOG_ITEMS: CatalogItem[] = [
  // =========================================================================
  // WOMEN'S WEAR (15 Distinct Garment Cuts & Stitching Constructions)
  // =========================================================================
  {
    id: 'women-ivory-rib-crop-top',
    department: 'women',
    subCategory: 'Crop Top',
    name: 'Square-Neck Ribbed Tank Crop',
    material: '280gsm Ribbed Cotton',
    price: 1299,
    slogan: 'Clean square neckline cut with curved bustier hem.',
    description:
      'Sleeveless fine-gauge vertical rib knit featuring wide shoulder straps, structured square neckline, and curved bottom stitching.',
    fitNote: 'Contoured fit hitting cleanly above high-rise waistbands.',
    careNote: 'Machine wash cold; dry flat',
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/src/assets/images/rack_sculpted_crop_top_1796395088409.jpg',
    alt: 'Woman wearing an ivory square-neck ribbed cotton crop top with curved hem.',
    tag: 'Square Neck',
  },
  {
    id: 'women-black-mockneck-crop-top',
    department: 'women',
    subCategory: 'Crop Top',
    name: 'Mock-Neck Cutaway Ribbed Crop',
    material: 'Double-Knit Modal Rib',
    price: 1399,
    slogan: 'High mock collar paired with cutaway sleeveless shoulders.',
    description:
      'High-collar sleeveless crop top engineered with double-stitched armhole binding and fine vertical ribbing.',
    fitNote: 'Fitted silhouette through bust and ribcage.',
    careNote: 'Cold gentle wash',
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/src/assets/images/rack_black_mockneck_crop_1796396840568.jpg',
    alt: 'Woman wearing a black mock-neck sleeveless ribbed crop top.',
    tag: 'Mock Collar',
  },
  {
    id: 'women-cobalt-wrap-crop-top',
    department: 'women',
    subCategory: 'Crop Top',
    name: 'Three-Quarter Sleeve Wrap Tie Blouse',
    material: 'Pure European Linen',
    price: 1699,
    slogan: 'Surplice wrap bodice cinched with elongated waist ties.',
    description:
      'Cropped wrap-front blouse featuring a V-neckline, three-quarter sleeves, and French-seamed tie belt.',
    fitNote: 'Adjustable wrap waist; relaxed sleeve.',
    careNote: 'Cold wash; steam press',
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/src/assets/images/rack_cobalt_wrap_crop_1796396841837.jpg',
    alt: 'Woman wearing a cobalt-blue cropped linen wrap tie blouse.',
    tag: 'Wrap Tie',
  },
  {
    id: 'women-cobalt-poplin-shirt',
    department: 'women',
    subCategory: 'Top & Outerwear',
    name: 'Dropped-Shoulder Oversized Poplin Shirt',
    material: 'Italian Crisp Cotton',
    price: 2000,
    slogan: 'Pointed collar architecture with curved shirttail hem.',
    description:
      'Oversized button-down poplin shirt crafted with dropped shoulders, single-needle side seams, and deep buttoned cuffs.',
    fitNote: 'Generous modern drape; size down for a closer fit.',
    careNote: 'Machine wash cold gentle; steam press',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: '/src/assets/images/rack_cobalt_poplin_shirt_1796394453644.jpg',
    alt: 'Woman wearing an oversized cobalt blue cotton poplin button-down shirt.',
    tag: 'Button-Down',
  },
  {
    id: 'women-gabardine-trench-coat',
    department: 'women',
    subCategory: 'Top & Outerwear',
    name: 'Double-Breasted Belted Storm Trench',
    material: 'Water-Repellent Gabardine',
    price: 5499,
    slogan: 'Epaulette shoulders, storm flaps, and buckled waist belt.',
    description:
      'Tailored double-breasted trench coat with notched collar lapels, horn-style buttons, belted cuffs, and storm yoke.',
    fitNote: 'Tailored shoulder with room for layering.',
    careNote: 'Specialist dry clean only',
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/src/assets/images/rack_architectural_trench_1796394451148.jpg',
    alt: 'Woman wearing a stone-beige double-breasted belted gabardine trench coat.',
    tag: 'Storm Trench',
  },
  {
    id: 'women-indigo-straight-jeans',
    department: 'women',
    subCategory: 'Jeans',
    name: 'Selvedge Turn-Up Straight Jeans',
    material: '13oz Selvedge Denim',
    price: 2000,
    slogan: 'Classic five-pocket straight cut with contrast cuff.',
    description:
      'High-rise straight-leg jeans built with chainstitched selvedge outseams, copper rivets, and clean turned-up ankle hems.',
    fitNote: 'High-rise waist, classic straight leg.',
    careNote: 'Wash cold separately inside out',
    sizes: ['26', '28', '30', '32', '34'],
    image: '/src/assets/images/rack_indigo_straight_jeans_1796395090155.jpg',
    alt: 'Woman wearing indigo straight-leg selvedge denim jeans with turn-up cuffs.',
    tag: 'Straight Cut',
  },
  {
    id: 'women-charcoal-wide-jeans',
    department: 'women',
    subCategory: 'Jeans',
    name: 'Raw-Hem Wide-Leg Palazzo Jeans',
    material: '13.5oz Enzyme Denim',
    price: 2499,
    slogan: 'Sweeping wide-leg volume finished with frayed raw hems.',
    description:
      'High-waisted wide-leg denim jeans featuring felled back yoke, tonal bar-tack stitching, and unhemmed ankle drape.',
    fitNote: 'High-waisted with generous wide-leg drape.',
    careNote: 'Cold wash inside out',
    sizes: ['26', '28', '30', '32', '34'],
    image: '/src/assets/images/rack_charcoal_wide_jeans_1796396841496.jpg',
    alt: 'Woman wearing washed charcoal wide-leg raw-hem denim jeans.',
    tag: 'Wide Palazzo',
  },
  {
    id: 'women-ecru-carpenter-jeans',
    department: 'women',
    subCategory: 'Jeans',
    name: 'Utility Hammer-Loop Carpenter Jeans',
    material: '12.5oz Unbleached Bull Denim',
    price: 2299,
    slogan: 'Triple-stitched workwear pockets and side hammer loop.',
    description:
      'Utility carpenter jeans featuring reinforced slant pockets, side hammer strap, and contrast workwear topstitching.',
    fitNote: 'High rise with clean straight utility leg.',
    careNote: 'Machine wash cold gentle',
    sizes: ['26', '28', '30', '32', '34'],
    image: '/src/assets/images/rack_ecru_carpenter_jeans_1796396841926.jpg',
    alt: 'Woman wearing cream ecru carpenter denim jeans with side utility loop.',
    tag: 'Carpenter Cut',
  },
  {
    id: 'women-kanjeevaram-silk-saree',
    department: 'women',
    subCategory: 'Saree',
    name: 'Korvai Temple-Border Kanjeevaram Saree',
    material: 'Pure Mulberry Silk & Zari',
    price: 6499,
    slogan: 'Six-yard traditional drape with woven gold zari pallu.',
    description:
      'Handwoven Kanchipuram silk saree featuring intricate three-shuttle korvai temple borders and tailored matching blouse.',
    fitNote: 'Full 6.2m drape including unstitched silk blouse piece.',
    careNote: 'Specialist silk dry clean only',
    sizes: ['Free Size', 'Blouse S', 'Blouse M', 'Blouse L'],
    image: '/src/assets/images/trad_india_kanjeevaram_saree_1796395089690.jpg',
    alt: 'Woman wearing a crimson and gold zari Kanjeevaram silk saree.',
    tag: 'Six-Yard Saree',
  },
  {
    id: 'women-peacock-crimson-half-saree',
    department: 'women',
    subCategory: 'Half Saree',
    name: 'Pleated Langa Voni Half Saree',
    material: 'Pure Pattu Silk & Zari',
    price: 5499,
    slogan: 'Three-piece flared lehenga skirt, blouse & draped voni.',
    description:
      'South Indian festive Langa Voni crafted with deep knife-pleated zari border skirt, elbow-sleeve blouse, and diagonal voni drape.',
    fitNote: 'Tailored waist skirt with 2.4m pleated silk voni.',
    careNote: 'Dry clean only',
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/src/assets/images/women_half_saree_lehenga_1796397419012.jpg',
    alt: 'Woman wearing a South Indian pleated skirt and half saree Langa Voni.',
    tag: 'Half Saree',
  },
  {
    id: 'women-emerald-satin-wrap-dress',
    department: 'women',
    subCategory: 'Dresses & Trousers',
    name: 'Kimono-Sleeve Bias Wrap Midi Dress',
    material: '100% Viscose Satin',
    price: 3999,
    slogan: 'Bias-cut V-neck wrap waist with fluid kimono sleeves.',
    description:
      'Midi wrap dress cut on a 45-degree bias with flared elbow kimono sleeves and side-tied sash belt.',
    fitNote: 'Fluid bias cut; follows natural contours gracefully.',
    careNote: 'Dry clean or cold silk wash',
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/src/assets/images/rack_emerald_satin_dress_1796396842411.jpg',
    alt: 'Woman wearing an emerald bias-cut wrap midi dress with kimono sleeves.',
    tag: 'Bias Wrap',
  },
  {
    id: 'women-ivory-silk-column-dress',
    department: 'women',
    subCategory: 'Dresses & Trousers',
    name: 'Sleeveless Ruched-Waist Column Dress',
    material: '100% Hammered Mulberry Silk',
    price: 4299,
    slogan: 'Jewel-neck sleeveless column silhouette with side gathers.',
    description:
      'Sleeveless midi column dress tailored with bias-draped waist ruching, French seams, and concealed back zip.',
    fitNote: 'Clean elongated skim without clinging.',
    careNote: 'Specialist silk dry clean only',
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/src/assets/images/rack_silk_column_dress_1796394452480.jpg',
    alt: 'Woman wearing an ivory sleeveless hammered-silk column dress.',
    tag: 'Column Cut',
  },
  {
    id: 'women-black-pleated-trousers',
    department: 'women',
    subCategory: 'Dresses & Trousers',
    name: 'Twin-Pleat High-Waist Wool Trousers',
    material: 'Virgin Wool Blend',
    price: 2499,
    slogan: 'Deep tailored front pleats with belted high waistband.',
    description:
      'High-rise tailored trousers constructed with double front pleats, slant welt pockets, and pressed leg creases.',
    fitNote: 'High rise, full wide-leg tailoring.',
    careNote: 'Dry clean recommended',
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/src/assets/images/rack_pleated_wool_trousers_1796394451889.jpg',
    alt: 'Woman wearing high-waisted twin-pleat wide-leg wool trousers.',
    tag: 'Twin Pleat',
  },
  {
    id: 'women-japan-silk-kimono',
    department: 'women',
    subCategory: 'Global Heritage',
    name: 'Wide-Sleeve Chirimen Silk Kimono',
    material: 'Kyoto Crepe Silk & Brocade Obi',
    price: 7999,
    slogan: 'Straight-panel kimono tailoring cinched with brocade obi.',
    description:
      'Traditional Kyoto kimono featuring sweeping square sleeves, overlapping collar band, and crane embroidery.',
    fitNote: 'Adjustable length via traditional obi wrap.',
    careNote: 'Specialist silk care only',
    sizes: ['S', 'M', 'L'],
    image: '/src/assets/images/trad_japan_silk_kimono_1796395090681.jpg',
    alt: 'Woman wearing an embroidered Japanese silk kimono with brocade obi sash.',
    tag: 'Kimono Cut',
  },
  {
    id: 'women-morocco-sfifa-kaftan',
    department: 'women',
    subCategory: 'Global Heritage',
    name: 'Sfifa-Trimmed Floor Kaftan Gown',
    material: 'Satin Silk & Gold Passementerie',
    price: 6299,
    slogan: 'Hand-braided gold placket with structured mdamma belt.',
    description:
      'Floor-length Moroccan kaftan featuring front slit hem, hand-knotted aakad buttons, and braided sfifa trim.',
    fitNote: 'Fluid draped silhouette cinched at waist.',
    careNote: 'Dry clean only',
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/src/assets/images/trad_morocco_embroidered_kaftan_1796395092109.jpg',
    alt: 'Woman wearing a Moroccan embroidered sfifa silk kaftan gown.',
    tag: 'Kaftan Gown',
  },

  // =========================================================================
  // MEN'S WEAR (10 Distinct Garment Cuts & Stitching Constructions)
  // =========================================================================
  {
    id: 'men-olive-linen-shirt',
    department: 'men',
    subCategory: 'Shirts & Knitwear',
    name: 'Button-Down Long-Sleeve Linen Shirt',
    material: '100% European Linen',
    price: 2000,
    slogan: 'Tailored button-down collar cut for breathable drape.',
    description:
      'Long-sleeve collared linen shirt featuring mitered barrel cuffs, box-pleat back yoke, and mother-of-pearl buttons.',
    fitNote: 'Tailored modern fit across chest and shoulders.',
    careNote: 'Machine wash cold gentle; steam press',
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/src/assets/images/men_tailored_linen_shirt_1796397420286.jpg',
    alt: 'Man wearing an olive-slate button-down long-sleeve linen shirt.',
    tag: 'Button-Down',
  },
  {
    id: 'men-cream-waffle-polo',
    department: 'men',
    subCategory: 'Shirts & Knitwear',
    name: 'Open-Collar Waffle-Knit Polo',
    material: 'Combed Mercerized Cotton',
    price: 2199,
    slogan: 'Buttonless Johnny collar in dimensional honeycomb knit.',
    description:
      'Short-sleeve knitted polo featuring an open V-notch Johnny collar, ribbed sleeve cuffs, and breathable waffle stitch.',
    fitNote: 'Structured waist-tucked silhouette.',
    careNote: 'Gentle cold wash; dry flat',
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/src/assets/images/men_textured_knit_polo_1796397793370.jpg',
    alt: 'Man wearing a cream open-collar waffle-knit short-sleeve polo sweater.',
    tag: 'Waffle Knit',
  },
  {
    id: 'men-merino-rib-crewneck',
    department: 'men',
    subCategory: 'Shirts & Knitwear',
    name: 'Raglan Fisherman-Rib Merino Pullover',
    material: 'Extra-Fine Merino Wool',
    price: 2799,
    slogan: 'Five-gauge vertical rib knit with raglan shoulder seams.',
    description:
      'Heavy-gauge ribbed crewneck pullover knitted with articulated raglan sleeves and reinforced double-ribbed neckline.',
    fitNote: 'Structured classic fit.',
    careNote: 'Hand wash cool; dry flat',
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/src/assets/images/rack_merino_knit_sweater_1796394452406.jpg',
    alt: 'Charcoal heavy fisherman-rib merino wool crewneck sweater.',
    tag: 'Fisherman Rib',
  },
  {
    id: 'men-charcoal-wool-blazer',
    department: 'men',
    subCategory: 'Blazers & Jackets',
    name: 'Single-Breasted Notch-Lapel Blazer',
    material: 'Italian Worsted Wool',
    price: 4999,
    slogan: 'Two-button structured tailoring with crisp notch lapels.',
    description:
      'Single-breasted blazer crafted with padded architectural shoulders, flap pockets, and Bemberg cupro interior lining.',
    fitNote: 'Modern tailored fit.',
    careNote: 'Dry clean only',
    sizes: ['38', '40', '42', '44'],
    image: '/src/assets/images/men_charcoal_blazer_trousers_1796397420230.jpg',
    alt: 'Man wearing a charcoal two-button notch-lapel wool blazer.',
    tag: 'Notch Lapel',
  },
  {
    id: 'men-cognac-suede-bomber',
    department: 'men',
    subCategory: 'Blazers & Jackets',
    name: 'Zip-Front Suede Blouson Bomber',
    material: 'Supple Matte Goat Suede',
    price: 5999,
    slogan: 'Ribbed baseball collar with full-zip blouson waist.',
    description:
      'Cropped zip-front suede bomber jacket featuring heavy-gauge ribbed collar, cuffs, hem, and slanted welt hand pockets.',
    fitNote: 'Cropped waist blouson cut.',
    careNote: 'Specialist leather clean',
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/src/assets/images/men_suede_bomber_jacket_1796397792581.jpg',
    alt: 'Man wearing a cognac matte suede zip-front bomber jacket.',
    tag: 'Bomber Cut',
  },
  {
    id: 'men-indigo-chore-jacket',
    department: 'men',
    subCategory: 'Blazers & Jackets',
    name: 'Felled-Seam Selvedge Chore Jacket',
    material: '14oz Japanese Denim',
    price: 3899,
    slogan: 'Contrast triple-stitching and oversized utility patch pockets.',
    description:
      'Boxy workwear chore jacket cut from raw Okayama selvedge denim with metal tack buttons and buttoned chest pocket.',
    fitNote: 'Boxy studio cut; wears easily over tees.',
    careNote: 'Cold hand wash inside out',
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/src/assets/images/rack_selvedge_denim_jacket_1796394451958.jpg',
    alt: 'Man wearing a dark indigo felled-seam selvedge denim chore jacket.',
    tag: 'Chore Jacket',
  },
  {
    id: 'men-indigo-tapered-jeans',
    department: 'men',
    subCategory: 'Jeans & Cargo',
    name: 'Five-Pocket Tapered Raw Jeans',
    material: '13.5oz Raw Denim',
    price: 2000,
    slogan: 'Classic slim-tapered leg with reinforced coin pocket.',
    description:
      'Dark-wash tapered denim jeans engineered with copper rivets, heavy felled inseam, and clean cuffable ankle opening.',
    fitNote: 'Mid rise with clean tapered leg.',
    careNote: 'Wash cold inside out',
    sizes: ['30', '32', '34', '36'],
    image: '/src/assets/images/men_indigo_tapered_jeans_1796397420923.jpg',
    alt: 'Man wearing classic dark-wash indigo tapered five-pocket denim jeans.',
    tag: 'Tapered Jean',
  },
  {
    id: 'men-olive-cargo-pants',
    department: 'men',
    subCategory: 'Jeans & Cargo',
    name: 'Bellows-Pocket Ripstop Cargo Trousers',
    material: 'Heavyweight Cotton Ripstop',
    price: 2499,
    slogan: 'Button-flap thigh bellows pockets on a tapered utility leg.',
    description:
      'Articulated ripstop cargo trousers constructed with twin gusseted side cargo pockets, bar-tack stress stitching, and belt loops.',
    fitNote: 'Tailored slim-tapered utility fit.',
    careNote: 'Machine wash cold',
    sizes: ['30', '32', '34', '36'],
    image: '/src/assets/images/men_utility_cargo_pants_1796397794618.jpg',
    alt: 'Man wearing olive ripstop utility cargo trousers with side bellows pockets.',
    tag: 'Cargo Utility',
  },
  {
    id: 'men-ivory-bandhgala-kurta',
    department: 'men',
    subCategory: 'Ethnic & Heritage',
    name: 'Zardozi-Embroidered Bandhgala & Kurta',
    material: 'Raw Tussar Silk',
    price: 5899,
    slogan: 'Mandarin-collar Nehru waistcoat over tailored silk kurta.',
    description:
      'Three-piece Indian ethnic ensemble featuring intricate floral zardozi embroidery on a structured Nehru bandhgala jacket.',
    fitNote: 'Tailored ceremonial fit.',
    careNote: 'Dry clean only',
    sizes: ['38', '40', '42', '44'],
    image: '/src/assets/images/trad_india_ivory_sherwani_1796396842843.jpg',
    alt: 'Indian man wearing an ivory silk Bandhgala kurta and embroidered Nehru jacket.',
    tag: 'Bandhgala',
  },
  {
    id: 'men-scotland-tartan-kilt',
    department: 'men',
    subCategory: 'Ethnic & Heritage',
    name: 'Knife-Pleated Tartan Kilt & Tweed Jacket',
    material: '16oz Scottish Worsted Wool',
    price: 5899,
    slogan: 'Argyll tweed jacket paired with buckled wool tartan kilt.',
    description:
      'Authentic Scottish formal Highland attire featuring knife-pleated tartan wool kilt, leather sporran, and tweed jacket.',
    fitNote: 'Adjustable twin side kilt buckles.',
    careNote: 'Specialist wool dry clean',
    sizes: ['30', '32', '34', '36'],
    image: '/src/assets/images/trad_scotland_tartan_attire_1796395090665.jpg',
    alt: 'Scottish man wearing a pleated tartan kilt and charcoal wool tweed jacket.',
    tag: 'Highland Kilt',
  },

  // =========================================================================
  // KIDS' WEAR (5 Distinct Garment Cuts & Stitching Constructions)
  // =========================================================================
  {
    id: 'kids-cobalt-floral-frock',
    department: 'kids',
    subCategory: "Girls' Dresses",
    name: 'Puff-Sleeve Embroidered Party Frock',
    material: 'Cotton Silk & Tulle Underlay',
    price: 1799,
    slogan: 'Gathered waist pleats with scalloped floral threadwork.',
    description:
      'Flared festive party frock detailed with elastic puff sleeves, satin ribbon waist bow, and breathable cotton lining.',
    fitNote: 'Comfortable flared A-line with soft lining.',
    careNote: 'Gentle hand wash cold',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y'],
    image: '/src/assets/images/kids_girls_festive_frock_1796397420771.jpg',
    alt: 'Young girl wearing a cobalt floral-embroidered puff-sleeve party frock.',
    tag: 'Party Frock',
  },
  {
    id: 'kids-girls-denim-pinafore',
    department: 'kids',
    subCategory: "Girls' Dresses",
    name: 'Button-Front Denim Pinafore & Blouse',
    material: '10oz Soft Denim & Cotton Poplin',
    price: 1699,
    slogan: 'A-line overall jumper stitched with twin patch pockets.',
    description:
      'Two-piece set pairing an indigo button-front denim pinafore dress with a Peter-Pan collar puff-sleeve cotton blouse.',
    fitNote: 'Easy pullover & button-front fit.',
    careNote: 'Machine wash cold gentle',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y'],
    image: '/src/assets/images/kids_girls_denim_pinafore_1796397794907.jpg',
    alt: 'Young girl wearing a button-front denim pinafore jumper over a white puff-sleeve blouse.',
    tag: 'Denim Pinafore',
  },
  {
    id: 'kids-boys-denim-shirt-set',
    department: 'kids',
    subCategory: "Boys' Casual & Ethnic",
    name: 'Collared Cotton Shirt & Denim Overshirt',
    material: '100% Soft Combed Cotton',
    price: 1899,
    slogan: 'Layered snap-button denim overshirt with stretch chinos.',
    description:
      'Three-piece casual set combining a crisp collared button-down shirt, washed denim overshirt, and navy twill chinos.',
    fitNote: 'Adjustable elastic-waistband chinos.',
    careNote: 'Machine wash cold gentle',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y'],
    image: '/src/assets/images/kids_boys_denim_shirt_set_1796397423535.jpg',
    alt: 'Young boy wearing a sky-blue collared shirt, denim overshirt, and navy chinos.',
    tag: 'Overshirt Set',
  },
  {
    id: 'kids-boys-festive-kurta',
    department: 'kids',
    subCategory: "Boys' Casual & Ethnic",
    name: 'Embroidered Nehru Vest & Silk Kurta',
    material: 'Soft Raw Silk & Cotton',
    price: 2199,
    slogan: 'Stand-collar silk waistcoat embroidered for family weddings.',
    description:
      'Festive Indian boys ensemble pairing an ivory straight-cut silk kurta and churidar with an embroidered saffron Nehru vest.',
    fitNote: 'Soft breathable cotton-backed silk for all-day comfort.',
    careNote: 'Dry clean recommended',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y'],
    image: '/src/assets/images/kids_boys_festive_kurta_1796397794966.jpg',
    alt: 'Young boy wearing an ivory silk kurta and saffron embroidered Nehru vest.',
    tag: 'Ethnic Kurta',
  },
  {
    id: 'kids-hoodie-jogger-set',
    department: 'kids',
    subCategory: "Boys' Casual & Ethnic",
    name: 'Colorblock Fleece Hoodie & Cargo Joggers',
    material: '320gsm Loopback Cotton Fleece',
    price: 1599,
    slogan: 'Kangaroo-pocket pullover hoodie with cuffed cargo joggers.',
    description:
      'Active streetwear set featuring a two-tone fleece pullover hoodie, double-lined hood, and flap-pocket cargo joggers.',
    fitNote: 'Relaxed athletic cut with ribbed ankle cuffs.',
    careNote: 'Machine wash cold',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y'],
    image: '/src/assets/images/kids_hoodie_jogger_set_1796397795622.jpg',
    alt: 'Young boy wearing a cobalt-and-charcoal colorblock fleece hoodie and cargo joggers.',
    tag: 'Hoodie & Jogger',
  },
];

export const TRADITIONAL_COUNTRIES: TraditionalCountry[] = [
  {
    id: 'india',
    name: 'India',
    region: 'South Asia',
    heritageLabel: '4 Heritage Styles',
    tagline: 'Kanjeevaram Saree, Langa Voni Half Saree, Bandhgala & Kids Kurta.',
  },
  {
    id: 'japan',
    name: 'Japan',
    region: 'East Asia',
    heritageLabel: 'Signature Kimono',
    tagline: 'Crane-embroidered Kyoto chirimen silk cinched with brocade obi.',
  },
  {
    id: 'scotland',
    name: 'Scotland',
    region: 'United Kingdom',
    heritageLabel: 'Highland Tartan',
    tagline: 'Knife-pleated worsted tartan kilt paired with charcoal tweed jacket.',
  },
  {
    id: 'morocco',
    name: 'Morocco',
    region: 'North Africa',
    heritageLabel: 'Fez Silk Kaftan',
    tagline: 'Emerald satin kaftan detailed with hand-braided gold sfifa.',
  },
];

export const TRADITIONAL_OUTFITS_BY_COUNTRY: Record<
  CountryId,
  TraditionalOutfit[]
> = {
  india: [
    {
      id: 'trad-india-kanjeevaram',
      countryId: 'india',
      countryName: 'India',
      name: 'Korvai Temple-Border Kanjeevaram Saree',
      material: 'Pure Mulberry Silk & Zari',
      price: 6499,
      slogan: 'Six yards of heirloom silk woven with timeless grace.',
      description:
        'Handwoven in Kanchipuram in deep crimson silk with traditional temple borders and antique-gold zari pallu motifs.',
      culturalNote: 'Three-shuttle korvai weave for weddings and festivals.',
      sizes: ['Free Size', 'Blouse S', 'Blouse M', 'Blouse L'],
      image: '/src/assets/images/trad_india_kanjeevaram_saree_1796395089690.jpg',
      alt: 'Indian woman wearing a crimson and gold zari Kanjeevaram silk saree.',
    },
    {
      id: 'trad-india-half-saree',
      countryId: 'india',
      countryName: 'India',
      name: 'Pleated Langa Voni Half Saree',
      material: 'Pure Pattu Silk & Zari',
      price: 5499,
      slogan: 'Three-piece flared lehenga skirt, blouse & draped voni.',
      description:
        'South Indian festive silk half saree featuring a pleated crimson gold-border skirt, peacock-blue blouse, and draped zari voni.',
      culturalNote: 'Iconic South Indian festive couture.',
      sizes: ['XS', 'S', 'M', 'L'],
      image: '/src/assets/images/women_half_saree_lehenga_1796397419012.jpg',
      alt: 'Indian woman wearing a South Indian crimson and peacock-blue silk half saree.',
    },
    {
      id: 'trad-india-ivory-bandhgala',
      countryId: 'india',
      countryName: 'India',
      name: 'Zardozi-Embroidered Bandhgala & Kurta',
      material: 'Raw Tussar Silk',
      price: 5899,
      slogan: 'Mandarin-collar Nehru waistcoat over tailored silk kurta.',
      description:
        'Structured ivory raw silk Nehru jacket hand-embroidered with floral zardozi motifs over a matching long kurta and churidar.',
      culturalNote: 'Signature Indian ceremonial menswear ensemble.',
      sizes: ['38', '40', '42', '44'],
      image: '/src/assets/images/trad_india_ivory_sherwani_1796396842843.jpg',
      alt: 'Indian man wearing an ivory silk Bandhgala kurta and embroidered Nehru jacket.',
    },
    {
      id: 'trad-india-kids-kurta',
      countryId: 'india',
      countryName: 'India',
      name: 'Boys Embroidered Nehru Vest & Kurta',
      material: 'Soft Raw Silk & Cotton',
      price: 2199,
      slogan: 'Stand-collar silk waistcoat embroidered for family weddings.',
      description:
        'Festive Indian boys ensemble pairing an ivory straight-cut silk kurta and churidar with an embroidered saffron Nehru vest.',
      culturalNote: 'Handcrafted festive wear for young celebrations.',
      sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y'],
      image: '/src/assets/images/kids_boys_festive_kurta_1796397794966.jpg',
      alt: 'Young Indian boy wearing an ivory silk kurta and saffron embroidered Nehru vest.',
    },
  ],
  japan: [
    {
      id: 'trad-japan-crane-kimono',
      countryId: 'japan',
      countryName: 'Japan',
      name: 'Wide-Sleeve Chirimen Silk Kimono',
      material: 'Chirimen Crepe Silk & Obi',
      price: 7999,
      slogan: 'Straight-panel kimono tailoring cinched with brocade obi.',
      description:
        'Deep indigo chirimen silk kimono featuring hand-stitched crane and pine motifs with gold-brocade obi sash.',
      culturalNote: 'Rooted in centuries of Kyoto textile artistry.',
      sizes: ['S', 'M', 'L'],
      image: '/src/assets/images/trad_japan_silk_kimono_1796395090681.jpg',
      alt: 'Japanese woman wearing a deep indigo crane-embroidered silk kimono with brocade obi.',
    },
  ],
  scotland: [
    {
      id: 'trad-scotland-highland-kilt',
      countryId: 'scotland',
      countryName: 'Scotland',
      name: 'Knife-Pleated Tartan Kilt & Tweed Jacket',
      material: '16oz Scottish Worsted Wool',
      price: 5899,
      slogan: 'Argyll tweed jacket paired with buckled wool tartan kilt.',
      description:
        'Knife-pleated emerald and navy tartan wool kilt paired with charcoal tweed Argyll jacket, sporran, and tartan tie.',
      culturalNote: 'Woven in Scotland from heavyweight worsted wool.',
      sizes: ['30', '32', '34', '36'],
      image: '/src/assets/images/trad_scotland_tartan_attire_1796395090665.jpg',
      alt: 'Scottish man wearing an emerald tartan kilt with charcoal tweed jacket and leather sporran.',
    },
  ],
  morocco: [
    {
      id: 'trad-morocco-emerald-kaftan',
      countryId: 'morocco',
      countryName: 'Morocco',
      name: 'Sfifa-Trimmed Floor Kaftan Gown',
      material: 'Satin Silk & Gold Thread',
      price: 6299,
      slogan: 'Hand-braided gold placket with structured mdamma belt.',
      description:
        'Floor-sweeping emerald Moroccan kaftan adorned with gold sfifa braid trim, aakad buttons, and sculpted mdamma belt.',
      culturalNote: 'Crafted by master maâlems in Fez.',
      sizes: ['XS', 'S', 'M', 'L'],
      image: '/src/assets/images/trad_morocco_embroidered_kaftan_1796395092109.jpg',
      alt: 'Moroccan woman wearing an emerald silk kaftan embroidered with gold sfifa trim.',
    },
  ],
};

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 99;
