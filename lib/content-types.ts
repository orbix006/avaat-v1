// Comprehensive TypeScript schema and initial defaults for AVAAT Website CMS

export interface HeroContent {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  primaryBtnText: string;
  primaryBtnHref: string;
  secondaryBtnText: string;
  secondaryBtnHref: string;
  bgImage: string;
  overlayOpacity: string;
  wordmark: string;
}

export interface AboutContent {
  eyebrow: string;
  heading: string;
  paragraph1: string;
  paragraph2: string;
  paragraph3: string;
  paragraph4: string;
  btnText: string;
  btnHref: string;
  featuredImage?: string;
}

export interface ServicesContent {
  eyebrow: string;
  heading: string;
  description: string;
  btnText: string;
  btnHref: string;
}

export interface PortfolioContent {
  eyebrow: string;
  heading: string;
  description: string;
  btnText: string;
  btnHref: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface ProcessContent {
  eyebrow: string;
  heading: string;
  description: string;
  steps: ProcessStep[];
}

export interface ContactContent {
  eyebrow: string;
  heading: string;
  description: string;
  formHeading: string;
  formBtnText: string;
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
  googleMapsUrl: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface NavContent {
  brandTitle: string;
  tagline: string;
  links: NavLinkItem[];
  ctaText: string;
  ctaHref: string;
}

export interface FooterContent {
  wordmark: string;
  brandTitle: string;
  description: string;
  copyright: string;
  instagramUrl: string;
  whatsappUrl: string;
  googleMapsUrl: string;
}

export interface SeoContent {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
}

export interface WebsiteContent {
  hero: HeroContent;
  about: AboutContent;
  services: ServicesContent;
  portfolio: PortfolioContent;
  process: ProcessContent;
  contact: ContactContent;
  nav: NavContent;
  footer: FooterContent;
  seo: SeoContent;
  lastUpdated?: string;
  updatedBy?: string;
}

export const DEFAULT_WEBSITE_CONTENT: WebsiteContent = {
  hero: {
    eyebrow: 'Architecture • Spatial Form • Interior Design',
    headingLine1: 'Luxury Spaces.',
    headingLine2: 'Timeless Experiences.',
    description: 'AVAAT Design creates refined architectural and interior environments that balance beauty, functionality, and individuality.',
    primaryBtnText: 'View Portfolio',
    primaryBtnHref: '/#portfolio',
    secondaryBtnText: 'Book Consultation',
    secondaryBtnHref: '/#contact',
    bgImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1920&q=80',
    overlayOpacity: '0.65',
    wordmark: 'AVAAT',
  },
  about: {
    eyebrow: 'Who We Are',
    heading: 'Designing Spaces That Tell Stories',
    paragraph1: 'At AVAAT Design, we believe exceptional spaces are created through thoughtful design, purposeful planning, and a deep understanding of how people live and interact with their surroundings.',
    paragraph2: 'Every project begins with listening. By understanding our clients’ aspirations, lifestyles, and functional needs, we create environments that are both visually compelling and practically efficient.',
    paragraph3: 'Our approach combines architectural expertise, interior sophistication, and meticulous execution to ensure every project reflects individuality while maintaining timeless appeal.',
    paragraph4: 'From concept development to final styling, AVAAT remains committed to delivering excellence at every stage of the design journey.',
    btnText: 'Book Consultation',
    btnHref: '/#contact',
    featuredImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  },
  services: {
    eyebrow: 'Scope & Practice',
    heading: 'Architectural Disciplines',
    description: 'From masterplanning and spatial flow engineering to custom furniture procurement and art curation, our atelier delivers end-to-end realization.',
    btnText: 'Explore All Disciplines',
    btnHref: '/services',
  },
  portfolio: {
    eyebrow: 'Architectural Portfolio',
    heading: 'Selected Projects',
    description: 'A curated monograph of residential architecture, bespoke restorations, and spatial interventions.',
    btnText: 'Explore Complete Monograph',
    btnHref: '/#portfolio',
  },
  process: {
    eyebrow: 'Methodology',
    heading: 'Our Design Journey',
    description: 'A structured, collaborative approach translating ambitious spatial visions into reality.',
    steps: [
      {
        number: '01',
        title: 'Discovery',
        description: 'We explore your lifestyle, spatial needs, and design aspirations to establish a bespoke project brief.',
      },
      {
        number: '02',
        title: 'Concept Design',
        description: 'We curate inspiration boards, material direction, and schematic layouts to capture the vision.',
      },
      {
        number: '03',
        title: 'Design Development',
        description: 'We refine the direction with detailed 3D renderings, bespoke details, and technical layouts.',
      },
      {
        number: '04',
        title: 'Execution',
        description: 'We manage precision procurement, coordinate artisans, and oversee site work to ensure flawless build quality.',
      },
      {
        number: '05',
        title: 'Final Delivery',
        description: 'Curating final art, bespoke accessories, and custom details before presenting your completed space.',
      },
    ],
  },
  contact: {
    eyebrow: 'Initiate Dialogue',
    heading: 'Begin Your Project',
    description: 'Schedule an architectural consultation or inquire regarding ongoing spatial commissions.',
    formHeading: 'Book Consultation',
    formBtnText: 'Submit Project Brief',
    phone: '+91 79762 67147',
    email: 'contact@avaat.design',
    address: 'AVAAT Studio, Jodhpur, Rajasthan, India',
    whatsapp: '+91 79762 67147',
    googleMapsUrl: 'https://www.google.com/maps/place/AVAAT+-+Designs/@26.2434387,72.9837706,17z',
  },
  nav: {
    brandTitle: 'AVAAT Design',
    tagline: 'Architecture & Interior Studio',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Portfolio', href: '/#portfolio' },
      { label: 'Process', href: '/#process' },
      { label: 'Contact', href: '/#contact' },
    ],
    ctaText: 'Book Consultation',
    ctaHref: '/#contact',
  },
  footer: {
    wordmark: 'AVAAT',
    brandTitle: 'Avaat Design',
    description: 'Avaat Design is an interior design and architecture studio creating thoughtful spaces that blend functionality, aesthetics, and timeless design.',
    copyright: '© 2026 AVAAT Design Studio. All architectural rights reserved.',
    instagramUrl: 'https://www.instagram.com/avaatdesigns/',
    whatsappUrl: 'https://wa.me/917976267147',
    googleMapsUrl: 'https://www.google.com/maps/place/AVAAT+-+Designs/@26.2434387,72.9837706,17z',
  },
  seo: {
    metaTitle: 'AVAAT Design | Premium Architectural & Interior Design Agency',
    metaDescription: 'AVAAT Design creates refined architectural and interior environments that balance beauty, functionality, and individuality.',
    ogTitle: 'AVAAT Design — Architecture & Interior Studio',
    ogDescription: 'Creating refined architectural and interior environments that balance beauty, functionality, and individuality.',
    ogImage: '/og-image.jpg',
  },
};
