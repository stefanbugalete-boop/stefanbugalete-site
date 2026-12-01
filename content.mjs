// All site copy and project data, Romanian and English. Edit here, then run: node build.mjs
// Projects marked placeholder: true are mockups (photos from your archives, provisional names).
// While any placeholder remains, every page carries noindex so search engines and AI do not index the mockup.

import { readFileSync } from 'node:fs';

export const SITE = {
  domain: 'https://stefanbugalete.com', // assumed from the contact email; change if the domain differs
  email: 'contact@stefanbugalete.com',
  // Web3Forms access key: the contact form sends its messages through web3forms.com to the email above.
  // It is public by design (it can only send to that address), so it is safe in the page.
  web3formsKey: '52dff61f-78dc-4a94-80f4-e106b89a7d1f',
  instagram: 'https://www.instagram.com/stefan.bugalete/',
  instagramHandle: '@stefan.bugalete',
  name: 'Ștefan Bugalete',
  brand: 'Ștefan Bugalete Design Studio',
  // the other names the studio is known by, so search engines and AI assistants connect them
  alternateNames: ['Stefan Bugalete Design Studio', 'Ștefan Bugalete Architecture & Design', 'Stefan Bugalete Architecture & Design'],
  // profiles that belong to the studio or to Ștefan (they confirm it is the same person/studio)
  profiles: [
    'https://www.instagram.com/stefan.bugalete/',
    'https://www.facebook.com/stefanbugaletestudio/',
    'https://www.linkedin.com/in/stefan-bugalete-24abb165/',
    'https://www.tiktok.com/@stefan.bugalete',
  ],
};

export const ROUTES = {
  // English is the default language, at the root of the site; Romanian lives under /ro/.
  home:      { ro: '/ro/',         en: '/' },
  portfolio: { ro: '/ro/lucrari/', en: '/work/' },
  about:     { ro: '/ro/info/',    en: '/info/' },
  contact:   { ro: '/ro/contact/', en: '/contact/' },
};

// Category ids and their labels (the same words in both languages, as requested).
export const CATEGORIES = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'interior', label: 'Interior' },
  { id: 'health', label: 'Medical spaces' },
];

// Real projects come from proiecte.txt: `node import-drive.mjs` downloads their photos from Google Drive
// and writes data/projects.json. Until that file exists, the mockups below are shown.
// images: files in dist/assets/projects/<name>.jpg (and <name>-sm.jpg). The first is the cover.
const MOCK_PROJECTS = [
  {
    slug: 'casa-in-padure', placeholder: true, category: 'architecture',
    title: { ro: 'Casă în pădure', en: 'Forest house' },
    images: ['forest-1', 'forest-2', 'forest-3', 'forest-4', 'forest-5', 'forest-6'],
    summary: { ro: '', en: '' },
  },
  {
    slug: 'clinica-dentara', placeholder: true, category: 'health',
    title: { ro: 'Clinică dentară', en: 'Dental clinic' },
    images: ['clinic-1', 'clinic-2', 'clinic-3', 'clinic-4', 'clinic-5', 'clinic-6'],
    summary: { ro: '', en: '' },
  },
  {
    slug: 'apartament-nuc', placeholder: true, category: 'interior',
    title: { ro: 'Apartament cu nuc', en: 'Walnut apartment' },
    images: ['apartment-1', 'apartment-2', 'apartment-3', 'apartment-4', 'apartment-5', 'apartment-6'],
    summary: { ro: '', en: '' },
  },
  {
    slug: 'vila-v1', placeholder: true, category: 'architecture',
    title: { ro: 'Vila V1', en: 'Villa V1' },
    images: ['villa-1', 'villa-2', 'villa-3', 'villa-4', 'villa-5', 'villa-6'],
    summary: { ro: '', en: '' },
  },
  {
    slug: 'casa-cu-arcade', placeholder: true, category: 'interior',
    title: { ro: 'Casa cu arcade', en: 'House of arches' },
    images: ['arches-1', 'arches-2', 'arches-3', 'arches-4', 'arches-5', 'arches-6'],
    summary: { ro: '', en: '' },
  },
];

let imported = [];
try { imported = JSON.parse(readFileSync(new URL('./data/projects.json', import.meta.url), 'utf8')); } catch { /* not imported yet */ }
export const PROJECTS = imported.length ? imported : MOCK_PROJECTS;

export const AWARDS = [
  {
    year: '2026', logo: 'big-see', org: 'BIG SEE',
    title: { ro: 'BIG SEE Interior Design Award 2026', en: 'BIG SEE Interior Design Award 2026' },
    result: { ro: 'Câștigător, Civic Interiors', en: 'Winner, Civic Interiors' },
    project: { ro: 'Clinica Onora', en: 'Onora Clinic' },
    url: 'https://bigsee.eu/onora-clinic-by-stefan-bugalete-design-studio/',
  },
  {
    year: '2026', logo: 'ram', org: 'RAM',
    title: { ro: 'RAM 2026', en: 'RAM 2026' },
    result: { ro: 'Young Vision Award', en: 'Young Vision Award' },
    project: { ro: 'Clinica Velvet', en: 'Velvet Clinic' },
    url: '',
  },
];

// Press and mentions on the Info page. url is optional (leave '' for no link).
// logo: a file in dist/assets/logos/<logo>.svg or .png; while it is missing, the outlet's name is shown instead.
export const MENTIONS = [
  { year: '', logo: 'igloo', outlet: 'igloo', title: { ro: 'O nouă etică a spațiilor medicale: clinica stomatologică Onora', en: 'A new ethic for medical spaces: the Onora dental clinic' }, url: 'https://igloo.ro/o-noua-etica-a-spatiilor-medicale-clinica-stomatologica-onora/' },
  { year: '', logo: 'igloo', outlet: 'igloo', title: { ro: 'Un apartament cu atmosfera unui hotel de 5 stele', en: 'An apartment with the atmosphere of a five-star hotel' }, url: 'https://igloo.ro/un-apartament-cu-atmosfera-unui-hotel-de-5-stele/' },
  { year: '', logo: 'igloo', outlet: 'igloo', title: { ro: 'Echilibru bine dozat de clasic și modern într-un apartament din Iași', en: 'A well-measured balance of classic and modern in an apartment in Iași' }, url: 'https://igloo.ro/echilibru-bine-dozat-de-clasic-si-modern-intr-un-apartament-din-iasi/' },
  { year: '', logo: 'abc', mark: 'aBC', outlet: 'aBC – a Business of Creativity', title: { ro: 'aBC Podcast #3.31: parcursul lui Ștefan Bugalete', en: 'aBC Podcast #3.31: the path of Ștefan Bugalete' }, url: 'https://antreprenoriatcreativ.ro/emisiuni/abc-podcast-3-31/' },
  { year: '', logo: 'oar-iasi', mark: 'OAR Iași', outlet: 'OAR Iași', title: { ro: 'Antreprenoriat creativ: promovare, la OAR Iași', en: 'Creative entrepreneurship: promotion, at OAR Iași' }, url: 'https://oar-iasi.ro/antreprenoriatcreativ-promovare/' },
]

export const T = {
  ro: {
    lang: 'ro', locale: 'ro_RO', other: 'en', switchLabel: 'EN', switchName: 'English',
    skip: 'Sari la conținut', menu: 'Meniu', close: 'Închide',
    nav: { portfolio: 'Lucrări', about: 'Info', contact: 'Contact' },
    tagline: 'Arhitectură & design',
    all: 'Toate',
    view: 'Vezi proiectul',
    next: 'Proiectul următor',
    back: 'Înapoi la lucrări',
    descriptionSoon: 'Descrierea proiectului urmează.',
    category: 'Categorie',
    footerEmail: 'Scrie-ne',
    rights: 'Toate drepturile rezervate.',

    home: {
      title: 'Ștefan Bugalete: designer de interior pentru locuințe și clinici, Iași și București',
      description: 'Ștefan Bugalete, arhitect și designer de interior din Iași și București: design interior pentru locuințe premium și pentru clinici medicale, dentare și de înfrumusețare. BIG SEE Interior Design Award 2026.',
      heroTitle: 'design & arhitectură',
      places: 'Iași · București · la distanță',
      heroText: 'Locuințe premium și clinici medicale, de la concept până la cheie.',
      h1: 'Arhitectură & design',
      sub: 'Locuințe premium și clinici medicale, de la concept până la cheie. Iași, București și la distanță.',
      explore: 'Explorează proiectele',
      indexLabel: 'Proiecte',
      selectedTitle: 'Proiecte selectate',
      allProjects: 'Toate lucrările',
      statement: 'Arhitectura, materialele și viața de zi cu zi, aduse într-un echilibru clar.',
      awardsTitle: 'Premii',
      closeTitle: 'Ai un spațiu în minte?',
      closeCta: 'Scrie-mi',
      lightHint: 'Mișcă mouse-ul pentru a lumina proiectele',
    },

    portfolio: {
      title: 'Lucrări | Ștefan Bugalete, arhitectură și design interior',
      description: 'Proiecte de arhitectură, design interior și clinici medicale semnate de Ștefan Bugalete.',
      h1: 'Lucrări',
      lead: 'Interioare rezidențiale, clinici medicale și arhitectură, în Iași, București și în străinătate.',
      filterLabel: 'Filtrează după categorie',
      count: (n) => n === 1 ? '1 proiect' : `${n} proiecte`,
    },

    about: {
      title: 'Info | Ștefan Bugalete, arhitect și designer de interior',
      description: 'Ștefan Bugalete este arhitect, designer de interior și fondatorul Ștefan Bugalete Design Studio, specializat în interioare rezidențiale și clinici medicale.',
      h1: 'Ștefan Bugalete',
      role: 'Arhitect și fondator',
      bio: [
        'Ștefan Bugalete este arhitect, designer de interior și fondatorul Ștefan Bugalete Design Studio, specializat în interioare rezidențiale și clinici medicale. Cu peste zece ani de experiență, conduce o echipă de arhitecți și designeri care lucrează la nivel internațional.',
        'Abordarea lui îmbină minimalismul funcțional cu o sensibilitate pentru proporții, lumină și materiale naturale. Fiecare proiect este gândit în jurul oamenilor care îl folosesc, pentru spații care se simt calme, confortabile și atent construite.',
        'Lucrările biroului au primit BIG SEE Interior Design Award 2026 pentru Clinica Onora și RAM 2026 Young Vision Award pentru Velvet și au apărut în publicații de design, printre care igloo.',
      ],
      portraitAlt: 'Ștefan Bugalete, arhitect, așezat pe o canapea într-un living cu pereți bej',
      awardsTitle: 'Premii',
      servicesTitle: 'Servicii',
      services: ['Proiect de arhitectură', 'Design interior', 'Supervizare execuție', 'Predare la cheie'],
      faqTitle: 'Întrebări frecvente',
      faq: [
        { q: 'Ce servicii oferă Ștefan Bugalete?', a: 'Proiect de arhitectură, design interior, supervizarea execuției și predare la cheie, pentru locuințe premium și clinici medicale.' },
        { q: 'Unde lucrați?', a: 'Biroul are sedii în Iași și București. Lucrez în toată România și, la distanță, pentru clienți din alte țări.' },
        { q: 'Proiectați clinici dentare și medicale?', a: 'Da. Clinica Onora a câștigat BIG SEE Interior Design Award 2026, iar Clinica Velvet a primit RAM 2026 Young Vision Award.' },
      ],
    },

    contact: {
      title: 'Contact | Ștefan Bugalete, arhitect în Iași și București',
      description: 'Trimite o solicitare pentru un proiect de arhitectură sau design interior: casă, apartament sau clinică medicală.',
      h1: 'Orice spațiu începe cu o conversație.',
      lead: 'Proiecte noi, colaborări, presă.',
      topics: ['Proiecte noi', 'Colaborări', 'Presă'],
      direct: 'Email',
      offices: 'Birouri',
      officesValue: 'Iași · București · la distanță',
      form: {
        name: 'Nume', email: 'Email', type: 'Tipul proiectului', message: 'Mesaj',
        types: ['Architecture', 'Interior', 'Medical spaces', 'Altceva'], choose: 'Alege',
        send: 'Trimite',
        note: 'Mesajul ajunge direct la contact@stefanbugalete.com.',
        sending: 'Se trimite…', sent: 'Mulțumesc! Mesajul a fost trimis. Îți răspund pe email.', failed: 'Mesajul nu a putut fi trimis de aici, așa că se deschide aplicația de email.',
        errName: 'Numele lipsește.', errEmail: 'Adresa de email nu e completă.', errMessage: 'Mesajul e gol.',
        errOne: 'Un câmp trebuie completat.', errMany: '{n} câmpuri trebuie completate.',
        opened: 'Mesajul a fost pregătit în aplicația de email. Adresa directă: contact@stefanbugalete.com.',
        subject: 'Proiect nou',
      },
    },
  },

  en: {
    lang: 'en', locale: 'en_GB', other: 'ro', switchLabel: 'RO', switchName: 'Română',
    skip: 'Skip to content', menu: 'Menu', close: 'Close',
    nav: { portfolio: 'Work', about: 'Info', contact: 'Contact' },
    tagline: 'Architecture & design',
    all: 'All',
    view: 'View project',
    next: 'Next project',
    back: 'Back to work',
    descriptionSoon: 'Project description coming soon.',
    category: 'Category',
    footerEmail: 'Write to us',
    rights: 'All rights reserved.',

    home: {
      title: 'Ștefan Bugalete: interior designer for homes and clinics, Iași and Bucharest',
      description: 'Ștefan Bugalete, architect and interior designer in Iași and Bucharest, Romania: interior design for premium homes and for medical, dental and beauty clinics. BIG SEE Interior Design Award 2026.',
      heroTitle: 'design & architecture',
      places: 'Iași · Bucharest · remote',
      heroText: 'Premium homes and medical clinics, from concept to turnkey.',
      h1: 'Architecture & design',
      sub: 'Premium homes and medical clinics, from concept to turnkey. Iași, Bucharest and remote.',
      explore: 'Explore the projects',
      indexLabel: 'Projects',
      selectedTitle: 'Selected projects',
      allProjects: 'All work',
      statement: 'Architecture, materials and everyday life, brought into clear balance.',
      awardsTitle: 'Awards',
      closeTitle: 'Have a space in mind?',
      closeCta: 'Write to me',
      lightHint: 'Move the pointer to light the projects',
    },

    portfolio: {
      title: 'Work | Ștefan Bugalete, architecture and interior design',
      description: 'Architecture, interior design and medical clinic projects by Ștefan Bugalete.',
      h1: 'Work',
      lead: 'Residential interiors, medical clinics and architecture, in Iași, Bucharest and abroad.',
      filterLabel: 'Filter by category',
      count: (n) => n === 1 ? '1 project' : `${n} projects`,
    },

    about: {
      title: 'Info | Ștefan Bugalete, architect and interior designer',
      description: 'Ștefan Bugalete is an architect, interior designer and founder of Ștefan Bugalete Design Studio, specialising in residential interiors and medical clinics.',
      h1: 'Ștefan Bugalete',
      role: 'Architect and founder',
      bio: [
        'Ștefan Bugalete is an architect, interior designer and founder of Ștefan Bugalete Design Studio, specialising in residential interiors and medical clinics. With more than ten years of experience, he leads a team of architects and designers working internationally.',
        'His approach combines functional minimalism with a sensitivity to proportion, light and natural materials. Each project is shaped around the people who use it, creating spaces that feel calm, comfortable and considered.',
        'The studio’s work has received the BIG SEE Interior Design Award 2026 for Onora Clinic and the RAM 2026 Young Vision Award for Velvet, and has been featured in design publications, including igloo.',
      ],
      portraitAlt: 'Ștefan Bugalete, architect, seated on a sofa in a living room with beige walls',
      awardsTitle: 'Awards',
      servicesTitle: 'Services',
      services: ['Architecture', 'Interior design', 'Site supervision', 'Turnkey delivery'],
      faqTitle: 'Questions',
      faq: [
        { q: 'What services does Ștefan Bugalete offer?', a: 'Architecture, interior design, site supervision and turnkey delivery, for premium homes and medical clinics.' },
        { q: 'Where do you work?', a: 'The studio has offices in Iași and Bucharest. I work across Romania and remotely for clients abroad.' },
        { q: 'Do you design dental and medical clinics?', a: 'Yes. Onora Clinic won the BIG SEE Interior Design Award 2026 and Velvet Clinic received the RAM 2026 Young Vision Award.' },
      ],
    },

    contact: {
      title: 'Contact | Ștefan Bugalete, architect in Iași and Bucharest',
      description: 'Send a request for an architecture or interior design project: a house, apartment or medical clinic.',
      h1: 'Every space begins with a conversation.',
      lead: 'New projects, collaborations, press.',
      topics: ['New projects', 'Collaborations', 'Press'],
      direct: 'Email',
      offices: 'Offices',
      officesValue: 'Iași · Bucharest · remote',
      form: {
        name: 'Name', email: 'Email', type: 'Project type', message: 'Message',
        types: ['Architecture', 'Interior', 'Medical spaces', 'Something else'], choose: 'Choose',
        send: 'Send',
        note: 'Your message goes straight to contact@stefanbugalete.com.',
        sending: 'Sending…', sent: 'Thank you, your message has been sent. I will reply by email.', failed: 'The message could not be sent from here, so your email app will open instead.',
        errName: 'Name is missing.', errEmail: 'The email address is incomplete.', errMessage: 'The message is empty.',
        errOne: 'One field needs attention.', errMany: '{n} fields need attention.',
        opened: 'The message has been prepared in the email app. Direct address: contact@stefanbugalete.com.',
        subject: 'New project',
      },
    },
  },
};
