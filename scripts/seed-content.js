/* Current site content as CMS data. Used to generate the Supabase seed migration
   (scripts/build-seed.js) and by scripts/verify.js to check the renderers reproduce the pages. */
const HEFEI = 'Bridge/China_ 9th World Youth Transnationals Champsionship/';
const ITALY = 'Bridge/Italy_ World Youth Team Championship/';
const POLAND = 'Bridge/Poland_ 8th World Youth Transnationals/';
const NATS = 'Bridge/National Championships & Camps/';
const PAPER1_ORIG = 'https://www.curieuxreview.com/_files/ugd/60ed3c_568b41b466dc44cead5239d74e979263.pdf#page=490';
const PAPER2_ORIG = 'https://www.oxfordjss.org/july-2026-vol-9-issue-2/advances-in-substitutive-technologies-for-supporting-visually-impaired-individuals';

module.exports = [
  /* ---------------- global ---------------- */
  {
    id: 'global.footer', page: 'global', type: 'footer', label: 'Footer (all pages)', position: 1,
    data: {
      name: 'Gia Gupta',
      about: 'Cards, curiosity, and too many books on the nightstand. Bridge player, researcher and builder from Mumbai.',
      contact_heading: 'Get in touch',
      email: 'giagupta.2007@gmail.com',
      socials: [
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/giagupta1/', icon: 'linkedin' },
        { label: 'GitHub', url: 'https://github.com/giagupta22', icon: 'github' },
        { label: 'Instagram — Bridge to Success podcast', url: 'https://www.instagram.com/bridgetosuccess.podcast/', icon: 'instagram' },
        { label: 'YouTube — Bridge to Success podcast', url: 'https://youtube.com/@bridgetosuccess.podcast', icon: 'youtube' },
      ],
      copyright: '© 2026 Gia Gupta. All rights reserved.',
    },
  },

  /* ---------------- home ---------------- */
  {
    id: 'home.about', page: 'home', type: 'about', label: 'About me', position: 1,
    data: {
      photo: 'images/gia-headshot.jpg',
      photo_alt: 'Gia Gupta',
      heading: 'About Me',
      tagline: 'Cards, curiosity, and too many books on the nightstand.',
      body: [
        'Hi! I’m Gia Gupta, a Grade 12 IB student at Bombay International School, Mumbai. For as long as I can remember, I’ve been drawn to games that make you think — cards, puzzles, sudoku or the NYT games — and eventually, bridge.',
        'Bridge is a game built entirely on incomplete information, partnership, and pressure, and it made me fascinated with how people make decisions when they don’t have all the answers. It opened my eyes to how strategy connects to almost everything, from economics and technology to human behaviour. I’m passionate about exploring those intersections, and equally passionate about making them accessible — whether that’s bringing strategic thinking into classrooms, teaching digital literacy to underserved communities, or building technology that reduces uncertainty for people who need it most.',
        'Off the table, you’ll probably find me curled up with a fiction book, attempting new songs on my electric guitar, or getting far too competitive about tennis &amp; pickleball.',
      ].join('\n\n'),
      resume_label: 'View my resume',
      resume_url: 'https://drive.google.com/file/d/1bsl_zyHKWfx-HlLV-yaPUIMKAc6VhYAJ/view?usp=drive_link',
      resume_title: 'Gia Gupta — Resume',
      resume_meta: 'Resume · PDF',
      links: [
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/giagupta1/', icon: 'linkedin' },
        { label: 'GitHub', url: 'https://github.com/giagupta22', icon: 'github' },
      ],
    },
  },
  {
    id: 'home.podcast', page: 'home', type: 'podcast', label: 'Podcast — Bridge to Success', position: 2,
    data: {
      cover: 'images/podcast/cover.jpg',
      cover_alt: 'Bridge to Success podcast cover art',
      eyebrow: 'Listen to my podcast',
      title: 'Bridge to Success',
      intro: 'A multimedia interview series exploring how bridge develops elite decision-making skills in business and beyond. Distributed on YouTube, Spotify, and LinkedIn.',
      stat_line: '200+ subscribers · 4,700+ views · Guests across 4 countries',
      links: [
        { label: 'YouTube', url: 'https://youtube.com/@bridgetosuccess.podcast', icon: 'youtube' },
        { label: 'Spotify', url: 'https://open.spotify.com/show/5Sn7PFN1rzHDCIP6rP9oCT', icon: 'spotify' },
        { label: 'Instagram', url: 'https://www.instagram.com/bridgetosuccess.podcast/', icon: 'instagram' },
      ],
      quotes: [
        { text: 'If you are optimistic in life, half your battle is won.', name: 'Deepak Parekh', role: 'Former Chairman, HDFC' },
        { text: 'Communication is not what you say, but how it\'s heard.', name: 'Arvind Subramanian', role: 'Former Chief Economic Adviser of India' },
        { text: 'I don\'t think age is a barrier to learn anything in life.', name: 'Hema Deora', role: 'Asian Games Medallist & Philanthropist' },
        { text: 'Creativity is almost a form of structured problem solving.', name: 'Sylvia Shi', role: 'World Bridge Champion & Bain Consultant' },
        { text: 'What separates good players from the top level is the ability to understand what your opponents are thinking and build that into your decision-making.', name: 'Jacob Freeman', role: 'World Champion & Analyst, Jane Street' },
      ],
      episodes: [
        { guest: 'Anshul Bhatt', org: 'Student, Stanford University', thumb: 'images/podcast/ep1.jpg', thumb_style: 'photo', org_logo: 'images/logos/stanford.svg', links: [{ label: 'Watch episode', url: 'https://youtu.be/O_oQ9_2R5Uc' }] },
        { guest: 'Sylvia Shi', org: 'Senior Manager, Bain & Company', thumb: 'images/podcast/ep2.jpg', thumb_style: 'photo', org_logo: 'images/logos/bain.svg', links: [{ label: 'Part 1', url: 'https://youtu.be/kiVkiHGVK2Q' }, { label: 'Part 2', url: 'https://youtu.be/Cwz56DAfB6U' }] },
        { guest: 'Deepak Parekh', org: 'Former Chairman of HDFC', thumb: 'images/podcast/ep3.jpg', thumb_style: 'photo', org_logo: 'images/logos/hdfc.svg', links: [{ label: 'Watch episode', url: 'https://youtu.be/-FDD5d6Upi8' }] },
        { guest: 'Hema Deora', org: 'Asian Games Medallist, Philanthropist, Columnist', thumb: 'images/podcast/ep4.jpg', thumb_style: 'photo', links: [{ label: 'Watch episode', url: 'https://youtu.be/WkZUYOJEtDA' }] },
        { guest: 'Arvind Subramanian', org: 'Economist and Former Chief Economic Adviser of India', thumb: 'images/podcast/ep5.jpg', thumb_style: 'photo', links: [{ label: 'Watch episode', url: 'https://youtu.be/aKAhhfHdOxg' }] },
        { guest: 'Jacob Freeman', org: 'Strategy & Product Management at Jane Street', thumb: 'images/logos/janestreet.svg', thumb_style: 'logo', thumb_alt: 'Jane Street', links: [], note: 'Archival episode' },
      ],
    },
  },

  /* ---------------- bridge community ---------------- */
  {
    id: 'bridge.hero', page: 'bridge', type: 'banner_hero', label: 'Hero banner', position: 1,
    data: {
      image: 'images/indian-contingent-hefei.jpg',
      image_alt: 'The Indian contingent at the 9th World Youth Transnational Championships in Hefei, China',
      title: 'Representing India on the World Stage',
      caption: 'Indian contingent · 9th World Youth Transnational Championships, Hefei, China, August 2026',
    },
  },
  {
    id: 'bridge.story', page: 'bridge', type: 'story', label: 'How it started', position: 2,
    data: {
      heading: 'How It Started',
      body: 'Bridge ran in the family — both my grandparents were in the Indian Army, where the game was a staple, and my father had grown up around it (he was the substitute whenever they were short a player!). When I was in 8th grade, my father introduced me to bridge after hearing about an Indian teenager who became the youngest world champion. He told me about the game: my interest sparked and only grew from there.',
    },
  },
  {
    id: 'bridge.portfolio', page: 'bridge', type: 'portfolio', label: 'Portfolio, achievements & press', position: 3,
    data: {
      heading: 'My Bridge Portfolio — Institutions & Achievements',
      logos: [
        { image: 'images/logos/bfi.png', alt: 'Bridge Federation of India' },
        { image: 'images/logos/wbf.svg', alt: 'World Bridge Federation' },
      ],
      achievements: [
        { title: 'Represented India, U-21, at the 9th World Youth Transnational Championships', detail: 'Hefei, China · August 2026' },
        { title: 'Represented India, U-21, at the World Youth Teams Championships', detail: 'Salsomaggiore, Italy · July 2025' },
        { title: '2nd Indian pair in history to qualify for the Finals, U-16 Pairs, World Youth Transnational Championships', detail: 'Wrocław, Poland · July 2024' },
        { title: '2nd place, U-21 MP Pairs, Junior Nationals', detail: 'Bridge Federation of India · December 2025' },
        { title: '1st place U-21 MP Pairs, 3rd place U-21 IMP Pairs, 3rd place U-21 Teams', detail: 'Bridge Federation of India · May 2025' },
        { title: 'Selected 4 times for the 20-player BFI World Championship Preparatory Coaching Camp', detail: 'June 2025 · December 2025 · February 2026 · July 2026' },
      ],
      press_heading: 'In the News',
      press: [
        { source: 'News18', title: 'Indian Teens Qualify for Finals at 2024 World Youth Bridge Championships', summary: 'How the pair of Viha Gahrotra and Gia Gupta reached the U-16 Pairs finals in Wrocław with Team BridgeBlitz.', url: 'https://www.news18.com/sports/indian-teens-qualify-for-finals-at-2024-world-youth-bridge-championships-8979730.html' },
        { source: 'DAIS Mumbai', title: 'Proud Moments at Wrocław', summary: 'Dhirubhai Ambani International School celebrates Team BridgeBlitz at the World Youth Transnational Championships.', url: 'https://www.facebook.com/DAISMumbai/posts/-proud-moments-for-dais-at-the-world-youth-transnational-championships-in-wrocla/966402035516684/' },
      ],
    },
  },
  {
    id: 'bridge.blitz', page: 'bridge', type: 'program', label: 'BridgeBlitz', position: 4,
    data: {
      name: 'BridgeBlitz',
      url: 'https://www.bridgeblitz.com/',
      logo: 'Bridge/BridgeBlitz_Logo.avif',
      logo_alt: 'BridgeBlitz logo',
      intro: 'Bridge taught me how to think. As a mentor and instructor at BridgeBlitz, I’m making sure more students get that same chance.',
      stats: [
        { value: '500+', label: 'Students reached' },
        { value: '5+', label: 'Sessions conducted' },
        { value: '3+', label: 'Schools partnered' },
        { value: '20,000+', label: 'Total outreach' },
      ],
      button_label: 'Visit BridgeBlitz',
      media_heading: 'BridgeBlitz in action',
      media_sub: 'Bridge Bootcamp at DAIS · online introductory sessions',
      videos: [
        { src: 'images/bridgeblitz/video/dais-bootcamp-1.mp4', poster: 'images/bridgeblitz/video/dais-bootcamp-1-poster.jpg', caption: 'Bridge Bootcamp @ DAIS' },
        { src: 'images/bridgeblitz/video/dais-bootcamp-2.mp4', poster: 'images/bridgeblitz/video/dais-bootcamp-2-poster.jpg', caption: 'Bridge Bootcamp @ DAIS' },
      ],
      photos: [
        { image: 'images/bridgeblitz/drive/dais-bootcamp-1.jpg', size: 'big', caption: 'Bridge Bootcamp @ DAIS' },
        { image: 'images/bridgeblitz/drive/dais-bootcamp-2.jpg', size: '', caption: 'Bridge Bootcamp @ DAIS' },
        { image: 'images/bridgeblitz/drive/dais-bootcamp-3.jpg', size: '', caption: 'Bridge Bootcamp @ DAIS' },
        { image: 'images/bridgeblitz/drive/dais-bootcamp-4.jpg', size: '', caption: 'Bridge Bootcamp @ DAIS' },
        { image: 'images/bridgeblitz/drive/dais-bootcamp-5.jpg', size: '', caption: 'Bridge Bootcamp @ DAIS' },
        { image: 'images/bridgeblitz/drive/dais-bootcamp-6.jpg', size: 'wide', caption: 'Bridge Bootcamp @ DAIS' },
        { image: 'images/bridgeblitz/drive/dais-bootcamp-7.jpg', size: '', caption: 'Bridge Bootcamp @ DAIS' },
        { image: 'images/bridgeblitz/drive/dais-bootcamp-8.jpg', size: '', caption: 'Bridge Bootcamp @ DAIS' },
        { image: 'images/bridgeblitz/drive/dais-bootcamp-9.jpg', size: 'big', caption: 'Bridge Bootcamp @ DAIS' },
        { image: 'images/bridgeblitz/drive/online-intro-session-1.jpg', size: '', caption: 'Online introductory session to bridge' },
        { image: 'images/bridgeblitz/drive/online-intro-session-2.jpg', size: '', caption: 'Online introductory session to bridge' },
      ],
    },
  },
  {
    id: 'bridge.club', page: 'bridge', type: 'club', label: 'BIS Bridge Club', position: 5,
    data: {
      card_name: 'Bridge Club',
      card_school: 'Bombay International School',
      card_est: 'Est. 2024 · Mumbai',
      card_suit: 'clubs',
      heading: 'Bridge Club — Bombay International School',
      body: 'I founded the Bridge Club at BIS, where I applied the findings of my research paper <a href="/research-work" style="color:var(--maroon);">‘Bridge as a Model of Economic Behaviour’</a> in designing the pedagogy.',
      stats: [
        { value: '8', label: 'Students trained' },
        { value: '2024', label: 'Founded' },
      ],
    },
  },
  {
    id: 'bridge.gallery', page: 'bridge', type: 'tournaments', label: 'At the Table — tournament photos', position: 6,
    data: {
      heading: 'At the Table',
      subheading: 'Tournament photos',
      events: [
        {
          key: 'hefei', chip_label: 'Hefei 2026', title: '9th World Youth Transnational Championships', subtitle: 'Hefei, China · August 2026', layout: 'mosaic',
          photos: [
            ['059c7d9e-ba25-4b7b-ab06-28f3cd219cbc.jpg', 'big'], ['1206933a-6f3a-45ca-ad04-ccd92106cf20.jpg'], ['1ca0c86b-24a5-4c27-bac7-845512cd154d.jpg'],
            ['4c53f7a3-319a-4be0-bddb-741b54d968a3.jpg'], ['58f9761a-c835-4a1a-9d1e-73035328c7f6.jpg'], ['714c99be-b12f-4708-91ca-b185c7b50949.jpg', 'wide'],
            ['845bdd19-ca8e-4a4e-9037-1a3f6bb3da93.jpg'], ['0b9f6908-7b1c-4393-9b66-f8e18f1d9d88.jpg'], ['8beb367d-6af9-43f0-8a72-ec2c7fa47634.jpg', 'big'],
            ['a3c3c2d9-3a8f-40ba-8d8f-949f9b357700.jpg'], ['a71c4aed-d8b0-4d52-b386-6c1fea5eb3e0.jpg'], ['cd26ed2e-9857-499d-a7e7-be265df48d67.jpg'],
            ['d8bb3e52-361b-4d2c-aaa7-35f4beec554b.jpg'],
          ].map(([f, size]) => ({ image: HEFEI + f, size: size || '', caption: '' })),
        },
        {
          key: 'nationals', chip_label: 'Junior Nationals 2025', title: 'Junior National Championships', subtitle: 'Bridge Federation of India · March & December 2025', layout: 'grid',
          photos: [
            { image: NATS + 'junior-nationals-dec-2025-a.jpg', size: 'tall', caption: 'Junior Nationals, December 2025 — 2nd place' },
            { image: NATS + 'junior-nationals-dec-2025-b.jpg', size: '', caption: 'Junior Nationals, December 2025 — 2nd place' },
            { image: NATS + 'junior-nationals-mar-2025-1st-mp-pairs.jpg', size: '', caption: 'Junior Nationals, March 2025 — 1st place, MP Pairs' },
            { image: NATS + 'junior-nationals-mar-2025-3rd-imp-pairs.jpg', size: '', caption: 'Junior Nationals, March 2025 — 3rd place, IMP Pairs' },
            { image: NATS + 'junior-nationals-mar-2025-3rd-teams.jpg', size: '', caption: 'Junior Nationals, March 2025 — 3rd place, Teams' },
          ],
        },
        {
          key: 'italy', chip_label: 'Salsomaggiore 2025', title: '19th World Youth Team Championships', subtitle: 'Salsomaggiore, Italy · July 2025', layout: 'grid',
          photos: ['7d8821b0-d2f6-4ddd-9ea0-072ee794ab24.jpg', '9feff1ae-f78e-4179-bffb-bd2965e7e76f.jpg', 'c7ea9887-e9d8-4828-baa2-64436d1c4a6a.jpg']
            .map((f) => ({ image: ITALY + f, size: '', caption: '' })),
        },
        {
          key: 'poland', chip_label: 'Wrocław 2024', title: '8th World Youth Transnational Championships', subtitle: 'Wrocław, Poland · July 2024', layout: 'grid',
          photos: [
            ['wroclaw-2024-1.jpg', 'Team BridgeBlitz, U-16 category'], ['wroclaw-2024-2.jpg', 'Team BridgeBlitz, U-16 category'], ['wroclaw-2024-3.jpg', 'Team BridgeBlitz, U-16 category'],
            ['wroclaw-2024-4.jpg', 'Team BridgeBlitz'], ['wroclaw-2024-5.jpg', 'My partner & I at the bridge table'], ['wroclaw-2024-6.jpg', 'My partner & I at the bridge table'],
          ].map(([f, caption]) => ({ image: POLAND + f, size: '', caption })),
        },
      ],
    },
  },

  /* ---------------- research ---------------- */
  {
    id: 'research.hero', page: 'research', type: 'page_hero', label: 'Page heading', position: 1,
    data: {
      title: 'Research Work',
      subtitle: 'Two published papers — one on what bridge reveals about economic behaviour, one on technology for people who are visually impaired.',
      style: 'padding-bottom:30px;',
    },
  },
  {
    id: 'research.paper1', page: 'research', type: 'paper', label: 'Paper 1', position: 2,
    data: {
      style: 'padding-top:20px;',
      reader_id: 'read-paper1',
      label: 'Paper 1',
      title: 'Bridge as a Model for Economic Behaviour',
      meta: [
        { label: 'Published in', value: 'Curieux Journal (page 490)' },
        { label: 'Supervised by', value: 'a Labor Economist professor' },
      ],
      abstract: 'This paper analyses contract bridge as a structured environment that naturally embeds core concepts from microeconomics, game theory, and behavioural economics. The game of Bridge provides a laboratory for studying signalling, information asymmetry, bargaining, risk optimisation, belief updating, strategic commitment, and behavioural deviations from rationality. Through detailed examination of bidding and play decisions, the paper maps specific bridge actions to economic theories and identifies real-world scenarios which include auctions, negotiation breakdowns, pre-emptive market entry, and investment decision-making, that mirror these dynamics. The goal is twofold: (i) to illustrate how foundational economic concepts operate organically within the rules of bridge, and (ii) to demonstrate how gameplay is reflected in strategic structures that appear in real economic and organisational settings. This analysis furthers the understanding that bridge is not merely a card game but a microcosm of decision-making under uncertainty, providing rich pedagogical and analytical value.',
      pdf: 'docs/bridge-economic-behaviour.pdf',
      read_label: 'Read the paper',
      reader_meta: 'Gia Gupta · Curieux Journal, pp. 490–507',
      original_url: PAPER1_ORIG,
      original_label: 'View in Curieux Journal',
      cover: 'images/research/paper1-cover.jpg',
      journal: 'Curieux Journal',
      cover_note: 'PDF · 18 pages · opens here',
    },
  },
  {
    id: 'research.showcase', page: 'research', type: 'showcase', label: 'Sigma Xi showcase', position: 3,
    data: {
      logo: 'images/logos/sigmaxi.png',
      logo_alt: 'Sigma Xi',
      eyebrow: 'Sigma Xi Showcase',
      heading: 'Presented at the Sigma Xi Student Research Conference 2026',
      body: 'Presented “Bridge as a Model for Economic Behaviour” at Sigma Xi, The Scientific Research Honor Society’s annual Student Research Conference.',
      note: 'Sigma Xi, The Scientific Research Honor Society is a non-profit honor society for scientists and engineers. Sigma Xi was founded at Cornell University by a junior faculty member and a small group of graduate students in 1886 and is one of the oldest honor societies.',
      button_label: 'View my project dashboard',
      button_url: 'https://events.projectboard.world/srs2026/project/225904',
      video_url: 'https://youtu.be/wL1A8N0r3As',
      video_title: 'Sigma Xi video submission — Bridge as a Model for Economic Behaviour',
    },
  },
  {
    id: 'research.paper2', page: 'research', type: 'paper', label: 'Paper 2', position: 4,
    data: {
      style: '',
      reader_id: 'read-paper2',
      label: 'Paper 2',
      title: 'Advances in Substitutive Technologies for Supporting Visually Impaired Individuals',
      meta: [
        { label: 'Published in', value: 'Oxford Journal of Student Scholarship (OJSS), Vol. 9 Issue 2, July 2026' },
        { label: 'Mentor', value: 'IIT Bombay PhD Scholar' },
      ],
      abstract: 'Visual impairment is a significant public health issue, with over 253 million people in the world affected. These individuals face major limitations on their independence, mobility and daily social functioning. The evolution of assistive technology (AT) for blind and low vision (BLV) individuals has progressed from the basic devices like a white cane and braille reader, to more intelligent and technologically advanced wearable systems and multimodal sensor-fusion devices. The objective of this review is to critically compare commercially available assistive devices, experimental research-based assistive systems and the new hybrid technologies for BLV individuals. By evaluating these three categories, the review aims to identify their respective strengths, limitations, and future research opportunities for improving accessibility, usability, and independent living. This paper evaluates the AT landscape which consists of 3 major segments: commercial devices, experimental research systems and hybrid technologies. While traditional methods are reliable and cost effective, they do not provide environmental information or physical access. Research based systems in turn have demonstrated improved spatial navigational skills, object recognition, better contextual understanding and also demonstrated greater abilities in the area of haptic feedback. Experimental algorithms use commercial consumer electronic devices that give rise to hybrid systems that are less costly, more resilient, scalable and less cognitively demanding. The comparative study of the existing technologies reveals a high degree of accuracy, latency and contextual sensitivity, yet the technology is still not affordable, accessible and ready to be deployed. The review reflects the latest developments in clinical and laboratory research and highlights the role of user-centered and cost-effective assistive ecosystems integrated and working together. Moving forward, further developments in sensor fusion, wearable technology, and adaptive AI systems are expected to bring about improved autonomy and quality of life for BLV individuals in the future.',
      pdf: 'docs/substitutive-technologies.pdf',
      read_label: 'Read the paper',
      reader_meta: 'Gia Gupta · Oxford Journal of Student Scholarship, Vol. 9 Issue 2, July 2026',
      original_url: PAPER2_ORIG,
      original_label: 'View on OJSS',
      cover: 'images/research/paper2-cover.jpg',
      journal: 'Oxford Journal of Student Scholarship',
      cover_note: 'PDF · 18 pages · opens here',
    },
  },

  /* ---------------- percepta ---------------- */
  {
    id: 'percepta.hero', page: 'percepta', type: 'page_hero', label: 'Page heading', position: 1,
    data: {
      title: 'Percepta',
      subtitle: 'An AI-powered wearable pin that delivers real-time object, colour, and hazard detection for visually impaired individuals.',
      style: 'padding-bottom:40px;',
    },
  },
  {
    id: 'percepta.problem', page: 'percepta', type: 'text_block', label: 'The problem & the solution', position: 2,
    data: {
      heading: 'The Problem & The Solution',
      body: [
        'Over 2.2 billion people worldwide live with some form of vision impairment. While screen readers and navigation apps have made digital content more accessible, real-time environmental awareness — knowing what’s around you, right now — remains a gap.',
        'Percepta is a magnetic chest pin that uses a YOLO-based computer vision system to deliver real-time object, colour, and hazard detection directly to the wearer. I conceptualised and built the prototype, achieving sub-200ms detection latency, before pitching it to Lenskart co-founders Peyush Bansal and Amit Chaudhary. Their R&amp;D team adopted the project, and together we’ve reduced production cost by 75% and latency by 25%.',
        'The device is currently undergoing user testing with NGOs, and a patent filing is in process.',
      ].join('\n\n'),
    },
  },
  {
    id: 'percepta.diagram', page: 'percepta', type: 'image_banner', label: 'How it works (image)', position: 3,
    data: {
      image: 'images/percepta-pitch.jpg',
      image_alt: 'How Percepta works: environment capture, real-time processing, safety filtering and natural feedback',
    },
  },
  {
    id: 'percepta.details', page: 'percepta', type: 'details', label: 'Technical details', position: 4,
    data: {
      heading: 'Technical Details',
      items: [
        { term: 'Started', value: 'November 2025' },
        { term: 'Status', value: 'Ongoing — user testing + patent filing' },
        { term: 'Detection latency', value: '<200 ms real-time' },
        { term: 'Cost reduction', value: '75% (with Lenskart)' },
        { term: 'Latency reduction', value: '25% (with Lenskart)' },
        { term: 'Tech', value: 'YOLO-based computer vision, magnetic chest pin form factor' },
      ],
    },
  },
  {
    id: 'percepta.partner', page: 'percepta', type: 'feature', label: 'Lenskart partnership', position: 5,
    data: {
      image: 'images/logos/lenskart.svg',
      image_alt: 'Lenskart',
      heading: 'Lenskart Partnership',
      body: 'After pitching directly to Lenskart co-founders Peyush Bansal (CEO) and Amit Chaudhary (COO), Percepta was adopted by the company’s R&amp;D team. I conduct weekly development calls with their engineers. During a two-week on-site internship, we reduced production cost by 75% and detection latency by 25%. A patent filing is currently in process.',
      stats: [
        { value: '75%', label: 'Lower production cost' },
        { value: '25%', label: 'Lower latency' },
      ],
      button_label: '',
      button_url: '',
    },
  },
  {
    id: 'percepta.award', page: 'percepta', type: 'award', label: 'Blue Ocean recognition', position: 6,
    data: {
      badge: 'TOP 1% GLOBALLY · 2026',
      heading: 'Recognized in the Blue Ocean Strategy Top 250 out of 25,000 entries',
      body: 'Percepta was selected in the Top 250 globally (Top 1%) in the 2026 Blue Ocean Strategy Competition for its innovative approach to assistive technology.',
      button_label: 'Watch on YouTube',
      video_url: 'https://youtu.be/Fjjx_R_coxU',
      video_title: 'Percepta — Blue Ocean Strategy Competition pitch',
    },
  },
  {
    id: 'percepta.ngo', page: 'percepta', type: 'callout', label: 'NGO collaboration', position: 7,
    data: {
      heading: 'NGO Collaboration',
      intro: 'Percepta is being user-tested with visually impaired people through partner NGOs, so the people it is built for shape every iteration.',
      card_heading: 'Working with visually impaired people?',
      card_body: 'I’m looking for more NGO partners to test Percepta with. If your organisation would like to take part, I’d love to hear from you.',
      button_label: 'Get in touch',
      button_url: '/contact',
    },
  },

  /* ---------------- work experience ---------------- */
  {
    id: 'work.hero', page: 'work', type: 'work_hero', label: 'Page heading & summary', position: 1,
    data: {
      title: 'Work Experience',
      subtitle: 'Internships and professional roles across AI/ML, fintech, and healthcare.',
      summary: [
        { value: '3', label: 'internships' },
        { value: '3', label: 'industries' },
        { value: '75%', label: 'cost cut at Lenskart' },
        { value: 'CREST Gold', label: 'at BharatNXT' },
      ],
    },
  },
  {
    id: 'work.timeline', page: 'work', type: 'timeline', label: 'Experience timeline', position: 2,
    data: {
      categories: [
        { key: 'ai', label: 'AI / ML' },
        { key: 'fintech', label: 'Fintech' },
        { key: 'health', label: 'Healthcare' },
      ],
      items: [
        {
          company: 'Lenskart', role: 'Product Development Partner & AI/ML Intern', logo: 'images/logos/lenskart.svg',
          date: 'Jan – Jul 2026', duration: '7 months', location: 'Delhi', filters: 'ai',
          tags: 'AI / ML, Computer vision, Product',
          about: 'India’s largest eyewear retailer, valued at over $4 billion, with 2,000+ stores globally.',
          metrics: [
            { value: '75%', label: 'lower production cost' },
            { value: '25%', label: 'lower latency' },
            { value: '<200 ms', label: 'real-time detection' },
            { value: 'CEO + COO', label: 'pitched directly to the co-founders' },
          ],
          bullets: [
            'Building Percepta, an AI vision assistive pin for the visually impaired, in collaboration with Lenskart’s R&D team, after pitching directly to co-founders Peyush Bansal (CEO) and Amit Chaudhary (COO)',
            'Conducting weekly development calls with Lenskart’s engineering team; patent filing in process',
            'Designing and iterating on a YOLO-based computer vision system embedded in a magnetic chest pin delivering real-time object, colour, and hazard detection',
            '2-week on-site internship with the R&D team; reduced production cost by 75% and latency by 25%',
          ].join('\n'),
          button_label: 'See Percepta', button_url: '/percepta', expanded: true,
        },
        {
          company: 'BharatNXT', role: 'Fintech Intern', logo: 'images/logos/bharatnxt.png',
          date: 'Dec 2025', duration: '1 month', location: 'Mumbai', filters: 'ai fintech',
          tags: 'Fintech, AI / ML, RAG, Compliance',
          about: 'An Indian B2B fintech platform enabling MSMEs to make vendor payments, rent, utility bills, and GST using a credit card.',
          metrics: [
            { value: '0%', label: 'hallucination on numerical claims' },
            { value: 'RAG', label: 'Credit Coach AI assistant' },
            { value: 'CREST Gold', label: '75+ hours of documented work' },
          ],
          bullets: [
            'Built a Credit Coach AI Assistant using a RAG architecture that retrieves personalised credit data and generates grounded financial guidance with 0% hallucination on numerical claims',
            'Designed a privacy-preserving system architecture ensuring DPDP Act and RBI compliance; implemented categorical human escalation routing all fraud cases to human agents',
            'Awarded CREST Gold (75+ hours of documented research, development, and testing)',
          ].join('\n'),
          button_label: '', button_url: '', expanded: false,
        },
        {
          company: 'Masina Hospital', role: 'Lab Intern, Masina Hospital Pathology Lab', logo: '',
          date: 'Dec 2024', duration: 'Observership', location: 'Mumbai', filters: 'health',
          tags: 'Healthcare, Pathology, Microbiology',
          about: 'One of Mumbai’s oldest charitable and leading multi-speciality hospitals.',
          metrics: [{ value: '2', label: 'departments: pathology & microbiology' }],
          bullets: 'Completed observership across pathology and microbiology departments; studied diagnostic reports across multiple medical categories under supervising pathologists',
          button_label: '', button_url: '', expanded: false,
        },
      ],
    },
  },

  /* ---------------- contact ---------------- */
  {
    id: 'contact.main', page: 'contact', type: 'contact', label: 'Contact details', position: 1,
    data: {
      title: 'Contact',
      subtitle: 'I’d love to hear from you — about bridge, research, Percepta, or the podcast.',
      cards: [
        { label: 'Email', value: 'giagupta.2007@gmail.com', url: 'mailto:giagupta.2007@gmail.com', icon: 'email' },
        { label: 'LinkedIn', value: 'linkedin.com/in/giagupta1', url: 'https://www.linkedin.com/in/giagupta1/', icon: 'linkedin' },
        { label: 'GitHub', value: 'github.com/giagupta22', url: 'https://github.com/giagupta22', icon: 'github' },
        { label: 'Instagram', value: '@bridgetosuccess.podcast', url: 'https://www.instagram.com/bridgetosuccess.podcast/', icon: 'instagram' },
      ],
    },
  },
];
