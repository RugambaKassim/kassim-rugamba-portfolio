export async function seedContent(db) {
  const now = new Date().toISOString();
  const P = (value) => JSON.stringify(value ?? []);

  db.prepare(
    `INSERT INTO profile (id, name, headline, intro, bio1, bio2, bio3, bio4, bio5, ambition, email, linkedin, researchgate, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'Kassim Rugamba',
    'Researcher, entrepreneur, student leader and writer.',
    'I study Applied Sciences and Business at Mohammed VI Polytechnic University. My work explores the connections between scientific research, artificial intelligence, entrepreneurship and sustainable development.\n\nI contribute to water treatment research, lead sustainability initiatives and write about how technology shapes human decisions.',
    'I am Kassim Rugamba, an Applied Sciences and Business undergraduate at Mohammed VI Polytechnic University, with an intended specialization in Chemical and Materials Engineering.',
    'Alongside my scientific education, I pursue Business Administration at the University of the People.',
    'My experiences as a teaching assistant, researcher, student leader and entrepreneur have shaped my understanding of education, innovation and responsibility.',
    'I am a Jim Leech Mastercard Foundation Fellow, an Aspire Leaders Program graduate and Campus Ambassador, a World Literacy Foundation Youth Ambassador, and Vice President of the SASE Student Board.',
    'Through scientific research, entrepreneurship and community initiatives, I explore how knowledge can be transformed into practical solutions.',
    'Beyond academics, I enjoy writing, playing football, mentoring young people and engaging in conversations that challenge how I understand the world.',
    'kassim.rugamba@um6p.ma',
    'https://www.linkedin.com/in/kassim-rugamba-14298240b/',
    'https://www.researchgate.net/publication/415028953_From_Pressure_to_Choice_Youth_Decision-Making_in_Africa_in_the_Age_of_Generative_AI',
    now
  );

  const setting = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  const settings = {
    site_title: 'Kassim Rugamba',
    site_description:
      'Kassim Rugamba is an undergraduate researcher, entrepreneur and writer exploring chemical engineering, artificial intelligence, sustainable development and human potential.',
    hero_label: 'APPLIED SCIENCES & BUSINESS · UM6P',
    contact_intro:
      "I am interested in research collaborations, entrepreneurial opportunities, internships, international fellowships and conversations that challenge how we understand the world.\n\nWhether you are a researcher, student, entrepreneur or someone passionate about creating positive change, I would be happy to hear from you.",
    footer_tagline: 'Science. Ideas. Innovation. Humanity.',
    accent_color: '#762B3B',
    forest_color: '#174C42',
    gold_color: '#B28A50',
    projects_intro:
      'A collection of initiatives exploring sustainability, healthcare, agriculture, technology and youth empowerment.',
  };
  for (const [key, value] of Object.entries(settings)) await setting.run(key, value);

  const education = db.prepare(
    `INSERT INTO education (institution, degree, period, description, bullets, sort_order, published, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
  );
  await education.run(
    'Mohammed VI Polytechnic University',
    'Applied Sciences and Business',
    '2025 – Present',
    'School of Applied Sciences and Engineering. Full Scholarship Recipient. Intended specialization in Chemical and Materials Engineering.',
    P([
      'Undergraduate scientific research.',
      'Student leadership and entrepreneurship.',
      'Relevant coursework includes chemistry, biology, physics, numerical methods, statistics, optimization, computing, economics and mathematical analysis.',
    ]),
    0,
    now,
    now
  );
  await education.run(
    'University of the People',
    'Business Administration',
    '2025 – Present',
    'Academic interests include corporate finance, business management, marketing, investment analysis, accounting and entrepreneurship.',
    P([]),
    1,
    now,
    now
  );
  await education.run(
    'École des Sciences Byimana',
    'Mathematics, Chemistry and Biology',
    '2021 – 2024',
    'Participated in mathematics competitions, scientific projects, environmental leadership, debate and extracurricular activities.',
    P([]),
    2,
    now,
    now
  );

  const experience = db.prepare(
    `INSERT INTO experience (role, organization, period, summary, bullets, sort_order, published, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
  );
  await experience.run(
    'Teaching Assistant and Youth Mentor',
    'IEE Rwanda',
    '2024–2025',
    'Supported secondary school students through academic instruction, mentorship, examination preparation and personal development.',
    P([
      'Academic revision and subject support.',
      'Student mentorship.',
      'Examination preparation.',
      'Independent learning strategies.',
      'Educational guidance.',
      'University preparation.',
      'Academic progress reporting.',
    ]),
    0,
    now,
    now
  );
  await experience.run(
    'Community-Based Internship',
    'UM6P Social Experience Program',
    '',
    'Participated in community-focused initiatives involving teamwork, responsible leadership, social impact and civic engagement.',
    P([]),
    1,
    now,
    now
  );

  const project = db.prepare(
    `INSERT INTO projects (slug, title, role, category, program, stage, summary, description, features, contribution, cover_art, featured, status, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)`
  );
  await project.run(
    'greenconnect-um6p',
    'GreenConnect UM6P',
    'Project Lead',
    'Sustainability and Digital Innovation',
    'UM6P Sustainable Development Fund',
    'Funded initiative under development',
    'A university-supported sustainability initiative designed to encourage and recognize student participation in environmental activities.',
    'GreenConnect UM6P is a university-supported sustainability initiative designed to encourage and recognize student participation in environmental activities.\n\nThe proposed platform allows students to record their environmental contributions through QR check-ins and receive recognition through Green Points, digital badges and certificates. The project was selected for support through the UM6P Sustainable Development Fund.',
    P([
      'QR-code attendance.',
      'Green Points.',
      'Digital badges.',
      'Participation certificates.',
      'Interactive sustainability map.',
      'Environmental activity calendar.',
      'Student recognition.',
      'Sustainability challenges.',
      'Administrative dashboard.',
      'Participation analytics.',
    ]),
    "I developed the project concept, prepared the proposal, designed the participation system and coordinated implementation discussions with the university's Sustainable Development Office.",
    'greenconnect',
    1,
    0,
    now,
    now
  );
  await project.run(
    'safe-mama-africa',
    'Safe Mama Africa',
    'Project Lead',
    'Artificial Intelligence and Maternal Healthcare',
    'UM6P Explorer in collaboration with MIT Sandbox',
    'Early-stage development',
    'A digital maternal healthcare initiative exploring how accessible communication technologies and artificial intelligence can improve postpartum follow-up.',
    'Safe Mama Africa is a digital maternal healthcare initiative exploring how accessible communication technologies and artificial intelligence can improve postpartum follow-up.\n\nMothers respond to questionnaires through SMS or WhatsApp. Healthcare professionals review the responses through a centralized dashboard, supported by AI-assisted prioritization. Healthcare professionals retain responsibility for clinical decisions.',
    P([
      'Postpartum follow-up.',
      'SMS and WhatsApp communication.',
      'Healthcare worker dashboard.',
      'AI-assisted prioritization.',
      'Response monitoring.',
      'Follow-up scheduling.',
      'Administrative management.',
    ]),
    "I lead project development, coordinate team activities, communicate with mentors and contribute to defining the platform's functionality and user experience.",
    'safe-mama',
    1,
    1,
    now,
    now
  );
  await project.run(
    'agrisimu',
    'AgriSimu',
    'Co-founder and Project Lead',
    'Agricultural Technology and Simulation',
    'Agri-Food Tech Incubator',
    'Concept and prototype development',
    'An agricultural simulation initiative designed to help greenhouse farmers evaluate irrigation strategies, resource consumption and climate-related challenges.',
    "AgriSimu is an agricultural simulation initiative designed to help greenhouse farmers evaluate irrigation strategies, resource consumption and climate-related challenges. Its initial focus is greenhouse tomato production in Morocco's Souss-Massa region.",
    P([
      'Irrigation simulation.',
      'Water consumption estimation.',
      'Agricultural digital twins.',
      'Energy consumption analysis.',
      'Crop stress visualization.',
      'Heatwave scenarios.',
      'Agricultural decision support.',
    ]),
    'I co-founded AgriSimu, coordinated the team, contributed to the simulation concept and represented the initiative during the Agri-Food Tech Incubator selection process.',
    'agrisimu',
    0,
    2,
    now,
    now
  );
  await project.run(
    'bridge-to-strength',
    'Bridge to Strength: Youth Empowerment Lab',
    'Founder and Project Lead',
    'Social Entrepreneurship and Youth Empowerment',
    'Bridge to Strength',
    'Community initiative',
    'A community initiative supporting young people through practical education, literacy activities, leadership development and community-based projects.',
    'Bridge to Strength is a community initiative supporting young people through practical education, literacy activities, leadership development and community-based projects.',
    P([
      'Literacy workshops.',
      'Storytelling.',
      'Leadership development.',
      'Practical skills training.',
      'Youth-led community projects.',
      'Environmental awareness.',
      'Clean-cooking education.',
      'Sustainable household energy.',
    ]),
    'I founded the initiative, coordinated workshops, mobilized resources and led a community clean-cooking pilot.',
    'bridge',
    0,
    3,
    now,
    now
  );

  const research = db.prepare(
    `INSERT INTO research (slug, title, role, organization, year, type, summary, contributions, external_url, featured, status, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)`
  );
  await research.run(
    'from-pressure-to-choice',
    'From Pressure to Choice: Youth Decision-Making in Africa in the Age of Generative AI',
    'Author and Research Coordinator',
    '',
    '2026',
    'Research Preprint',
    'This conceptual research examines how generative artificial intelligence influences educational, professional and personal decision-making among young Africans. The research explores AI literacy, mentorship, socioeconomic conditions, digital accessibility and individual agency.',
    P([
      'Literature review.',
      'Conceptual framework development.',
      'Six research propositions.',
      'Scientific writing.',
      'Research coordination.',
    ]),
    'https://www.researchgate.net/publication/415028953_From_Pressure_to_Choice_Youth_Decision-Making_in_Africa_in_the_Age_of_Generative_AI',
    1,
    0,
    now,
    now
  );
  await research.run(
    'sustainable-water-treatment',
    'Sustainable Water Treatment',
    'Undergraduate Research Contributor',
    'UM6P',
    '',
    'Undergraduate Research',
    'Contributed to scientific research investigating sustainable water treatment through biochar adsorption and solar ultraviolet treatment.',
    P([
      'Research data analysis.',
      'Scientific calculation verification.',
      'Mathematical equation checking.',
      'Interpretation of research findings.',
      'Collaborative research.',
    ]),
    '',
    0,
    1,
    now,
    now
  );
  await research.run(
    'computational-chemical-reaction-modeling',
    'Computational Chemical Reaction Modeling',
    'Academic Computational Project',
    '',
    '',
    'Computational Research',
    'Exploring chemical reaction kinetics through mathematical modeling, numerical simulation and scientific programming. Topics include differential equations, numerical integration, concentration profiles, mass conservation and reaction parameters.',
    P([
      'Differential equations.',
      'Numerical integration.',
      'Concentration profiles.',
      'Mass conservation.',
      'Reaction parameters.',
      'Tools: Python, Google Colab and Jupyter Notebook.',
    ]),
    '',
    0,
    2,
    now,
    now
  );

  const book = db.prepare(
    `INSERT INTO books (slug, title, subtitle, author, description, cover_color, accent_color, motif, status, allow_download, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, 'Kassim Rugamba', ?, ?, ?, ?, 'draft', 0, ?, ?, ?)`
  );
  await book.run(
    'democracy-beneath-the-baobab',
    'Democracy Beneath the Baobab',
    "Reimagining Africa's Future Through Its Own Roots",
    'An essay on democracy, culture and the future of Africa.',
    '#762B3B',
    '#D8B36A',
    'baobab',
    0,
    now,
    now
  );
  await book.run(
    'beyond-the-dry-tap',
    'Beyond the Dry Tap',
    'Morocco’s Water Challenge Through One Health',
    'An essay on water, health and shared responsibility.',
    '#174A6E',
    '#D8B36A',
    'waves',
    1,
    now,
    now
  );
  await book.run(
    'the-illusion-of-ai-choice',
    'The Illusion of AI Choice',
    'Who Gets to Shape Africa’s Career Futures?',
    'An essay on artificial intelligence, opportunity and agency.',
    '#2D2140',
    '#C9CED6',
    'branches',
    2,
    now,
    now
  );

  const certificate = db.prepare(
    `INSERT INTO certificates (title, institution, awarded_date, credential_id, verify_url, verify_public, category, is_public, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
  );
  const certificates = [
    ['Supervised and Unsupervised Learning', 'MIT Open Learning', '2026-12-11', '058d693b-0d4e-4cb9-9f45-688df72eaebf', '', 0, 'Artificial Intelligence'],
    ['Foundations of Data Analytics and Machine Learning', 'MIT Open Learning', '2026-12-05', '9d1b7675-11b8-4e84-a435-21072fe47b8c', '', 0, 'Data Science'],
    ['Python Coding, Part 1', 'MIT Open Learning', '2026-06-18', 'c90c2fc7-dbb7-4d15-97b9-d7cc9611096d', '', 0, 'Programming'],
    ['AI and Sustainability: Energy', 'MIT Open Learning', '', '', '', 0, 'Sustainability'],
    ['Introduction to Universal AI', 'MIT Open Learning', '', '', '', 0, 'Artificial Intelligence'],
    ['AI Prompt Engineering', 'One Million Prompters', '', '', '', 0, 'Artificial Intelligence'],
    ['Aspire Leaders Program', 'Aspire Institute', '', '', '', 0, 'Leadership'],
    ['Youth Ambassador Program', 'World Literacy Foundation', '2026-09-06', '', '', 0, 'Sustainability'],
    ['Global Youth Climate Training', 'Global Youth Coalition', '2026-10-19', '04e2aa54-e1ac-4541-8b48-d03ce86280f9', '', 0, 'Sustainability'],
    ['Community-Based Internship', 'UM6P', '', '', '', 0, 'Leadership'],
    ['Leadership Coursework', 'Georgetown University', '', '', '', 0, 'Leadership'],
    ['English C1 Advanced', 'EF SET', '2026-10-27', '', 'https://cert.efset.org/hTHSTK', 0, 'Languages'],
    ['International Youth Math Challenge — Silver Honour', 'IYMC', '', '', '', 0, 'Academic Recognition'],
  ];
  for (const [index,row] of certificates.entries()) await certificate.run(...row, index, now, now);

  const leadership = db.prepare(
    `INSERT INTO leadership (role, organization, period, description, bullets, sort_order, published, created_at, updated_at)
     VALUES (?, ?, '', '', '[]', ?, 1, ?, ?)`
  );
  const positions = [
    ['Fellow', 'Jim Leech Mastercard Foundation Fellowship on Entrepreneurship, Queen’s University'],
    ['Entrepreneurship Program Participant', 'UM6P Explorer × MIT Sandbox'],
    ['Vice President', 'SASE Student Board'],
    ['Campus Ambassador', 'Aspire Institute'],
    ['Graduate', 'Aspire Leaders Program'],
    ['Youth Ambassador', 'World Literacy Foundation'],
    ['Selected Member', 'Global Green Challenger'],
    ['International Delegate', 'Istanbul International Model United Nations'],
    ['Champion', 'United People Global'],
    ['Former International Student Representative', 'UM6P'],
    ['Project Lead', 'UM6P Sustainable Development Fund'],
    ['Community Service', 'Hope Shine Rwanda'],
    ['Community Service', 'United Global Community'],
  ];
  for (const [index,[role,org]] of positions.entries()) await leadership.run(role, org, index, now, now);

  const award = db.prepare(
    'INSERT INTO awards (title, description, sort_order, published, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)'
  );
  const awards = [
    ['Full Scholarship', 'Mohammed VI Polytechnic University.'],
    ['International Youth Math Challenge — Silver Honour', 'Academic recognition in mathematics.'],
    ['Sustainable Development Fund Selection', 'Selection for support through the UM6P Sustainable Development Fund.'],
    ['GreenConnect Institutional Funding Recognition', 'Institutional recognition of the GreenConnect UM6P initiative.'],
    ['Youth Empowerment Lab Funding Recognition', 'Recognition of the Bridge to Strength youth initiative.'],
    ['Jim Leech Mastercard Foundation Fellowship', 'Entrepreneurship fellowship at Queen’s University.'],
    ['Aspire Campus Ambassador Selection', 'Selected as a Campus Ambassador for Aspire Institute.'],
    ['World Literacy Foundation Youth Ambassador', 'Youth Ambassador for the World Literacy Foundation.'],
    ['Global Green Challenger Selection', 'Selected member of the Global Green Challenger program.'],
    ['UM6P Explorer Selection', 'Selected for the UM6P Explorer entrepreneurship program.'],
    ['Academic Peer Support Recognition', 'Recognition for peer academic support.'],
    ['Mathematics Competition Participation', 'Participation in mathematics competitions.'],
    ['National Debate Participation', 'Participation in national debate.'],
    ['National Science Project Participation', 'Participation in national science projects.'],
  ];
  for (const [index,[title,description]] of awards.entries()) await award.run(title, description, index, now, now);

  const skill = db.prepare(
    'INSERT INTO skills (category, skills, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  );
  const _skills = [
    ['Programming', 'Python, R, LaTeX'],
    ['Data and AI', 'Data Analysis, Machine Learning, Prompt Engineering'],
    ['Scientific', 'Research, Modeling, Numerical Methods'],
    ['Business', 'Entrepreneurship, Finance, Project Management'],
    ['Communication', 'Public Speaking, Writing, Teaching, Storytelling'],
    ['Leadership', 'Mentorship, Team Management, Negotiation'],
    ['Digital', 'Prototyping, Product Development, Data Visualization'],
  ];
  for (const [index,[category, skills]] of _skills.entries()) await skill.run(category, skills, index, now, now);

  const language = db.prepare(
    'INSERT INTO languages (name, level, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  );
  const _langs = [
    ['Kinyarwanda', 'Native'],
    ['English', 'C1 Advanced'],
    ['Kiswahili', 'Conversational'],
    ['French', 'Basic'],
  ];
  for (const [index,[name, level]] of _langs.entries()) await language.run(name, level, index, now, now);
}
