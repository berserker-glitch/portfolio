export type Project = {
  id: string
  name: string
  preview: string
  previewBackground: string
  category: string
  description: string
  overview: string
  features: string[]
  stack: string[]
  externalLink?: { label: string; href: string }
}

export const projects: Project[] = [
  {
    id: '9anon-ai',
    name: '9anon AI',
    preview: '/projects/9anon-ai.webp',
    previewBackground: '#a5b3aa',
    category: 'Legal research',
    description: 'Moroccan legal research with multilingual chat and source references.',
    overview: 'A legal-research product built around retrieving relevant documents and connecting answers to their sources. Accounts, saved conversations, and document tools support the research workflow.',
    features: [
      'Multilingual chat and saved conversation history',
      'Legal-document retrieval and citation checks',
      'Accounts and paid-access integration',
    ],
    stack: ['Next.js', 'Express', 'LanceDB'],
  },
  {
    id: 'mohibi-maths',
    name: 'Mohibi Maths',
    preview: '/projects/mohibi-maths.webp',
    previewBackground: '#a6b2c6',
    category: 'Learning platform',
    description: 'Live classes, course material, and student progress in one learning platform.',
    overview: 'A platform for teaching mathematics online, with course management, live classrooms, and tools for presenting mathematical content. Students and teaching staff have separate workflows and access permissions.',
    features: [
      'Live WebRTC classrooms using mediasoup',
      'Student progress and role-based course access',
      'LaTeX lessons and personalized PDF watermarks',
    ],
    stack: ['Next.js', 'WebRTC', 'MySQL'],
  },
  {
    id: 'el-patio-cultural',
    name: 'El Patio Cultural',
    preview: '/projects/el-patio-cultural.webp',
    previewBackground: '#c0ada0',
    category: 'Business website',
    description: 'A multilingual venue website with experience enquiries and tools for its team.',
    overview: 'A website for a cultural venue, with an experience-enquiry flow and an owner dashboard. Booking requests move through discussion, quotation, and confirmation, with a record of each change.',
    features: [
      'Content in English, French, and Spanish',
      'Workshop and event enquiry forms',
      'An admin workflow for quotations and confirmations',
    ],
    stack: ['Next.js', 'TypeScript', 'SQLite'],
  },
  {
    id: 'reservo',
    name: 'Reservo',
    preview: '/projects/reservo.webp',
    previewBackground: '#c1d6a2',
    category: 'Rental assistant',
    description: 'A WhatsApp assistant for rental enquiries, vehicle listings, and appointments.',
    overview: "A rental-business workspace that connects a WhatsApp assistant with the agency's vehicle catalogue and appointment tools. Replies can use actual catalogue information, with staff review for requests that need a person.",
    features: [
      'WhatsApp connection and agent management',
      'Vehicle listings and customer enquiries',
      'Appointment tools and AI-assisted replies',
    ],
    stack: ['React', 'Node.js', 'MySQL'],
  },
  {
    id: 'screny',
    name: 'Screny',
    preview: '/projects/screny.webp',
    previewBackground: '#879ab9',
    category: 'Windows app',
    description: 'Screenshots, annotations, and on-device text recognition, across multiple monitors.',
    overview: 'A Windows capture and annotation tool with a React-based editor and native desktop integration. Text recognition runs locally, and batch workflows support editing and exporting multiple captures.',
    features: [
      'Multi-monitor capture and editable annotations',
      'Local OCR with a Windows recognition fallback',
      'Batch capture and image export workflows',
    ],
    stack: ['Electron', 'React', 'TypeScript'],
    externalLink: {
      label: 'Windows release',
      href: 'https://github.com/berserker-glitch/screny-downloads/releases/tag/v0.1.0',
    },
  },
  {
    id: 'pegasus-ride',
    name: 'Pegasus Ride',
    preview: '/projects/pegasus-ride.webp',
    previewBackground: '#b5a294',
    category: 'Travel website',
    description: 'Private rides, airport pickups, and day trips across Morocco.',
    overview: 'A travel website where visitors can explore routes and request a ride from a local driver. The trip planner collects pickup, destination, timing, and passenger details.',
    features: [
      'Airport pickups, city transfers, and day trips',
      'Trip planner with pickup, destination, and return options',
      'Route quotes and ride requests',
    ],
    stack: [],
    externalLink: { label: 'Visit Pegasus Ride', href: 'https://pegasusride.yassermbarek.dev' },
  },
  {
    id: 'pushpast',
    name: 'PushPast',
    preview: '/projects/pushpast.webp',
    previewBackground: '#a6ad8d',
    category: 'Training platform',
    description: 'Workout planning, session logging, and progress tracking for coaches and clients.',
    overview: 'A training platform for building routines, logging workouts, and following progress over time. Coaches can share training plans, and users can export their training history.',
    features: [
      'Custom routines and weekly training plans',
      'Guided workout logging and progress tracking',
      'Plan sharing, PDF exports, and training backups',
    ],
    stack: [],
    externalLink: { label: 'Visit PushPast', href: 'https://pushpast.top' },
  },
  {
    id: 'dobe',
    name: 'Dobe Chat',
    preview: '/projects/dobe.webp',
    previewBackground: '#c2ad9b',
    category: 'AI support platform',
    description: 'An AI support assistant that answers customer questions using a business’s website and documentation.',
    overview: 'Dobe Chat lets teams connect knowledge sources, configure an assistant, and embed it on their site. Teams can review conversations and see where customers still need help.',
    features: [
      'Website and document sources for support answers',
      'Configurable assistant behavior and handoff rules',
      'Conversation review and answer analytics',
    ],
    stack: [],
    externalLink: { label: 'Visit Dobe Chat', href: 'https://dobe.chat/' },
  },
  {
    id: 'centre-al-khawarizmi',
    name: 'Centre Al-Khawarizmi',
    preview: '/projects/centre-al-khawarizmi.webp',
    previewBackground: '#a8c7e6',
    category: 'Education website',
    description: 'An Arabic-language website for tutoring, exam preparation, and academic guidance.',
    overview: 'The site helps Moroccan middle and secondary school students find support for their grade and contact the centre about lessons, exam preparation, or academic guidance.',
    features: [
      'Right-to-left Arabic interface',
      'Tutoring by grade level',
      'Exam preparation and academic guidance enquiries',
    ],
    stack: [],
    externalLink: { label: 'Visit Centre Al-Khawarizmi', href: 'https://ca.yassermbarek.dev/' },
  },
  {
    id: 'tap',
    name: 'Tap',
    preview: '/projects/tap.webp',
    previewBackground: '#c9a888',
    category: 'Restaurant ordering',
    description: 'Digital menus, QR and NFC table tags, and live orders for restaurant teams.',
    overview: 'Tap lets guests scan a table tag, browse the menu, and order from their phones. Staff manage the menu and track incoming orders from a dashboard.',
    features: [
      'Digital menus with item modifiers and availability',
      'Table-linked ordering through QR or NFC tags',
      'Live order dashboard for restaurant staff',
    ],
    stack: [],
    externalLink: { label: 'Visit Tap', href: 'https://tap.yassermbarek.dev/' },
  },
  {
    id: 'tangier-taxi',
    name: 'Tangier Taxi',
    preview: '/projects/tangier-taxi.webp',
    previewBackground: '#8ca7ba',
    category: 'Travel website',
    description: 'Private transfers, city rides, and tailored tours from Tangier.',
    overview: 'A transport website for travelers planning rides from Tangier. Visitors can explore transfer options, browse private tours, and request a ride.',
    features: [
      'Airport transfers and city rides',
      'Private tours to nearby destinations',
      'Ride bookings in English and French',
    ],
    stack: [],
    externalLink: { label: 'Visit Tangier Taxi', href: 'https://tangiertaxi.yassermbarek.dev/' },
  },
]
