export type Project = {
  id: string
  name: string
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
    category: 'Legal research · Web app',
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
    category: 'Education · Learning platform',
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
    category: 'Hospitality · Business website',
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
    category: 'Rental operations · AI assistant',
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
    category: 'Productivity · Windows app',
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
]
