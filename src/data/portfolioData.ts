export type ProjectStatus = 'Live' | 'Completed' | 'In Progress' | 'Concept' | 'Pending Confirmation';

export type ProjectCategory =
  | 'Web & E-Commerce'
  | 'AI & Automation'
  | 'Platforms & Tools'
  | 'Engineering & Design';

export type SchematicKind = 'web' | 'ai' | 'bim' | 'cad' | 'cnc';

export interface ProjectItem {
  id: string;
  index: string;
  name: string;
  shortDescription: string;
  category: ProjectCategory;
  disciplineTag: string;
  status: ProjectStatus;
  technologies: string[];
  schematic: SchematicKind;
  /**
   * ASSET SLOT: Add your actual project screenshot path here (e.g. '/assets/projects/mybata-cover.jpg')
   * once your project visuals are supplied. Leave null to display a clearly labelled image placeholder.
   */
  coverImage: string | null;
  coverAlt: string;
  coverObjectTop?: boolean;
  placeholderSlot: string;
  /**
   * Optional additional screenshots, technical drawings, or previews.
   */
  galleryImages: Array<{ src: string; caption: string }>;
  liveUrl: string | null;
  repoUrl: string | null;
  caseStudy: {
    overview: string;
    purpose: string;
    focusArea: string;
    features: string[];
    scopeOfWork: string[];
    technicalNotes: string;
  };
}

export interface DisciplineItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  accent: 'electric' | 'industrial';
  schematic: SchematicKind;
  summary: string;
  capabilities: string[];
  associatedProjectIds: string[];
  assetSlotLabel: string;
  placeholderSlot: string;
  /**
   * Studio-rendered discipline visual study (used only when no actual project/work sample image is supplied yet).
   */
  disciplineVisualImage: string;
  /**
   * ASSET SLOT: Optional path to your own real discipline showcase image, CAD sheet, or Revit render.
   * When set (or when an associated project supplies a coverImage), real work imagery takes priority.
   */
  sampleAssetImage: string | null;
}

export interface ToolCategory {
  id: string;
  code: string;
  category: string;
  accent: 'electric' | 'industrial';
  description: string;
  items: string[];
}

export interface LearningTrack {
  id: string;
  code: string;
  focus: string;
  direction: string;
  summary: string;
}

export interface SocialLinkSlot {
  id: string;
  platform: string;
  /**
   * EDITABLE HANDLE: Replace null with your full profile URL when ready
   * (e.g., 'https://linkedin.com/in/your-handle').
   */
  url: string | null;
  handleText: string;
}

export const SITE_IDENTITY = {
  fullName: 'OLUSEGUN SAMSON',
  brandMark: 'OLSTECH',
  displayMark: 'OLUSEGUN SAMSON {OLSTECH}',
  descriptor: 'DIGITAL × ENGINEERING',
  positioning: 'Digital & Engineering Design',
  stageNote: 'Developing Multidisciplinary Practitioner',
  location: 'Nigeria · Remote & Hybrid Collaboration',
  /**
   * PERSONAL PHOTOGRAPH SLOT:
   * Replace null with the path or URL to your portrait image
   * (e.g., '/assets/olusegun-portrait.jpg') when ready.
   */
  portraitImage: '/assets/aistudio/Futuristic_Tech_Portrait_in_Blue_and_Orange_379eb709.png' as string | null,
  portraitAlt: 'Portrait of Olusegun Samson (OLSTECH)',
  portraitAspectNote: '10:11 Studio Frame · Click Change Photo to swap',
  copyrightYear: '2026',
};

export const CONTACT_INFO = {
  phoneDisplay: '08035248655',
  phoneHref: 'tel:+2348035248655',
  whatsappHref: 'https://wa.me/2348035248655',
  email: 'olagunjusegun2013@gmail.com',
  emailHref: 'mailto:olagunjusegun2013@gmail.com',
};

export const SOCIAL_LINKS: SocialLinkSlot[] = [
  {
    id: 'linkedin',
    platform: 'LinkedIn',
    url: null,
    handleText: 'Reserved — Add LinkedIn URL',
  },
  {
    id: 'github',
    platform: 'GitHub',
    url: null,
    handleText: 'Reserved — Add GitHub URL',
  },
  {
    id: 'instagram',
    platform: 'Instagram',
    url: null,
    handleText: 'Reserved — Add Instagram URL',
  },
  {
    id: 'x',
    platform: 'X (Twitter)',
    url: null,
    handleText: 'Reserved — Add X Profile URL',
  },
];

export const HERO_COPY = {
  eyebrow: 'DIGITAL × ENGINEERING',
  headline: 'Building across responsive web systems, AI workflows, and technical CAD design.',
  introduction:
    'Olusegun Samson (OLSTECH) is a developing multidisciplinary practitioner connecting modern digital interfaces and AI-assisted development with architectural BIM, mechanical drafting, and CNC fabrication.',
  primaryCta: 'Explore My Work',
  secondaryCta: 'Contact Me',
};

export const INTRO_STATEMENT = {
  label: '01. Multidisciplinary Direction',
  statement:
    'Rather than separating software from physical engineering, OLSTECH treats digital products, automated workflows, architectural modelling, and technical drafting as connected problem-solving systems.',
  pillars: [
    {
      code: 'D-01',
      title: 'Digital Interfaces & Web',
      detail: 'Clean HTML/CSS architecture, responsive layouts, e-commerce concepts, and AI-assisted interface builds.',
    },
    {
      code: 'D-02',
      title: 'AI Operations & Workflows',
      detail: 'Practical experimentation with AI coding platforms, prompt systems, and n8n workflow automation.',
    },
    {
      code: 'D-03',
      title: 'CAD, BIM & Fabrication',
      detail: 'Developing foundations across Revit, AutoCAD 2D/3D drafting, graphic composition, and CNC preparation.',
    },
  ],
};

export const DISCIPLINES: DisciplineItem[] = [
  {
    id: 'web-development',
    code: '01',
    title: 'Web Development',
    subtitle: 'Responsive Interfaces & Digital Products',
    accent: 'electric',
    schematic: 'web',
    summary:
      'Designing and structuring clean, responsive websites, web applications, and commerce interfaces built around usability and straightforward navigation.',
    capabilities: [
      'Responsive website development',
      'Frontend development with HTML & CSS',
      'AI-assisted website creation',
      'Digital interfaces & UX/UI structure',
      'E-commerce and web application concepts',
    ],
    associatedProjectIds: [
      'mybata',
      'ministore',
      'luxfashion',
      'veloce-fintech',
      'taskflow',
      'mytrip',
      'catering-website',
      'vogue-house',
      'lumen-house',
    ],
    assetSlotLabel: 'Reserved Slot — Web Development Screenshots',
    placeholderSlot: 'public/assets/disciplines/web-development.jpg',
    disciplineVisualImage: '/src/assets/images/discipline_web_interface_1797427656883.jpg',
    sampleAssetImage: null,
  },
  {
    id: 'ai-operations',
    code: '02',
    title: 'Artificial Intelligence & AI Operations',
    subtitle: 'Automated Workflows & Vibe Coding',
    accent: 'electric',
    schematic: 'ai',
    summary:
      'Exploring how modern AI tools, structured prompting, and workflow automation platforms can accelerate web creation and everyday operational processes.',
    capabilities: [
      'AI tools and modern creative platforms',
      'Vibe coding & rapid prototype iteration',
      'AI-assisted software development',
      'AI workflow exploration',
      'n8n automation learning & intelligent workflow concepts',
    ],
    associatedProjectIds: [
      'premiernews',
      'delivery-management-system',
    ],
    assetSlotLabel: 'Reserved Slot — AI & Automation Interface Screenshots',
    placeholderSlot: 'public/assets/disciplines/ai-automation.jpg',
    disciplineVisualImage: '/src/assets/images/discipline_ai_automation_1797427659132.jpg',
    sampleAssetImage: null,
  },
  {
    id: 'architectural-bim',
    code: '03',
    title: 'Architectural Design & BIM',
    subtitle: 'Spatial Modelling & Technical Documentation',
    accent: 'industrial',
    schematic: 'bim',
    summary:
      'Developing structured architectural drawing and Building Information Modelling practices to translate spatial concepts into coordinated models and sheets.',
    capabilities: [
      'Autodesk Revit fundamentals',
      'Building Information Modelling (BIM) workflows',
      'Architectural floor plans & elevations',
      'Building design and 3D spatial modelling',
      'Technical documentation structure',
    ],
    associatedProjectIds: [],
    assetSlotLabel: 'Reserved Slot — Revit Models & Architectural Renders',
    placeholderSlot: 'public/assets/disciplines/architecture-bim.jpg',
    disciplineVisualImage: '/src/assets/images/discipline_architecture_bim_1797427658969.jpg',
    sampleAssetImage: null,
  },
  {
    id: 'industrial-mechanical',
    code: '04',
    title: 'Industrial & Mechanical Drawing',
    subtitle: 'Precision Drafting & Engineering Concepts',
    accent: 'industrial',
    schematic: 'cad',
    summary:
      'Practising clear, dimension-accurate 2D and 3D technical drafting in AutoCAD for mechanical components, assemblies, and industrial design ideas.',
    capabilities: [
      'AutoCAD drafting & layer discipline',
      'Industrial technical drawings',
      'Mechanical component drawing',
      'Engineering design concepts',
      '2D orthographic & 3D technical design',
    ],
    associatedProjectIds: [],
    assetSlotLabel: 'Reserved Slot — AutoCAD Blueprints & Mechanical Drawings',
    placeholderSlot: 'public/assets/disciplines/industrial-cad.jpg',
    disciplineVisualImage: '/src/assets/images/discipline_industrial_cad_1797427659705.jpg',
    sampleAssetImage: null,
  },
  {
    id: 'graphic-cnc',
    code: '05',
    title: 'Graphic Design & CNC',
    subtitle: 'Visual Communication & Digital Fabrication',
    accent: 'industrial',
    schematic: 'cnc',
    summary:
      'Bridging visual composition with physical output by combining graphic layout principles, vector preparation, CNC engraving, and precision cutting concepts.',
    capabilities: [
      'Graphic design & visual communication',
      'Layout & typographic design composition',
      'CNC design & vector path planning',
      'Digital fabrication workflows',
      'Engraving and precision design concepts',
    ],
    associatedProjectIds: [],
    assetSlotLabel: 'Reserved Slot — Branding & CNC Toolpath Samples',
    placeholderSlot: 'public/assets/disciplines/graphic-cnc.jpg',
    disciplineVisualImage: '/src/assets/images/discipline_graphic_cnc_1797427660259.jpg',
    sampleAssetImage: null,
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'mybata',
    index: '01',
    name: 'MyBATA',
    shortDescription:
      'Leather marketplace structured for leather goods discovery, category browsing, and merchant product listings.',
    category: 'Web & E-Commerce',
    disciplineTag: 'Leather Marketplace',
    status: 'Pending Confirmation',
    technologies: ['HTML', 'CSS', 'Responsive UI', 'Marketplace Architecture'],
    schematic: 'web',
    coverImage: null,
    coverAlt: 'MyBATA leather marketplace screenshot placeholder',
    placeholderSlot: 'public/assets/projects/mybata-cover.jpg',
    galleryImages: [],
    liveUrl: null,
    repoUrl: null,
    caseStudy: {
      overview:
        'A dedicated leather marketplace web platform focused on showcasing leather goods, footwear, and artisan accessories through clean product cards and clear category navigation.',
      purpose:
        'Organize scattered leather goods listings into a searchable, structured storefront where buyers can compare products and browse categories comfortably on mobile and desktop.',
      focusArea: 'E-commerce merchandising structure and mobile-friendly product browsing.',
      features: [
        'Categorized storefront browsing for footwear and leather items',
        'Structured product detail cards with pricing and material slots',
        'Responsive grid adaptation across phone and desktop viewports',
      ],
      scopeOfWork: [
        'Storefront layout hierarchy for leather product categories',
        'Product listing views and filtering structure',
        'Responsive storefront design exploration',
      ],
      technicalNotes:
        'Awaiting actual MyBATA marketplace screenshots, confirmed build status, and repository or deployment URL.',
    },
  },
  {
    id: 'ministore',
    index: '02',
    name: 'MINISTORE',
    shortDescription:
      'WhatsApp shopping website designed to turn compact product catalogues into direct messaging orders.',
    category: 'Web & E-Commerce',
    disciplineTag: 'WhatsApp Shopping Site',
    status: 'Pending Confirmation',
    technologies: ['HTML', 'CSS', 'Web Interface', 'WhatsApp Order Flow'],
    schematic: 'web',
    coverImage: null,
    coverAlt: 'MINISTORE WhatsApp shopping website screenshot placeholder',
    placeholderSlot: 'public/assets/projects/ministore-cover.jpg',
    galleryImages: [],
    liveUrl: null,
    repoUrl: null,
    caseStudy: {
      overview:
        'A lightweight storefront model built around fast mobile browsing where customers can select items and send structured order summaries directly into WhatsApp.',
      purpose:
        'Reduce online checkout friction for small and medium retail sellers who already close customer orders through WhatsApp conversations.',
      focusArea: 'Reducing checkout friction for small and medium retail sellers.',
      features: [
        'Compact product catalogue grid tailored for mobile screens',
        'Item selection and summary handoff into WhatsApp messaging',
        'Clear pricing and merchant contact structure',
      ],
      scopeOfWork: [
        'Compact product grid and quick-add cart summary',
        'Direct WhatsApp message handoff structure',
        'Mobile-first responsive layout',
      ],
      technicalNotes:
        'Awaiting actual MINISTORE interface screenshots, product previews, and confirmed deployment status.',
    },
  },
  {
    id: 'luxfashion',
    index: '03',
    name: 'LUXFashion',
    shortDescription:
      'Luxury fashion e-commerce platform balancing editorial negative space with curated lookbook merchandising and refined storefront navigation.',
    category: 'Web & E-Commerce',
    disciplineTag: 'Fashion E-Commerce',
    status: 'Live',
    technologies: ['Base44', 'HTML5', 'CSS3', 'JavaScript', 'Editorial UI'],
    schematic: 'web',
    coverImage: '/assets/projects/luxfashion-cover.jpg',
    coverAlt: 'LUXFashion editorial storefront preview',
    placeholderSlot: 'public/assets/projects/luxfashion-cover.jpg',
    galleryImages: [],
    liveUrl: 'https://luxfashion.base44.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/lux_brand',
    caseStudy: {
      overview:
        'A live contemporary luxury fashion storefront ("LUXFashion — Where Luxury Meets Beauty") focusing on refined editorial typography, structured collection grids, and calm browsing pacing.',
      purpose:
        'Elevate apparel presentation with an editorial storefront architecture that keeps product silhouettes, sizing, and material notes legible across viewports.',
      focusArea: 'Editorial visual hierarchy and high-contrast retail framing.',
      features: [
        'Collection landing layout and lookbook framing',
        'Product detail architecture for sizing and material details',
        'Responsive desktop-to-mobile retail grid adaptation',
      ],
      scopeOfWork: [
        'Collection landing layout and lookbook framing',
        'Companion static HTML/CSS/JS SPA architecture in the lux_brand repository',
        'Live storefront hosted on Base44',
      ],
      technicalNotes:
        'Live deployment verified at https://luxfashion.base44.app (HTTP 200; title: "LUXFashion — Where Luxury Meets Beauty"). The companion GitHub repository (lux_brand) contains an earlier static HTML/CSS/JS implementation (its Vercel preview at luxbrand-beta.vercel.app currently returns 404).',
    },
  },
  {
    id: 'delivery-management-system',
    index: '04',
    name: 'Delivery Management System',
    shortDescription:
      'Logistics dashboard and operational web interface for organizing dispatch records, checkpoints, and rider coordination.',
    category: 'Platforms & Tools',
    disciplineTag: 'Logistics Dashboard',
    status: 'Live',
    technologies: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Firebase', 'Framer Motion'],
    schematic: 'ai',
    coverImage: '/assets/projects/delivery-management-cover.png',
    coverAlt: 'DMS Enterprise Logistics Suite customer tracking portal screenshot',
    coverObjectTop: true,
    placeholderSlot: 'public/assets/projects/delivery-management-cover.png',
    galleryImages: [],
    liveUrl: 'https://dmslogistic.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/DMS_logistics',
    caseStudy: {
      overview:
        'A live enterprise logistics suite featuring an operations console, customer shipment tracking portal, and driver delivery workflow built with React 19, TypeScript, and Firebase.',
      purpose:
        'Replace ad-hoc dispatch tracking with a structured platform where order intake, courier assignment, transit checkpoints, and delivery statuses stay visible in one place.',
      focusArea: 'Operational clarity, live waybill tracking UI, and multi-role dispatch flow.',
      features: [
        'Customer tracking portal with shipment lookup, telemetry log, and map view',
        'Operations dashboard and driver app workflows backed by Firebase',
        'Responsive dispatch queue views and consignment manifest summaries',
      ],
      scopeOfWork: [
        'React 19 + TypeScript + Vite frontend with Tailwind CSS and Motion',
        'Firebase integration for application data and authentication flows',
        'Live Vercel deployment connected to the DMS_logistics repository',
      ],
      technicalNotes:
        'Live root deployment verified at https://dmslogistic.vercel.app (HTTP 200; title: "DMS Enterprise Logistics Suite - Operations, Customer Portal & Driver App"). Direct navigation to /admin currently returns HTTP 404 on Vercel because a vercel.json SPA rewrite rule is not yet configured in the repository.',
    },
  },
  {
    id: 'veloce-fintech',
    index: '05',
    name: 'Veloce Fintech',
    shortDescription:
      'Neo-fintech precision banking interface for multi-currency treasury, spatial cards, yield vaults, and transaction ledger review.',
    category: 'Platforms & Tools',
    disciplineTag: 'Neo-Fintech Banking App',
    status: 'Live',
    technologies: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Recharts', 'Framer Motion'],
    schematic: 'web',
    coverImage: null,
    coverAlt: 'Veloce Fintech precision banking screenshot placeholder',
    placeholderSlot: 'public/assets/projects/veloce-fintech-cover.jpg',
    galleryImages: [],
    liveUrl: 'https://veloce-app-nine.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/veloce_app',
    caseStudy: {
      overview:
        'A live neo-fintech precision banking web application featuring multi-currency treasury views, spatial card management, yield vaults, transfers, analytics, and interactive audit receipts.',
      purpose:
        'Explore a crisp, high-legibility digital banking interface that keeps balances, card controls, transfers, and ledger history easy to navigate across desktop and mobile viewports.',
      focusArea: 'Precision fintech UI architecture, data visualization, and interactive banking flows.',
      features: [
        'Dashboard overview with portfolio chart and multi-currency transaction ledger',
        'Dedicated views for spatial cards, transfers, yield vaults, analytics, and settings',
        'Interactive modals for sending money, currency exchange, card creation, and audit receipts',
      ],
      scopeOfWork: [
        'React 19 + TypeScript + Vite frontend with Tailwind CSS and Motion',
        'Recharts portfolio visualization and responsive desktop/mobile navigation',
        'Vercel live deployment connected to the veloce_app repository',
      ],
      technicalNotes:
        'Live deployment verified at https://veloce-app-nine.vercel.app (HTTP 200; title: "Veloce — Neo-Fintech Precision Banking"). Interactive UI runs on client-side sample data (src/data/mockData.ts) without a live banking backend. Awaiting an actual Veloce screenshot to replace the cover placeholder.',
    },
  },
  {
    id: 'premiernews',
    index: '06',
    name: 'PremierNews',
    shortDescription:
      'Digital news and newsletter platform exploring automated content aggregation, editorial layout, and AI-assisted curation.',
    category: 'AI & Automation',
    disciplineTag: 'Digital News & Newsletter',
    status: 'Live',
    technologies: ['React 19', 'Vite', 'Tailwind CSS', 'Express', 'Vercel Serverless', 'GNews API'],
    schematic: 'ai',
    coverImage: '/assets/projects/premiernews-cover.jpg',
    coverAlt: 'PremierNews digital newsroom editorial preview',
    placeholderSlot: 'public/assets/projects/premiernews-cover.jpg',
    galleryImages: [],
    liveUrl: 'https://premiernews.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/premiernews',
    caseStudy: {
      overview:
        'A live digital news and newsletter platform combining automated live news ingestion from multiple sources with readable multi-column editorial layouts and AI-assisted curation.',
      purpose:
        'Combine structured editorial presentation and newsletter distribution with automated story aggregation to keep readers informed efficiently.',
      focusArea: 'Bridging automated workflow curation with clean editorial reading.',
      features: [
        'Live multi-source article aggregation via GNews API and RSS/XML feeds',
        'Headline hierarchy, category streams, and dedicated weather view',
        'Newsletter structuring with responsive article reading across viewports',
      ],
      scopeOfWork: [
        'Full-stack React 19 + Vite frontend paired with Express API routes',
        'Vercel serverless deployment with automated feed ingestion endpoints',
        'Responsive editorial layout and topic filtering',
      ],
      technicalNotes:
        'Live deployment verified at https://premiernews.vercel.app (HTTP 200; live API health check active with GNews configured). Serverless persistence uses ephemeral runtime storage by default; verify production database and secret env vars when extending admin/email features.',
    },
  },
  {
    id: 'taskflow',
    index: '07',
    name: 'TaskFlow',
    shortDescription:
      'Task management application concept built around focused daily planning, priority lists, and clean interface feedback.',
    category: 'Platforms & Tools',
    disciplineTag: 'Task Management Concept',
    status: 'Concept',
    technologies: ['Frontend Development', 'Web App UI', 'AI-Assisted Build'],
    schematic: 'web',
    coverImage: null,
    coverAlt: 'TaskFlow task management interface placeholder',
    placeholderSlot: 'public/assets/projects/taskflow-cover.jpg',
    galleryImages: [],
    liveUrl: null,
    repoUrl: null,
    caseStudy: {
      overview:
        'A task management application concept exploring uncluttered task creation, status grouping, and distraction-free daily execution.',
      purpose:
        'Help individuals organize daily tasks and priorities inside a calm, structured workspace free from unnecessary visual noise.',
      focusArea: 'Minimalist interaction design and clean state organization.',
      features: [
        'Structured task list creation and priority grouping',
        'Interactive filtering and status transition layout',
        'Responsive desktop and mobile workspace design',
      ],
      scopeOfWork: [
        'Task list and priority view architecture',
        'Interactive filtering and status transitions',
        'Responsive workspace layout',
      ],
      technicalNotes:
        'Concept stage — awaiting actual TaskFlow workspace screenshots and any repository links.',
    },
  },
  {
    id: 'mytrip',
    index: '08',
    name: 'MyTrip',
    shortDescription:
      'Flight discovery and search platform structured for route comparison, departure filtering, and travel itinerary clarity.',
    category: 'Platforms & Tools',
    disciplineTag: 'Flight Discovery Platform',
    status: 'Live',
    technologies: ['React 19', 'Vite', 'Tailwind CSS', 'Express', 'Vercel Serverless', 'Recharts', 'Zod'],
    schematic: 'cad',
    coverImage: '/assets/projects/mytrip-cover.jpg',
    coverAlt: 'MyTrip flight discovery and travel destination preview',
    placeholderSlot: 'public/assets/projects/mytrip-cover.jpg',
    galleryImages: [],
    liveUrl: 'https://mytrip-roan.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/metric',
    caseStudy: {
      overview:
        'A live flight discovery and search platform designed to make exploring destinations, scanning route options, and reviewing travel itineraries clear across desktop and mobile screens.',
      purpose:
        'Simplify how travellers search flight routes, compare schedules, and scan departure details without dense, overwhelming tables.',
      focusArea: 'Dense itinerary legibility and clean search parameter controls.',
      features: [
        'Route search controls, destination highlights, and explore view',
        'Express API backend with Ignav flight discovery provider active',
        'Mobile-adaptable itinerary summary views and structured validation with Zod',
      ],
      scopeOfWork: [
        'Full-stack React 19 + Vite frontend paired with Express API routes',
        'Vercel serverless deployment with rate-limited API endpoints',
        'Responsive destination browsing and route comparison UI',
      ],
      technicalNotes:
        'Live deployment verified at https://mytrip-roan.vercel.app (HTTP 200; /api/health reports Ignav Flight Discovery live). The optional Amadeus test fare adapter is currently disabled because Amadeus API environment variables are not configured.',
    },
  },
  {
    id: 'catering-website',
    index: '09',
    name: 'Catering Website',
    shortDescription:
      'Catering and menu management platform for event packages, dish curation, and client booking inquiries.',
    category: 'Web & E-Commerce',
    disciplineTag: 'Catering & Menu Platform',
    status: 'Pending Confirmation',
    technologies: ['HTML', 'CSS', 'Menu Management UI', 'Responsive Web'],
    schematic: 'bim',
    coverImage: null,
    coverAlt: 'Catering Website menu management screenshot placeholder',
    placeholderSlot: 'public/assets/projects/catering-website-cover.jpg',
    galleryImages: [],
    liveUrl: null,
    repoUrl: null,
    caseStudy: {
      overview:
        'A structured catering and menu management platform tailored for catering teams to organize seasonal menus, present event packages, and receive booking requests.',
      purpose:
        'Give event catering providers a centralized platform to display tiered packages, manage dish offerings, and collect structured client inquiries.',
      focusArea: 'Structured menu administration and client inquiry clarity.',
      features: [
        'Categorized menu builder and event package presentation',
        'Booking inquiry layout with guest-count planning inputs',
        'Responsive presentation across desktop and mobile devices',
      ],
      scopeOfWork: [
        'Categorized menu builder and package presentation',
        'Event inquiry form and guest-count planning layout',
        'Responsive desktop and mobile views',
      ],
      technicalNotes:
        'Awaiting actual Catering Website screenshots, menu management captures, and confirmed status.',
    },
  },
  {
    id: 'vogue-house',
    index: '10',
    name: 'VOGUE HOUSE',
    shortDescription:
      'Premium contemporary fashion storefront for the Nigerian market with Naira pricing, category collections, sorting, cart drawer, and wishlist.',
    category: 'Web & E-Commerce',
    disciplineTag: 'Fashion E-Commerce',
    status: 'Live',
    technologies: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'LocalStorage', 'Responsive Web'],
    schematic: 'web',
    coverImage: '/assets/projects/vogue-house-cover.jpg',
    coverAlt: 'VOGUE HOUSE contemporary fashion boutique editorial preview',
    placeholderSlot: 'public/assets/projects/vogue-house-cover.jpg',
    galleryImages: [],
    liveUrl: 'https://vogue-house.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/vogue_house',
    caseStudy: {
      overview:
        'A contemporary fashion e-commerce storefront built for the Nigerian market ("FASHION • STYLE • YOU") with Naira (₦) pricing, zero frameworks, and no build step.',
      purpose:
        'Deliver a fast, responsive multi-page fashion catalogue with smooth editorial motion, curated category collections, and convenient cart and wishlist interactions.',
      focusArea: 'Editorial retail layout, zero-build frontend engineering, and Naira-first merchandising.',
      features: [
        'Curated homepage, shop catalogue, category collections (women, men, bags, footwear, watches), and sorting',
        'Interactive cart drawer and LocalStorage-backed wishlist saving',
        'Multi-page structure prepared with Supabase config and dedicated login, checkout, and tracking views',
      ],
      scopeOfWork: [
        'HTML5, CSS3 design tokens, and modular vanilla ES6+ JavaScript scripts',
        '45 curated editorial and product images bundled inside the repository',
        'Live Vercel deployment connected to the vogue_house repository',
      ],
      technicalNotes:
        'Live deployment verified at https://vogue-house.vercel.app (HTTP 200; title: "VOGUE HOUSE | Premium contemporary fashion in Nigeria"). Per the repository README, Phase 1 foundation/homepage is complete, Phase 2 shop catalogue & sorting is in progress, and full checkout/account/chatbot phases are planned.',
    },
  },
  {
    id: 'lumen-house',
    index: '11',
    name: 'Lumen House',
    shortDescription:
      'Responsive photography studio website featuring an animated lens hero, selected work gallery, and filterable photo catalog.',
    category: 'Web & E-Commerce',
    disciplineTag: 'Photography Studio Website',
    status: 'Live',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Web'],
    schematic: 'web',
    coverImage: '/assets/projects/lumen-house-cover.jpg',
    coverAlt: 'Lumen House Photography Studio featured portrait',
    placeholderSlot: 'public/assets/projects/lumen-house-cover.jpg',
    galleryImages: [],
    liveUrl: 'https://landingpage-eta-nine-67.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/landing_page',
    caseStudy: {
      overview:
        'A responsive photography studio website ("Lumen House — Portraits with a point of view") built with HTML, CSS, and vanilla JavaScript with zero build step required.',
      purpose:
        'Present portrait photography sessions, selected studio work, and categorized sample galleries in a clean, fast-loading multi-page site with click-to-preview images.',
      focusArea: 'Editorial photography presentation, lightbox preview interaction, and lightweight vanilla frontend craft.',
      features: [
        'Animated lens hero, studio introduction, photo session overview, and contact section (index.html)',
        'Selected photography gallery with click-to-preview images (work.html)',
        'Filterable photography sample catalog with category switching and image preview (catalog.html)',
      ],
      scopeOfWork: [
        'Multi-page semantic HTML5 layout across index, work, and catalog pages',
        'Custom responsive CSS3 styling and vanilla JavaScript interactions',
        'Live Vercel deployment connected to the landing_page repository',
      ],
      technicalNotes:
        'Live public deployment verified at https://landingpage-eta-nine-67.vercel.app (HTTP 200; title: "Lumen House — Portraits with a point of view"). Note that the repository homepage URL (landingpage-olsamson.vercel.app) currently redirects to Vercel SSO login (HTTP 302).',
    },
  },
];

export const ABOUT_PROFILE = {
  heading: 'Bridging digital interfaces and engineering precision.',
  paragraphs: [
    'Olusegun Samson, professionally identified as OLSTECH, is a developing multidisciplinary creative and technical practitioner exploring the intersection of digital technology, artificial intelligence, web development, and engineering design.',
    'His growing technical foundation spans responsive web development, AI-assisted building and workflow automation, graphic design, AutoCAD technical drafting, architectural modelling in Revit and BIM, industrial and mechanical drawing, and CNC digital fabrication.',
    'Rather than claiming finished mastery, he approaches every project with curiosity, practical experimentation, and structured problem-solving—combining creative design thinking with engineering discipline to turn ideas into clear visual and functional solutions.',
  ],
  practiceHighlights: [
    { label: 'Focus', value: 'Digital Systems × Engineering Design' },
    { label: 'Approach', value: 'Practical experimentation & continuous learning' },
    { label: 'Domains', value: 'Web, AI Automation, BIM/Revit, AutoCAD & CNC' },
  ],
};

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'tools-web',
    code: 'T-01',
    category: 'Web Development',
    accent: 'electric',
    description: 'Core markup, styling, and interface structuring tools used for responsive websites and web apps.',
    items: ['HTML', 'CSS', 'Responsive Grid Systems', 'Frontend UI Components', 'Web App Prototyping'],
  },
  {
    id: 'tools-ai',
    code: 'T-02',
    category: 'AI Tools & Platforms',
    accent: 'electric',
    description: 'Modern AI assistants and creative environments supporting rapid exploration and vibe coding.',
    items: ['AI-Assisted Coding Platforms', 'Prompt Design Workflows', 'Vibe Coding Environments', 'AI Content & Asset Tools'],
  },
  {
    id: 'tools-automation',
    code: 'T-03',
    category: 'Automation Tools',
    accent: 'electric',
    description: 'Visual workflow builders and trigger-based automation tools currently being explored.',
    items: ['n8n Automation', 'Webhook & API Triggers', 'WhatsApp Messaging Flows', 'Payment Event Routing'],
  },
  {
    id: 'tools-bim',
    code: 'T-04',
    category: 'Architectural & BIM Tools',
    accent: 'industrial',
    description: 'Building design, spatial modelling, and documentation software under active study.',
    items: ['Autodesk Revit', 'Building Information Modelling (BIM)', 'Architectural Plan Drafting', '3D Building Views'],
  },
  {
    id: 'tools-cad',
    code: 'T-05',
    category: 'CAD & Engineering Design Tools',
    accent: 'industrial',
    description: 'Technical drafting environments for industrial parts, mechanical layouts, and 2D/3D geometry.',
    items: ['AutoCAD', '2D Technical Drafting', 'Mechanical Drawing', '3D Engineering Concepts'],
  },
  {
    id: 'tools-graphic',
    code: 'T-06',
    category: 'Graphic Design',
    accent: 'industrial',
    description: 'Visual communication practices focused on typography, composition, and brand layout.',
    items: ['Visual Composition', 'Typography Systems', 'Digital Brand Graphics', 'Layout & Print Preparation'],
  },
  {
    id: 'tools-cnc',
    code: 'T-07',
    category: 'CNC & Digital Fabrication',
    accent: 'industrial',
    description: 'Precision vector preparation and fabrication concepts bridging screen designs to physical cuts.',
    items: ['CNC Design Concepts', 'Engraving Layout Prep', 'Precision Vector Geometry', 'Digital Fabrication Basics'],
  },
];

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'learn-ai-ops',
    code: '01',
    focus: 'AI-Assisted Systems & n8n Workflows',
    direction: 'Active Practice',
    summary:
      'Building practical automation flows that connect messaging channels, web hooks, and structured web applications without unnecessary complexity.',
  },
  {
    id: 'learn-bim-revit',
    code: '02',
    focus: 'Revit & BIM Coordination',
    direction: 'Developing Capability',
    summary:
      'Strengthening architectural modelling habits, sheet organization, and multi-view technical documentation using Building Information Modelling principles.',
  },
  {
    id: 'learn-cad-cnc',
    code: '03',
    focus: 'AutoCAD Drafting & CNC Fabrication',
    direction: 'Hands-On Study',
    summary:
      'Refining dimensional accuracy in 2D/3D mechanical drawings and translating clean vector geometry into practical CNC engraving and cutting concepts.',
  },
  {
    id: 'learn-frontend',
    code: '04',
    focus: 'Maintainable Frontend Craft',
    direction: 'Ongoing Refinement',
    summary:
      'Improving responsive CSS architecture, semantic HTML structure, accessible interaction design, and full-stack integration fundamentals.',
  },
];
