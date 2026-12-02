/**
 * Projects found on Arbab's Netlify team (researched from the live sites and repositories).
 * Conservative on purpose: no live links where the live copy has issues, code written by
 * others is left out, and employer/client internal systems start unpublished (need permission).
 */
import type { Project } from '../types/content.ts'

type Extra = Partial<Project> & Pick<Project, 'title' | 'slug'> & { de: Record<string, unknown> }

export const moreProjects: Extra[] = [
  {
    title: 'Vehicle Importer Back-Office System',
    slug: 'vehicle-importer-back-office-system',
    category: 'Web App',
    is_featured: true,
    short_description:
      'React + TypeScript back office for a vehicle importer: purchasing and import clearing, cash/installment/bank-finance sales, role permissions, PDF invoices and Excel export.',
    description: [
      'I built most of the React front end of an internal back-office system for a vehicle import and sales business. It covers purchasing and import clearing (suppliers, shipments, vehicles, clearing agents, clearing costs and exchange rates) and sales (cash, installment and bank-finance sales, quotations and installation items).',
      'The app talks to a separate REST API using JWT sign-in with token refresh. It sends the active company with each request, and users can switch company from the sidebar. Every module is gated by role permissions (view, create, update, delete). Cash-sale invoices are generated as PDFs in the browser, and list pages export to Excel. Another developer wrote the first versions of the supplier, shipment and currency-rate screens. The client’s backend is no longer online, so there is no live demo.',
    ].join('\n\n'),
    key_features: [
      'Role-based access control: roles carry view/create/update/delete rights per module and sub-module, and routes and list-page actions are gated by them',
      'JWT sign-in, with a token refresh scheduled from the token’s expiry and automatic logout on 401/403 responses',
      'Purchasing and import-clearing modules: suppliers, shipments, vehicles (chassis/engine number, fuel type, engine CC, mileage), clearing agents, clearing costs and currency exchange rates',
      'Sales modules for cash, installment and bank-finance sales, quotations and installation items, each backed by its own API service',
      'In-browser PDF invoices for cash sales and Excel export on list pages',
      'Multi-company scoping with a sidebar company switcher, plus list pages with server-side filtering, pagination, a page-size selector and search-term highlighting',
    ],
    technologies: ['React 19', 'TypeScript', 'Vite', 'Redux Toolkit (RTK Query)', 'React Router 7', 'Tailwind CSS', 'shadcn/ui', 'Formik', 'Yup', '@react-pdf/renderer', 'SheetJS (xlsx)', 'Docker', 'Nginx'],
    de: {
      title: 'Back-Office-System für einen Fahrzeugimporteur',
      category: 'Web-App',
      short_description:
        'Back-Office mit React und TypeScript für einen Fahrzeugimporteur: Einkauf und Importverzollung, Bar-, Raten- und Bankfinanzierungsverkäufe, Rollenrechte, PDF-Rechnungen und Excel-Export.',
      description: [
        'Ich habe den Großteil des React-Frontends eines internen Back-Office-Systems für ein Unternehmen im Fahrzeugimport und -verkauf entwickelt. Es umfasst Einkauf und Importverzollung (Lieferanten, Lieferungen, Fahrzeuge, Zollagenten, Verzollungskosten und Wechselkurse) sowie den Verkauf (Bar-, Raten- und Bankfinanzierungsverkäufe, Angebote und Einbauposten).',
        'Die App kommuniziert mit einer separaten REST-API über JWT-Anmeldung mit Token-Erneuerung. Sie sendet bei jeder Anfrage das aktive Unternehmen mit, und Nutzer können das Unternehmen in der Seitenleiste wechseln. Jedes Modul ist durch Rollenrechte (ansehen, anlegen, ändern, löschen) geschützt. Rechnungen für Barverkäufe werden im Browser als PDF erzeugt, und Listen lassen sich nach Excel exportieren. Die ersten Versionen der Lieferanten-, Lieferungs- und Wechselkursmasken stammen von einem anderen Entwickler. Das Backend des Kunden ist nicht mehr online, daher gibt es keine Live-Demo.',
      ].join('\n\n'),
      key_features: [
        'Rollenbasierte Zugriffskontrolle: Rollen tragen Rechte zum Ansehen, Anlegen, Ändern und Löschen je Modul und Untermodul; Routen und Aktionen in Listen richten sich danach',
        'JWT-Anmeldung mit einer Token-Erneuerung, die anhand des Ablaufdatums geplant wird, und automatischer Abmeldung bei 401/403',
        'Module für Einkauf und Importverzollung: Lieferanten, Lieferungen, Fahrzeuge (Fahrgestell-/Motornummer, Kraftstoff, Hubraum, Kilometerstand), Zollagenten, Verzollungskosten und Wechselkurse',
        'Verkaufsmodule für Bar-, Raten- und Bankfinanzierungsverkäufe, Angebote und Einbauposten, jeweils mit eigenem API-Service',
        'PDF-Rechnungen für Barverkäufe direkt im Browser und Excel-Export auf Listenseiten',
        'Mandantenfähigkeit mit Unternehmenswechsel in der Seitenleiste sowie Listen mit serverseitigem Filtern, Paginierung, Auswahl der Seitengröße und Hervorhebung von Suchbegriffen',
      ],
    },
  },
  {
    title: 'Numan Hussain: Graphic Designer Portfolio',
    slug: 'numan-hussain-portfolio',
    category: 'Client Website',
    short_description:
      'One-page portfolio I built for graphic designer Numan Hussain with React and TypeScript: scroll-triggered animations, a Behance work carousel, CV download and an EmailJS contact form.',
    description:
      'I built this one-page portfolio for Numan Hussain, a graphic designer, with React, TypeScript, Vite, Tailwind CSS and shadcn/ui. It covers his services, software skills, work history, Behance projects, testimonials and contact details. The header underlines the section in view and hides while you scroll down. The stat counters and skill bars animate when they scroll into view, and his Behance projects sit in an Embla carousel. Visitors can download his CV or send him a message through an EmailJS form validated with Formik and Yup.',
    key_features: [
      'Scroll-spy navigation that underlines the section in view, with a header that hides on scroll-down and comes back on scroll-up',
      'Behance work carousel (shadcn/ui Carousel on Embla) with hover zoom; each slide opens that project on Behance in a new tab',
      'Stat counters and skill bars that animate once their section scrolls into view',
      'Contact form that sends through EmailJS, with Formik + Yup validation and toast messages',
      'Responsive layout with a full-height mobile menu behind an animated hamburger icon',
      'Repeated content (services, skill levels, Behance projects, work history, testimonials, social links) comes from one typed constants module',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Embla Carousel', 'Formik', 'Yup', 'EmailJS', 'Netlify'],
    live_url: 'https://noman-g.netlify.app',
    thumbnail_url: 'https://xlqjwnvlurshymxmkpik.supabase.co/storage/v1/object/public/media/projects/numan-hussain-portfolio/thumbnail.jpg',
    de: {
      title: 'Numan Hussain: Portfolio eines Grafikdesigners',
      category: 'Kundenwebsite',
      short_description:
        'Einseitiges Portfolio für den Grafikdesigner Numan Hussain, gebaut mit React und TypeScript: Animationen beim Scrollen, ein Behance-Karussell, CV-Download und ein Kontaktformular mit EmailJS.',
      description:
        'Ich habe dieses einseitige Portfolio für den Grafikdesigner Numan Hussain mit React, TypeScript, Vite, Tailwind CSS und shadcn/ui gebaut. Es zeigt seine Leistungen, Software-Kenntnisse, seinen Werdegang, Behance-Projekte, Referenzen und Kontaktdaten. Der Header unterstreicht den sichtbaren Abschnitt und blendet sich beim Herunterscrollen aus. Zähler und Skill-Balken animieren, sobald sie ins Bild scrollen, und seine Behance-Projekte laufen in einem Embla-Karussell. Besucher können seinen Lebenslauf herunterladen oder ihm über ein mit Formik und Yup validiertes EmailJS-Formular schreiben.',
      key_features: [
        'Scroll-Spy-Navigation, die den sichtbaren Abschnitt unterstreicht, mit einem Header, der beim Herunterscrollen verschwindet und beim Hochscrollen zurückkommt',
        'Behance-Karussell (shadcn/ui Carousel auf Embla) mit Zoom beim Überfahren; jede Folie öffnet das Projekt auf Behance in einem neuen Tab',
        'Zähler und Skill-Balken, die animieren, sobald ihr Abschnitt ins Bild scrollt',
        'Kontaktformular über EmailJS mit Formik- und Yup-Validierung und Toast-Meldungen',
        'Responsives Layout mit einem bildschirmhohen Mobilmenü hinter einem animierten Hamburger-Icon',
        'Wiederkehrende Inhalte (Leistungen, Skill-Level, Behance-Projekte, Werdegang, Referenzen, Social Links) kommen aus einem typisierten Konstanten-Modul',
      ],
    },
  },
  {
    title: 'Concord Medical Website',
    slug: 'concord-medical-website',
    category: 'Client Website',
    short_description:
      'Marketing website for a medical-technology company, with a scroll-driven canvas product animation, six content pages and an EmailJS contact form.',
    description: [
      'I built a marketing website for Concord Medical Technology Corporation, a university spin-off working on non-invasive diagnostic devices, immunotherapy and vaccine development. The home and products pages open with a scroll-driven product animation: a canvas redraws a supplied PNG image sequence frame by frame as the visitor scrolls, with a percentage counter while the frames preload.',
      'The site has Home, Products & Services, About Us, Research, News and Contact pages on lazy-loaded React Router routes, styled responsively with Tailwind CSS. The contact form is validated with Formik and Yup and sends messages through EmailJS.',
    ].join('\n\n'),
    key_features: [
      'Scroll-scrubbed product animation: a canvas redraws a supplied 90-frame PNG sequence (85 frames on Products) in step with the scroll position, with a preload percentage counter',
      'Six content pages (Home, Products & Services, About Us, Research, News list and article, Contact) on lazy-loaded routes with Suspense, per-page titles and a custom 404',
      'Contact form with Formik + Yup validation that sends enquiries through EmailJS and shows toast feedback',
      'Responsive layout with a mobile hamburger menu and a header that turns translucent and blurred on scroll',
    ],
    technologies: ['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'React Router 6', 'Formik', 'Yup', 'EmailJS', 'HTML Canvas API'],
    thumbnail_url: 'https://xlqjwnvlurshymxmkpik.supabase.co/storage/v1/object/public/media/projects/concord-medical-website/thumbnail.jpg',
    de: {
      title: 'Website für Concord Medical',
      category: 'Kundenwebsite',
      short_description:
        'Marketing-Website für ein Medizintechnik-Unternehmen mit einer scrollgesteuerten Canvas-Produktanimation, sechs Inhaltsseiten und einem Kontaktformular mit EmailJS.',
      description: [
        'Ich habe eine Marketing-Website für die Concord Medical Technology Corporation gebaut, eine Hochschul-Ausgründung, die an nicht-invasiven Diagnosegeräten, Immuntherapie und Impfstoffentwicklung arbeitet. Start- und Produktseite beginnen mit einer scrollgesteuerten Produktanimation: Ein Canvas zeichnet eine gelieferte PNG-Bildsequenz Bild für Bild passend zur Scrollposition, mit einem Prozentzähler während des Vorladens.',
        'Die Website hat die Seiten Start, Produkte & Leistungen, Über uns, Forschung, News und Kontakt auf per Lazy Loading geladenen React-Router-Routen und ist mit Tailwind CSS responsiv gestaltet. Das Kontaktformular wird mit Formik und Yup validiert und versendet Nachrichten über EmailJS.',
      ].join('\n\n'),
      key_features: [
        'Scroll-gesteuerte Produktanimation: Ein Canvas zeichnet eine gelieferte Sequenz aus 90 PNG-Bildern (85 auf der Produktseite) passend zur Scrollposition, mit Prozentzähler beim Vorladen',
        'Sechs Inhaltsseiten (Start, Produkte & Leistungen, Über uns, Forschung, News-Liste und Artikel, Kontakt) auf Lazy-Loading-Routen mit Suspense, eigenen Seitentiteln und eigener 404-Seite',
        'Kontaktformular mit Formik- und Yup-Validierung, das Anfragen über EmailJS sendet und Toast-Rückmeldungen zeigt',
        'Responsives Layout mit Hamburger-Menü und einem Header, der beim Scrollen durchscheinend und unscharf wird',
      ],
    },
  },
  {
    title: 'The International School Website (React Rebuild)',
    slug: 'the-international-school-website',
    category: 'Website Rebuild',
    short_description:
      'React + Tailwind rebuild of The International School (Karachi) website: about 64 routes covering admissions, IB programmes, school life and contact, with accordions and media sliders.',
    description: [
      'I rebuilt the website of The International School, Karachi (an IB World School) as a React single-page app using Vite and Tailwind CSS. It reproduces the school’s existing pages and URL structure in about 64 routes. They cover the school’s history, leadership, IB Primary Years, Middle Years and Diploma programmes, admissions, fees, student life and contact details. Every route is registered from one config under a shared layout with a fixed navbar, a sitemap footer and scroll-to-top on navigation.',
      'Long content is organised with Flowbite React accordions. Testimonials, pre-school photos and event galleries use react-awesome-slider and react-responsive-carousel, and the brand colours are defined as Tailwind theme tokens. The page copy and photography are the school’s own.',
    ].join('\n\n'),
    key_features: [
      'About 64 content pages registered from a single routes array into React Router’s createBrowserRouter under a shared root layout',
      'Shared fixed navbar and a three-column footer sitemap (About Us, Admissions, Life at TIS), with scroll-to-top on every route change',
      'Collapsible long-form content, such as the strategic plan by year, built with Flowbite React accordions',
      'Media sliders for video testimonials and pre-school photos, plus per-event photo carousels on the gallery page',
      'Data-heavy pages such as the fee structure tables and a school history timeline',
    ],
    technologies: ['React 18', 'Vite', 'React Router 6', 'Tailwind CSS', 'Flowbite React', 'react-awesome-slider', 'react-responsive-carousel'],
    de: {
      title: 'Website der International School (Neuaufbau mit React)',
      category: 'Website-Neuaufbau',
      short_description:
        'Neuaufbau der Website der International School (Karachi) mit React und Tailwind: rund 64 Routen zu Aufnahme, IB-Programmen, Schulleben und Kontakt, mit Akkordeons und Medien-Slidern.',
      description: [
        'Ich habe die Website der International School in Karachi (eine IB World School) als React-Single-Page-App mit Vite und Tailwind CSS neu aufgebaut. Sie bildet die bestehenden Seiten und die URL-Struktur der Schule in rund 64 Routen nach: Geschichte, Schulleitung, die IB-Programme Primary Years, Middle Years und Diploma, Aufnahme, Gebühren, Schulleben und Kontakt. Alle Routen werden aus einer Konfiguration unter einem gemeinsamen Layout mit fixierter Navigation, Sitemap-Footer und Scroll-nach-oben beim Seitenwechsel registriert.',
        'Lange Inhalte sind mit Akkordeons von Flowbite React gegliedert. Referenzen, Fotos der Vorschule und Veranstaltungsgalerien nutzen react-awesome-slider und react-responsive-carousel, und die Markenfarben sind als Tailwind-Theme-Tokens definiert. Texte und Fotos stammen von der Schule.',
      ].join('\n\n'),
      key_features: [
        'Rund 64 Inhaltsseiten aus einem einzigen Routen-Array, registriert über createBrowserRouter von React Router unter einem gemeinsamen Layout',
        'Gemeinsame fixierte Navigation und ein dreispaltiger Sitemap-Footer (Über uns, Aufnahme, Leben an der TIS), mit Scroll-nach-oben bei jedem Seitenwechsel',
        'Aufklappbare lange Inhalte, etwa der Strategieplan nach Jahren, umgesetzt mit Akkordeons von Flowbite React',
        'Medien-Slider für Video-Referenzen und Fotos der Vorschule sowie Fotokarussells je Veranstaltung in der Galerie',
        'Datenreiche Seiten wie Gebührentabellen und eine Zeitleiste zur Geschichte der Schule',
      ],
    },
  },
  {
    title: 'Nike Store Clone',
    slug: 'nike-store-clone',
    category: 'Learning Project',
    short_description:
      'Practice e-commerce front end styled after Nike’s store, built with React, Vite and Redux Toolkit. Products, categories, cart and wishlist run on the public Fake Store API.',
    description: [
      'A practice e-commerce front end styled after Nike’s online store, built with React, Vite and Tailwind CSS. Product data comes from the public Fake Store API through RTK Query, so the 20 items are that API’s sample backpacks, clothing, jewellery and electronics, not Nike products.',
      'Redux Toolkit slices hold the cart, the wishlist and the open or closed state of the slide-out drawers. Category and product pages are generated from the API data using URL slugs, and the cart page totals the quantities. A Formik and Yup form validates a new product and shows a live preview card, but nothing is saved: there is no backend or checkout. This is an unofficial learning clone, not affiliated with Nike.',
    ].join('\n\n'),
    key_features: [
      'Product catalogue loaded from the Fake Store API with RTK Query, with skeleton cards while loading',
      'Category and product pages built from API data using URL slugs',
      'Redux Toolkit cart with quantity controls, remove, clear all and subtotal, in a slide-out drawer and on a full cart page',
      'Wishlist drawer, with count badges for the wishlist and cart in the header',
      'Hero, product-gallery and related-products carousels, with a responsive layout and mobile menu',
    ],
    technologies: ['React 18', 'Vite', 'React Router 6', 'Redux Toolkit (RTK Query)', 'Tailwind CSS', 'Formik', 'Yup', 'Fake Store API'],
    de: {
      title: 'Nike-Store-Klon',
      category: 'Lernprojekt',
      short_description:
        'Übungs-Frontend für einen Onlineshop im Stil des Nike-Stores, gebaut mit React, Vite und Redux Toolkit. Produkte, Kategorien, Warenkorb und Merkliste laufen über die öffentliche Fake Store API.',
      description: [
        'Ein Übungs-Frontend für einen Onlineshop im Stil des Nike-Onlinestores, gebaut mit React, Vite und Tailwind CSS. Die Produktdaten kommen über RTK Query aus der öffentlichen Fake Store API; die 20 Artikel sind deren Beispielprodukte (Rucksäcke, Kleidung, Schmuck und Elektronik), keine Nike-Produkte.',
        'Redux-Toolkit-Slices halten den Warenkorb, die Merkliste und den Zustand der ausklappbaren Seitenleisten. Kategorie- und Produktseiten entstehen aus den API-Daten über URL-Slugs, und die Warenkorbseite summiert die Mengen. Ein mit Formik und Yup validiertes Formular zeigt ein neues Produkt als Live-Vorschau, speichert aber nichts: Es gibt kein Backend und keinen Checkout. Ein inoffizieller Lern-Klon ohne Verbindung zu Nike.',
      ].join('\n\n'),
      key_features: [
        'Produktkatalog aus der Fake Store API über RTK Query, mit Skeleton-Karten beim Laden',
        'Kategorie- und Produktseiten aus den API-Daten über URL-Slugs',
        'Warenkorb mit Redux Toolkit: Mengenauswahl, Entfernen, Alles leeren und Zwischensumme, in einer Seitenleiste und auf einer eigenen Warenkorbseite',
        'Merkliste in einer Seitenleiste, mit Zählern für Merkliste und Warenkorb im Header',
        'Karussells für Hero, Produktgalerie und ähnliche Produkte, mit responsivem Layout und Mobilmenü',
      ],
    },
  },
  {
    title: 'HR Management System',
    slug: 'hr-management-system',
    category: 'Web App',
    is_published: false,
    short_description:
      'Angular 18 front end of an internal HR system, built with a four-person team: role-based permissions, employee records, attendance with Excel import, and leave approvals.',
    description: [
      'I was the main contributor to the Angular front end of my employer Cybersoft Vantage’s internal Human Resource Management System, built by a four-person team on the Metronic admin theme against a separate REST API.',
      'Admins define roles with per-module view, create, edit and delete rights, and the admin, employee, attendance and leave screens are gated by them. The app covers company structure and master data, employee records with work history, education and profile photos, attendance with approvals and Excel bulk import, and leave requests with remaining-balance checks and approve/reject.',
    ].join('\n\n'),
    key_features: [
      'Role editor with per-module view/create/edit/delete rights, enforced in the UI by a route resolver',
      'Attendance by date range with an approval step and Excel bulk import through a drag-and-drop upload',
      'Leave requests that check the remaining balance, with approve/reject and delete',
      'Employee records with work history, education, assigned assets, department/team and shift',
      'Multi-company sign-in, password flows, and Excel export on about 20 list screens',
    ],
    technologies: ['Angular 18', 'TypeScript', 'RxJS', 'Angular SSR', 'ngx-translate', 'SheetJS (xlsx)', 'Bootstrap 5', 'Metronic theme'],
    de: {
      title: 'Personalmanagement-System',
      category: 'Web-App',
      short_description:
        'Angular-18-Frontend eines internen Personalmanagement-Systems, entwickelt im Viererteam: Rollenrechte, Personalakten, Zeiterfassung mit Excel-Import und Urlaubsgenehmigungen.',
    },
  },
  {
    title: 'Expense Management Portal',
    slug: 'expense-management-portal',
    category: 'Web App',
    is_published: false,
    short_description:
      'React + TypeScript expense portal for a client company, co-built at work: role-based access, filterable expense records with CSV export, receipt uploads and English/Arabic labels.',
    description: [
      'At my employer, Cybersoft Vantage, I co-developed an internal expense-management portal for a client company with one other developer. It is built on the free TailAdmin React + Tailwind dashboard template and talks to a separate REST API.',
      'Users sign in with JWT and are signed out automatically when the token expires. User management is limited to the Admin and Manager roles, and Data Operators can’t edit or delete expenses. Expenses are entered through Formik and Yup forms with receipt image uploads and a zoomable preview, and the expense list has eight server-side filters, CSV export and delete. Labels are shown in both English and Arabic.',
    ].join('\n\n'),
    key_features: [
      'Role-based access: user management is limited to the Admin and Manager roles, and Data Operators can’t edit or delete expenses',
      'Expense list with eight server-side filters, a 13-column table, CSV export and delete',
      'Create and edit forms built with Formik and Yup, with receipt image uploads and a zoomable preview',
      'JWT sign-in with automatic sign-out when the token expires',
      'Interface labels in English and Arabic',
    ],
    technologies: ['React 18', 'TypeScript', 'Vite', 'Redux Toolkit (RTK Query)', 'React Router 6', 'Formik', 'Yup', 'Tailwind CSS (TailAdmin)'],
    de: {
      title: 'Portal für Ausgabenverwaltung',
      category: 'Web-App',
      short_description:
        'Ausgabenportal mit React und TypeScript für ein Kundenunternehmen, gemeinsam bei der Arbeit entwickelt: Rollenrechte, filterbare Ausgaben mit CSV-Export, Beleg-Uploads und englisch-arabische Beschriftungen.',
    },
  },
  {
    title: 'United Management Consulting',
    slug: 'united-management-consulting',
    category: 'Client Website',
    is_featured: true,
    started_on: '2025-04-04',
    short_description:
      'Website for a healthcare revenue-cycle company, built with React and TypeScript: animated service pages, a headless WordPress blog with visitor comments, Calendly demo booking and an Express email API.',
    description: [
      'United Management Consulting (UMC) helps medical practices with revenue cycle management: medical coding, authorization management and claims recovery. I built their website from scratch as a React + TypeScript single-page app, with pages for their solutions and services, the company, a “Kickstart your practice” offer, a blog and demo booking.',
      'The blog runs on WordPress as a headless CMS: the site reads posts through the WordPress REST API, sanitises the HTML with DOMPurify and shows skeleton loaders while content arrives. For comments I wrote a small WordPress plugin that lets visitors comment without an account, while WordPress moderation stays in charge.',
      'Contact, consultation and demo forms post to an Express + TypeScript API that sends the requests by email (Nodemailer templates), protected with Helmet and rate limiting. Visitors can also book a call through an embedded Calendly scheduler, and page views are tracked with Google Analytics 4.',
    ].join('\n\n'),
    role: 'I wrote every commit in the repository (138 of them): the React frontend and its animations, the Express email API, the headless WordPress integration and the custom comments plugin.',
    key_features: [
      'Animated hero with a particle field (tsParticles) and Framer Motion effects, plus a parallax project showcase on the About page',
      'Headless WordPress blog over the REST API, with sanitised post HTML (DOMPurify) and shimmer skeletons while loading',
      'Custom WordPress plugin “UMC Anonymous REST Comments”: visitors comment through the REST API without logging in, and WordPress moderation stays intact',
      'Contact, consultation and demo-request forms sent through an Express + TypeScript email API (Nodemailer, Helmet, rate limiting)',
      'Calendly booking embedded on the Book-a-demo page, plus an FAQ chat widget with ready answers',
      'Tools-and-technologies logo marquee, stats, benefits and FAQ sections, and Google Analytics 4 page tracking on every route change',
    ],
    technologies: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'tsParticles', 'React Router', 'WordPress (headless)', 'PHP', 'Node.js', 'Express', 'MongoDB', 'Nodemailer', 'Calendly', 'Google Analytics 4'],
    live_url: 'https://unitedmanagementconsulting.com/',
    thumbnail_url: '/media/media/projects/united-management-consulting/hero.jpg',
    de: {
      category: 'Kundenwebsite',
      short_description:
        'Website für ein Unternehmen im Revenue-Cycle-Management für Arztpraxen, gebaut mit React und TypeScript: animierte Leistungsseiten, ein Headless-WordPress-Blog mit Besucherkommentaren, Terminbuchung über Calendly und eine Express-API für E-Mails.',
      description: [
        'United Management Consulting (UMC) unterstützt Arztpraxen beim Revenue-Cycle-Management: medizinische Kodierung, Genehmigungsmanagement und die Durchsetzung offener Forderungen. Ich habe die Website von Grund auf als React- und TypeScript-Single-Page-App gebaut, mit Seiten zu Lösungen und Leistungen, zum Unternehmen, zum Angebot „Kickstart your practice“, einem Blog und einer Demo-Buchung.',
        'Der Blog läuft auf WordPress als Headless-CMS: Die Website lädt die Beiträge über die WordPress-REST-API, bereinigt das HTML mit DOMPurify und zeigt Skeleton-Loader, solange Inhalte laden. Für Kommentare habe ich ein kleines WordPress-Plugin geschrieben, mit dem Besucher ohne Konto kommentieren können, während die Moderation in WordPress bleibt.',
        'Kontakt-, Beratungs- und Demo-Formulare gehen an eine Express- und TypeScript-API, die die Anfragen per E-Mail versendet (Nodemailer-Vorlagen), abgesichert mit Helmet und Rate-Limiting. Besucher können außerdem über einen eingebetteten Calendly-Kalender direkt einen Termin buchen; Seitenaufrufe werden mit Google Analytics 4 erfasst.',
      ].join('\n\n'),
      role: 'Ich habe das gesamte Repository geschrieben (alle 138 Commits): das React-Frontend mit seinen Animationen, die Express-API für E-Mails, die Headless-WordPress-Anbindung und das eigene Kommentar-Plugin.',
      key_features: [
        'Animierter Hero mit Partikelfeld (tsParticles) und Framer-Motion-Effekten sowie eine Parallax-Projektgalerie auf der Über-uns-Seite',
        'Headless-WordPress-Blog über die REST-API, mit bereinigtem Beitrags-HTML (DOMPurify) und Shimmer-Skeletons beim Laden',
        'Eigenes WordPress-Plugin „UMC Anonymous REST Comments“: Besucher kommentieren über die REST-API ohne Anmeldung, die Moderation in WordPress bleibt erhalten',
        'Kontakt-, Beratungs- und Demo-Formulare über eine Express- und TypeScript-E-Mail-API (Nodemailer, Helmet, Rate-Limiting)',
        'Calendly-Terminbuchung auf der Demo-Seite sowie ein FAQ-Chat-Widget mit vorbereiteten Antworten',
        'Logo-Laufband der eingesetzten Tools, Kennzahlen-, Vorteils- und FAQ-Bereiche sowie Seitenaufruf-Tracking mit Google Analytics 4 bei jedem Routenwechsel',
      ],
    },
  },
  {
    title: 'DeutschFlow',
    slug: 'deutschflow',
    category: 'EdTech Platform',
    is_featured: true,
    started_on: '2026-12-01',
    short_description:
      'Free German learning platform from A1 to C1 for Urdu speakers: 1,818 words, 92 grammar lessons, 124 connector pages, quizzes and reading, listening, writing and speaking practice, explained in English and Roman Urdu.',
    description: [
      'DeutschFlow is a free German course for people who speak Urdu, built around my own path from A2 towards B2 for an Ausbildung in Germany. Every word, lesson and exercise is explained in English and in Roman Urdu (Urdu written in Latin letters, the way people type it), and a switch in the header hides the Roman Urdu for anyone who does not need it.',
      'The site covers all five levels from A1 to C1: a vocabulary of 1,818 words with examples, 92 grammar lessons, 80 quizzes, an 80-question placement test, 30 reading texts, 16 listening exercises, writing and speaking tasks, flashcards with spaced repetition, a dictionary and daily practice. A connectors reference gives each of 124 German connectors its own page with the word-order rule, examples, typical mistakes and exercises.',
      'It is a Next.js 16 app with typed content modules behind a content repository, so the same lessons can later move to a database. One exercise engine checks ten kinds of exercises everywhere on the site. Progress is saved in the browser without an account, and the site can be installed as an app with offline support for pages already visited. It is search-optimised, with about 2,300 indexed pages, structured data and IndexNow.',
    ].join('\n\n'),
    role: 'My own product: I set the scope, the learning path and the content rules (original material only, correct German, natural Roman Urdu), and reviewed and shipped every release. Built with AI pair programming (Claude Code).',
    key_features: [
      'Levels A1 to C1 with 1,818 words, 92 grammar lessons and 80 quizzes, every explanation in English and Roman Urdu with an on/off switch',
      '124 connector pages (weil, obwohl, deshalb, je … desto …) with verb-position rules, examples, mistakes, look-alikes and exercises, plus a searchable hub',
      'One exercise engine for ten exercise kinds (choice, gap, word order, transform, translate, article, conjugate, correct, match, true/false) with instant feedback',
      'Placement test, flashcards with spaced repetition, dictionary, daily practice, and reading, listening, writing and speaking practice',
      'Installable as an app (PWA) with an install button, home-screen shortcuts and offline access to visited pages',
      'SEO: about 2,300 pages with unique titles, JSON-LD, sitemap and IndexNow; guest progress kept in the browser, no account needed',
    ],
    technologies: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS v4', 'shadcn/ui', 'Base UI', 'Zod', 'IndexedDB', 'Service Worker (PWA)', 'Vitest', 'Playwright', 'Vercel'],
    live_url: 'https://deutschflow-app.vercel.app/',
    thumbnail_url: '/projects/deutschflow.jpg',
    de: {
      category: 'EdTech-Plattform',
      short_description:
        'Kostenlose Deutsch-Lernplattform von A1 bis C1 für Urdu-Sprechende: 1.818 Wörter, 92 Grammatiklektionen, 124 Seiten zu Konnektoren, Quizze sowie Übungen zu Lesen, Hören, Schreiben und Sprechen, erklärt auf Englisch und in Roman Urdu.',
      description: [
        'DeutschFlow ist ein kostenloser Deutschkurs für Menschen, die Urdu sprechen, entstanden aus meinem eigenen Weg von A2 in Richtung B2 für eine Ausbildung in Deutschland. Jedes Wort, jede Lektion und jede Übung wird auf Englisch und in Roman Urdu erklärt (Urdu in lateinischer Schrift, so wie man es im Alltag tippt); ein Schalter im Kopfbereich blendet das Roman Urdu bei Bedarf aus.',
        'Die Website deckt alle fünf Niveaus von A1 bis C1 ab: einen Wortschatz von 1.818 Wörtern mit Beispielen, 92 Grammatiklektionen, 80 Quizze, einen Einstufungstest mit 80 Fragen, 30 Lesetexte, 16 Hörübungen, Schreib- und Sprechaufgaben, Karteikarten mit verteilter Wiederholung, ein Wörterbuch und tägliches Üben. Eine Konnektoren-Übersicht gibt jedem der 124 deutschen Konnektoren eine eigene Seite mit Wortstellungsregel, Beispielen, typischen Fehlern und Übungen.',
        'Technisch ist es eine Next.js-16-App mit typisierten Inhaltsmodulen hinter einem Content-Repository, sodass die Lektionen später in eine Datenbank wandern können. Eine einzige Übungs-Engine prüft zehn Übungsarten auf der ganzen Website. Der Lernfortschritt wird ohne Konto im Browser gespeichert, und die Website lässt sich als App installieren, mit Offline-Zugriff auf bereits besuchte Seiten. Sie ist suchmaschinenoptimiert, mit rund 2.300 indexierten Seiten, strukturierten Daten und IndexNow.',
      ].join('\n\n'),
      role: 'Mein eigenes Produkt: Ich habe Umfang, Lernweg und Inhaltsregeln festgelegt (nur eigenes Material, korrektes Deutsch, natürliches Roman Urdu) und jede Version geprüft und veröffentlicht. Entwickelt mit KI-Pair-Programming (Claude Code).',
      key_features: [
        'Niveaus A1 bis C1 mit 1.818 Wörtern, 92 Grammatiklektionen und 80 Quizzen, jede Erklärung auf Englisch und in Roman Urdu, mit Ein-/Aus-Schalter',
        '124 Konnektoren-Seiten (weil, obwohl, deshalb, je … desto …) mit Verbstellungsregeln, Beispielen, Fehlern, Verwechslungen und Übungen sowie eine durchsuchbare Übersicht',
        'Eine Übungs-Engine für zehn Übungsarten (Auswahl, Lücke, Wortstellung, Umformung, Übersetzung, Artikel, Konjugation, Korrektur, Zuordnung, richtig/falsch) mit sofortigem Feedback',
        'Einstufungstest, Karteikarten mit verteilter Wiederholung, Wörterbuch, tägliches Üben sowie Übungen zu Lesen, Hören, Schreiben und Sprechen',
        'Als App installierbar (PWA) mit Installationsknopf, Verknüpfungen auf dem Startbildschirm und Offline-Zugriff auf besuchte Seiten',
        'SEO: rund 2.300 Seiten mit eigenen Titeln, JSON-LD, Sitemap und IndexNow; Gast-Fortschritt im Browser, kein Konto nötig',
      ],
    },
  },
  {
    title: 'Record Nook',
    slug: 'record-nook',
    category: 'Web App',
    is_featured: true,
    started_on: '2026-11-30',
    short_description:
      'Free screen, webcam and voice recorder that runs entirely in the browser: 8 tools, no sign-up, no watermark, and recordings never leave the device.',
    description: [
      'Record Nook is a free recording website: people record their screen, their webcam, both together, or their voice, and download the file, all without installing anything or creating an account. Recording and saving happen on the visitor’s own device, so nothing is uploaded.',
      'It has eight tools: a screen recorder, a screen-and-webcam recorder with a movable camera bubble, a webcam recorder in 480p, 720p or 1080p, a webcam test, a voice recorder with a live waveform and WAV export, a microphone test, a screenshot tool and a webcam photo tool. The recording engine is built on the browser’s MediaRecorder, getDisplayMedia and Web Audio APIs, fixes the duration metadata of WebM files so they can be seeked, and keeps unsaved recordings in IndexedDB so a reload doesn’t lose them.',
      'The site is a statically generated Next.js 16 app with guides, structured data and an ad setup prepared for Google AdSense review.',
    ].join('\n\n'),
    role: 'My own product: I planned the tools and the privacy-first approach, and tested and shipped each release. Built with AI pair programming (Claude Code).',
    key_features: [
      'Screen recording with microphone and, in Chrome or Edge, the screen’s own sound',
      'Screen plus webcam in one video, with a movable picture-in-picture camera bubble drawn on a canvas',
      'Webcam recorder in 480p, 720p or 1080p, webcam photo and camera/microphone tests',
      'Voice recorder with live waveform, pause and resume, and download in the browser’s format or as WAV',
      'Recordings stay on the device: no upload, no account, no watermark; unsaved takes survive a reload (IndexedDB)',
      'Seekable WebM downloads (duration metadata fixed), plus SEO pages, JSON-LD and an AdSense-ready layout',
    ],
    technologies: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS v4', 'shadcn/ui', 'MediaRecorder API', 'Screen Capture API', 'Web Audio API', 'Canvas', 'IndexedDB', 'Vercel'],
    live_url: 'https://recordnook.vercel.app/',
    thumbnail_url: '/projects/record-nook.jpg',
    de: {
      category: 'Web-App',
      short_description:
        'Kostenloser Bildschirm-, Webcam- und Sprachrekorder, der komplett im Browser läuft: 8 Tools, ohne Anmeldung, ohne Wasserzeichen, und Aufnahmen verlassen nie das Gerät.',
      description: [
        'Record Nook ist eine kostenlose Aufnahme-Website: Man nimmt den Bildschirm, die Webcam, beides zusammen oder die eigene Stimme auf und lädt die Datei herunter, ohne etwas zu installieren oder ein Konto anzulegen. Aufnahme und Speichern passieren auf dem Gerät der Besucher, es wird nichts hochgeladen.',
        'Es gibt acht Tools: einen Bildschirmrekorder, einen Bildschirm-und-Webcam-Rekorder mit verschiebbarer Kamerablase, einen Webcam-Rekorder in 480p, 720p oder 1080p, einen Webcam-Test, einen Sprachrekorder mit Live-Wellenform und WAV-Export, einen Mikrofontest, ein Screenshot-Tool und ein Webcam-Foto-Tool. Die Aufnahme-Engine nutzt die Browser-APIs MediaRecorder, getDisplayMedia und Web Audio, korrigiert die Längenangabe von WebM-Dateien, damit man in ihnen springen kann, und hält nicht gespeicherte Aufnahmen in IndexedDB, damit ein Neuladen sie nicht löscht.',
        'Die Website ist eine statisch generierte Next.js-16-App mit Anleitungen, strukturierten Daten und einem für die Google-AdSense-Prüfung vorbereiteten Anzeigenlayout.',
      ].join('\n\n'),
      role: 'Mein eigenes Produkt: Ich habe die Tools und den datenschutzfreundlichen Ansatz geplant und jede Version getestet und veröffentlicht. Entwickelt mit KI-Pair-Programming (Claude Code).',
      key_features: [
        'Bildschirmaufnahme mit Mikrofon und, in Chrome oder Edge, dem Ton des Bildschirms',
        'Bildschirm und Webcam in einem Video, mit verschiebbarer Bild-in-Bild-Kamerablase auf einem Canvas',
        'Webcam-Rekorder in 480p, 720p oder 1080p, Webcam-Foto sowie Kamera- und Mikrofontest',
        'Sprachrekorder mit Live-Wellenform, Pause und Fortsetzen sowie Download im Browserformat oder als WAV',
        'Aufnahmen bleiben auf dem Gerät: kein Upload, kein Konto, kein Wasserzeichen; nicht gespeicherte Aufnahmen überstehen ein Neuladen (IndexedDB)',
        'WebM-Downloads, in denen man springen kann (Längenangabe korrigiert), dazu SEO-Seiten, JSON-LD und ein AdSense-taugliches Layout',
      ],
    },
  },
  {
    title: 'PDF Nook',
    slug: 'pdf-nook',
    category: 'Web App',
    is_featured: true,
    started_on: '2026-11-30',
    short_description:
      'Free PDF tools that run in the browser: merge, split, rotate, organise, convert and number PDFs with 10 tools, and files never leave the device.',
    description: [
      'PDF Nook is a free PDF toolbox for documents people would rather not upload, such as contracts and bank statements. Every tool runs in the browser, so files stay on the visitor’s device, with no sign-up and no watermark.',
      'It has ten tools in three groups. Organise: merge, split, rotate, delete pages and reorder pages with drag and drop. Convert: images (JPG, PNG, WebP, GIF) to PDF, PDF to JPG or PNG, and PDF to text. Edit: add page numbers and add a watermark. PDFs are created and edited with pdf-lib, and pages are rendered and text is read with pdf.js, whose worker is bundled with the site so nothing loads from a CDN.',
      'The site is a statically generated Next.js 16 app with a fuzzy tool search, guides on each task, structured data and an ad setup prepared for Google AdSense review.',
    ].join('\n\n'),
    role: 'My own product: I chose the tools, the privacy-first approach and the release plan, and tested and shipped each version. Built with AI pair programming (Claude Code).',
    key_features: [
      'Merge, split, rotate, delete and reorder PDF pages, with page thumbnails and drag-and-drop ordering',
      'JPG, PNG, WebP and GIF to PDF; PDF to JPG or PNG; PDF to text',
      'Page numbers and watermarks with position, size and opacity options',
      'Everything runs locally with pdf-lib and pdf.js: no upload, no account, no watermark',
      'Fuzzy tool search (Ctrl/⌘ K), category pages and step-by-step guides',
      'SEO pages with JSON-LD, sitemap and IndexNow, plus an AdSense-ready layout',
    ],
    technologies: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS v4', 'shadcn/ui', 'pdf-lib', 'pdf.js', 'Fuse.js', 'Vitest', 'Vercel'],
    live_url: 'https://pdfnook.vercel.app/',
    thumbnail_url: '/projects/pdf-nook.jpg',
    de: {
      category: 'Web-App',
      short_description:
        'Kostenlose PDF-Tools, die im Browser laufen: PDFs zusammenfügen, teilen, drehen, sortieren, umwandeln und nummerieren mit 10 Tools, und die Dateien verlassen nie das Gerät.',
      description: [
        'PDF Nook ist ein kostenloser PDF-Werkzeugkasten für Dokumente, die man lieber nicht hochlädt, etwa Verträge oder Kontoauszüge. Jedes Tool läuft im Browser, die Dateien bleiben also auf dem Gerät, ohne Anmeldung und ohne Wasserzeichen.',
        'Es gibt zehn Tools in drei Gruppen. Organisieren: zusammenfügen, teilen, drehen, Seiten löschen und Seiten per Drag-and-drop neu ordnen. Umwandeln: Bilder (JPG, PNG, WebP, GIF) in PDF, PDF in JPG oder PNG und PDF in Text. Bearbeiten: Seitenzahlen und Wasserzeichen hinzufügen. PDFs werden mit pdf-lib erstellt und bearbeitet; Seiten werden mit pdf.js dargestellt und ausgelesen, dessen Worker mit der Website ausgeliefert wird, sodass nichts von einem CDN geladen wird.',
        'Die Website ist eine statisch generierte Next.js-16-App mit unscharfer Tool-Suche, Anleitungen zu jeder Aufgabe, strukturierten Daten und einem für die Google-AdSense-Prüfung vorbereiteten Anzeigenlayout.',
      ].join('\n\n'),
      role: 'Mein eigenes Produkt: Ich habe die Tools, den datenschutzfreundlichen Ansatz und den Veröffentlichungsplan festgelegt und jede Version getestet und veröffentlicht. Entwickelt mit KI-Pair-Programming (Claude Code).',
      key_features: [
        'PDF-Seiten zusammenfügen, teilen, drehen, löschen und neu ordnen, mit Seitenvorschau und Drag-and-drop',
        'JPG, PNG, WebP und GIF in PDF; PDF in JPG oder PNG; PDF in Text',
        'Seitenzahlen und Wasserzeichen mit Einstellungen für Position, Größe und Deckkraft',
        'Alles läuft lokal mit pdf-lib und pdf.js: kein Upload, kein Konto, kein Wasserzeichen',
        'Unscharfe Tool-Suche (Strg/⌘ K), Kategorieseiten und Schritt-für-Schritt-Anleitungen',
        'SEO-Seiten mit JSON-LD, Sitemap und IndexNow sowie ein AdSense-taugliches Layout',
      ],
    },
  },
  {
    title: 'Pixora Studio',
    slug: 'pixora-studio',
    category: 'Web App',
    is_featured: true,
    started_on: '2026-11-29',
    short_description:
      'Free image and design tools in the browser: 35 tools to compress, resize, crop, convert, filter and design images, plus colour and QR code tools, with files kept on the device.',
    description: [
      'Pixora Studio is a free collection of image and design tools that work directly in the browser, with no sign-up and no upload: images are processed on the visitor’s own device.',
      'Its 35 live tools cover compressing, resizing, cropping and converting images (JPG, PNG, WebP, SVG to PNG), rotating and flipping, effects such as blur, sharpen, pixelate and grayscale, brightness, contrast, saturation and tint, borders and rounded corners, a colour picker and palette extractor, Base64 conversion, gradient, palette and CSS gradient generators, a colour contrast checker, an aspect ratio calculator and a QR code generator and designer.',
      'The site is a statically generated Next.js 16 app with a dark and light theme, a fuzzy tool search, guides, structured data and an ad setup prepared for Google AdSense review.',
    ].join('\n\n'),
    role: 'My own product: I planned the tool catalogue and the design, and tested and shipped each release. Built with AI pair programming (Claude Code).',
    key_features: [
      'Image compressor, resizer, cropper and format converter (JPG, PNG, WebP, SVG to PNG), all processed locally on a canvas',
      'Effects and adjustments: rotate, flip, blur, sharpen, pixelate, grayscale, brightness, contrast, saturation, tint, borders and rounded corners',
      'Colour tools: picker, palette extractor, palette and gradient generators, CSS gradients and a WCAG contrast checker',
      'QR code generator and designer, Base64 to image and back, and an aspect ratio calculator',
      'Fuzzy tool search (Ctrl/⌘ K), category pages, guides, and dark and light themes',
      'SEO pages with JSON-LD, sitemap and IndexNow, plus an AdSense-ready layout',
    ],
    technologies: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS v4', 'shadcn/ui', 'Canvas API', 'Zustand', 'qrcode', 'Fuse.js', 'Vercel'],
    live_url: 'https://pixora-studio-chi.vercel.app/',
    thumbnail_url: '/projects/pixora-studio.jpg',
    de: {
      category: 'Web-App',
      short_description:
        'Kostenlose Bild- und Design-Tools im Browser: 35 Tools zum Komprimieren, Skalieren, Zuschneiden, Umwandeln, Filtern und Gestalten von Bildern, dazu Farb- und QR-Code-Tools, und die Dateien bleiben auf dem Gerät.',
      description: [
        'Pixora Studio ist eine kostenlose Sammlung von Bild- und Design-Tools, die direkt im Browser funktionieren, ohne Anmeldung und ohne Upload: Die Bilder werden auf dem Gerät der Besucher verarbeitet.',
        'Die 35 verfügbaren Tools decken Komprimieren, Skalieren, Zuschneiden und Umwandeln von Bildern ab (JPG, PNG, WebP, SVG in PNG), Drehen und Spiegeln, Effekte wie Weichzeichnen, Schärfen, Verpixeln und Graustufen, Helligkeit, Kontrast, Sättigung und Tönung, Rahmen und abgerundete Ecken, eine Farbpipette und einen Paletten-Extraktor, Base64-Umwandlung, Generatoren für Verläufe, Paletten und CSS-Verläufe, einen Farbkontrast-Prüfer, einen Seitenverhältnis-Rechner sowie einen QR-Code-Generator und -Designer.',
        'Die Website ist eine statisch generierte Next.js-16-App mit dunklem und hellem Design, unscharfer Tool-Suche, Anleitungen, strukturierten Daten und einem für die Google-AdSense-Prüfung vorbereiteten Anzeigenlayout.',
      ].join('\n\n'),
      role: 'Mein eigenes Produkt: Ich habe den Tool-Katalog und das Design geplant und jede Version getestet und veröffentlicht. Entwickelt mit KI-Pair-Programming (Claude Code).',
      key_features: [
        'Bildkompressor, Skalierer, Zuschneider und Formatumwandler (JPG, PNG, WebP, SVG in PNG), alles lokal auf einem Canvas verarbeitet',
        'Effekte und Anpassungen: Drehen, Spiegeln, Weichzeichnen, Schärfen, Verpixeln, Graustufen, Helligkeit, Kontrast, Sättigung, Tönung, Rahmen und abgerundete Ecken',
        'Farb-Tools: Pipette, Paletten-Extraktor, Paletten- und Verlaufsgeneratoren, CSS-Verläufe und ein WCAG-Kontrastprüfer',
        'QR-Code-Generator und -Designer, Base64 in Bild und zurück sowie ein Seitenverhältnis-Rechner',
        'Unscharfe Tool-Suche (Strg/⌘ K), Kategorieseiten, Anleitungen sowie dunkles und helles Design',
        'SEO-Seiten mit JSON-LD, Sitemap und IndexNow sowie ein AdSense-taugliches Layout',
      ],
    },
  },
]
