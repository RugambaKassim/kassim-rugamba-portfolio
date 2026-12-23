import Link from 'next/link';
import Reveal from '@/components/Reveal';
import Icon from '@/components/Icon';
import CvButton from '@/components/CvButton';
import Bookshelf from '@/components/Bookshelf';
import CertificateGallery from '@/components/CertificateGallery';
import Gallery from '@/components/Gallery';
import ContactForm from '@/components/ContactForm';
import ResearchActions from '@/components/ResearchActions';
import {
  getAwards,
  getCertificates,
  getDefaultCv,
  getEducation,
  getExperience,
  getGallery,
  getLanguages,
  getLeadership,
  getProfile,
  getProjects,
  getPublicSettings,
  getPublishedBooks,
  getResearch,
  getSkills,
} from '@/lib/queries';

export const dynamic = 'force-dynamic';

function SectionHead({ number, label, title, intro, light = false, id }) {
  return (
    <div className={`section-head split ${light ? 'is-light' : ''}`}>
      <div>
        <p className="eyebrow"><span>{number}</span> {label}</p>
        <h2 id={id} className="section-title">{title}</h2>
      </div>
      {intro && <p className="section-lead">{intro}</p>}
    </div>
  );
}

function LeaderHead({ entry, index }) {
  return (
    <>
      <span className="leader-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="leader-logo-slot">
        {entry.logo_url ? <img src={entry.logo_url} alt="" className="leader-logo" loading="lazy" /> : <span className="leader-logo-mark" aria-hidden="true">◆</span>}
      </span>
      <span className="leader-text">
        <span className="leader-role">{entry.role}</span>
        <span className="leader-org">{entry.organization}</span>
      </span>
      <span className="leader-period">{entry.period}</span>
    </>
  );
}

export default async function HomePage() {
  const profile = await (await getProfile());
  const settings = await (await getPublicSettings());
  const education = await (await getEducation());
  const experience = await (await getExperience());
  const projects = await (await getProjects());
  const research = await (await getResearch());
  const books = await (await getPublishedBooks());
  const certificates = await (await getCertificates());
  const leadership = await (await getLeadership());
  const awards = await (await getAwards());
  const skills = await (await getSkills());
  const languages = await (await getLanguages());
  const gallery = await (await getGallery());
  const cv = await (await getDefaultCv());
  const cvUrl = cv ? `/api/public/cv?v=${encodeURIComponent(cv.updated_at)}` : null;

  const featuredResearch = research.find((item) => item.featured) || research[0];
  const moreResearch = research.filter((item) => item.id !== featuredResearch?.id);

  return (
    <>
      <section id="home" className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> {settings.hero_label}</p>
            <h1 className="hero-name">
              <span className="hero-name-line line-one">Kassim</span>
              <span className="hero-name-line line-two">Rugamba<span className="hero-dot">.</span></span>
            </h1>
            <p className="hero-subtitle">{profile.headline}</p>
            <div className="hero-intro">
              {profile.introParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <div className="hero-actions">
              <a href="#projects" className="btn btn-primary btn-large">
                Explore My Work <Icon name="arrowUpRight" size={18} />
              </a>
              <CvButton href={cvUrl} email={profile.email} className="btn btn-outline btn-large" label="Download CV" />
            </div>
            <div className="hero-socials" aria-label="Professional links">
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <Icon name="arrowUpRight" size={14} /></a>
              <a href={profile.researchgate} target="_blank" rel="noopener noreferrer">ResearchGate <Icon name="arrowUpRight" size={14} /></a>
              <a href={`mailto:${profile.email}`}>Email</a>
            </div>
          </div>

          <div className="hero-visual">
            <figure className="portrait-frame">
              <span className="portrait-offset" aria-hidden="true" />
              {profile.portrait ? (
                <img src={profile.portrait} alt="Portrait of Kassim Rugamba" className="portrait-photo" fetchPriority="high" />
              ) : (
                <div className="portrait-monogram" role="img" aria-label="KR monogram for Kassim Rugamba">
                  <span className="pm-top">Kassim Rugamba</span>
                  <span className="pm-kr">KR<span>.</span></span>
                  <span className="pm-line" />
                  <span className="pm-words">Researcher<br />Entrepreneur<br />Leader<br />Writer</span>
                  <span className="pm-bottom">Applied Sciences &amp; Business · UM6P</span>
                </div>
              )}
              <figcaption>
                <span>Kassim Rugamba</span>
                <span>Researcher · Entrepreneur · Leader · Writer</span>
              </figcaption>
            </figure>
            <div className="hero-dimensions" aria-label="Four dimensions of my work">
              <span><em>01</em> Scientist</span>
              <span><em>02</em> Entrepreneur</span>
              <span><em>03</em> Leader</span>
              <span><em>04</em> Writer</span>
            </div>
          </div>
        </div>
        <div className="container hero-foot">
          <a href="#about" className="scroll-cue" aria-label="Scroll to About">
            <span className="scroll-cue-text">Scroll to explore</span>
            <span className="scroll-cue-line" aria-hidden="true" />
          </a>
          <span className="hero-foot-note">Science. Ideas. Innovation. Humanity.</span>
        </div>
      </section>

      <section id="about" className="section about">
        <div className="container">
          <Reveal>
            <SectionHead number="01" label="About" title={<>The person behind<br />the work<span className="title-dot">.</span></>} />
          </Reveal>
          <div className="about-grid">
            <Reveal className="about-bio">
              {profile.bioParagraphs.map((paragraph) => <p key={paragraph} className="about-lead">{paragraph}</p>)}
            </Reveal>
            <Reveal className="about-aside" delay={100}>
              <div className="aside-block">
                <p className="aside-label">At a glance</p>
                <ul className="aside-list">
                  <li>Jim Leech Mastercard Foundation Fellow</li>
                  <li>Aspire Leaders Program graduate &amp; Campus Ambassador</li>
                  <li>World Literacy Foundation Youth Ambassador</li>
                  <li>Vice President, SASE Student Board</li>
                </ul>
              </div>
              <blockquote className="about-quote">
                <span className="quote-mark" aria-hidden="true">“</span>
                <p>I explore how knowledge can be transformed into practical solutions.</p>
              </blockquote>
              <div className="aside-block">
                <p className="aside-label">Professional ambition</p>
                <p className="aside-ambition">{profile.ambition}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="education" className="section education-band">
        <div className="container">
          <Reveal>
            <SectionHead number="02" label="Education & Experience" title={<>A foundation in science<br />and business<span className="title-dot">.</span></>} />
          </Reveal>
          <div className="edu-exp-grid">
            <Reveal className="edu-col">
              <p className="column-label">Academic path</p>
              <div className="edu-list">
                {education.map((entry, index) => (
                  <details className="edu-item" key={entry.id} open={index === 0}>
                    <summary>
                      <span className="edu-index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="edu-main">
                        <span className="edu-period">{entry.period}</span>
                        <span className="edu-institution">{entry.institution}</span>
                        <span className="edu-degree">{entry.degree}</span>
                      </span>
                      <span className="toggle-glyph" aria-hidden="true" />
                    </summary>
                    <div className="edu-body">
                      {entry.description && <p>{entry.description}</p>}
                      {entry.bullets.length > 0 && (
                        <ul className="dot-list">
                          {entry.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                        </ul>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </Reveal>
            <Reveal className="exp-col" delay={120}>
              <p className="column-label">Professional experience</p>
              <div className="exp-list">
                {experience.map((entry) => (
                  <article className="exp-item" key={entry.id}>
                    <p className="exp-period">{entry.period || entry.organization}</p>
                    <h3>{entry.role}</h3>
                    {entry.period && <p className="exp-org">{entry.organization}</p>}
                    <p>{entry.summary}</p>
                    {entry.bullets.length > 0 && (
                      <ul className="dot-list">
                        {entry.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                      </ul>
                    )}
                    {entry.certificate_url && (
                      <a href={entry.certificate_url} target="_blank" rel="noopener noreferrer" className="text-link">
                        View internship certificate <Icon name="arrowUpRight" size={15} />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="projects" className="section projects">
        <div className="container">
          <Reveal>
            <SectionHead number="03" label="Projects & Entrepreneurship" title={<>Selected Work<span className="title-dot">.</span></>} intro={settings.projects_intro} />
          </Reveal>
          <div className="project-list">
            {projects.map((project, index) => (
              <Reveal as="article" className={`project-card ${index % 2 === 1 ? 'is-reversed' : ''}`} key={project.id}>
                <Link href={`/projects/${project.slug}`} className="project-media" aria-label={`Open ${project.title} project page`}>
                  <img src={project.cover} alt={project.coverIsUploaded ? `${project.title} project image` : `${project.title} concept illustration`} loading="lazy" />
                  {!project.coverIsUploaded && <span className="concept-tag">Concept illustration</span>}
                  <span className="project-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <span className="project-media-cta" aria-hidden="true">View project <Icon name="arrowUpRight" size={18} /></span>
                </Link>
                <div className="project-info">
                  <p className="project-category">{project.category}</p>
                  <h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3>
                  <p className="project-role">{project.role}{project.program ? ` · ${project.program}` : ''}</p>
                  <p className="project-summary">{project.summary}</p>
                  <div className="project-meta">
                    <span>Stage</span>
                    <strong>{project.stage}</strong>
                  </div>
                  <Link href={`/projects/${project.slug}`} className="text-link">
                    Explore the project <Icon name="arrowUpRight" size={15} />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="research" className="section research-band">
        <div className="container">
          <Reveal>
            <SectionHead number="04" label="Research & Publications" title={<>Research &amp; Scientific<br />Exploration<span className="title-dot">.</span></>} />
          </Reveal>

          {featuredResearch && (
            <Reveal className="featured-paper">
              <div className="paper-stripe" aria-hidden="true" />
              <div className="paper-main">
                <p className="paper-meta">{featuredResearch.type}{featuredResearch.year ? ` · ${featuredResearch.year}` : ''}</p>
                <h3>{featuredResearch.title}</h3>
                <p className="paper-role">{featuredResearch.role}</p>
                <p className="paper-abstract">{featuredResearch.summary}</p>
                {featuredResearch.contributions.length > 0 && (
                  <div className="paper-contrib">
                    <p className="column-label">Contributions</p>
                    <ul className="tag-list">
                      {featuredResearch.contributions.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                )}
              </div>
              <div className="paper-aside">
                <p className="paper-aside-label">Read the work</p>
                <Link href={`/research/${featuredResearch.slug}`} className="btn btn-primary btn-large">
                  Read Paper <Icon name="arrowUpRight" size={18} />
                </Link>
                {featuredResearch.external_url && (
                  <a href={featuredResearch.external_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-large">
                    View on ResearchGate <Icon name="external" size={16} />
                  </a>
                )}
                <ResearchActions
                  title={featuredResearch.title}
                  year={featuredResearch.year}
                  url={featuredResearch.external_url || `/research/${featuredResearch.slug}`}
                  pdfUrl={featuredResearch.pdf_url}
                />
                <p className="paper-note">Preprint · Conceptual research</p>
              </div>
            </Reveal>
          )}

          {moreResearch.length > 0 && (
            <div className="research-grid">
              {moreResearch.map((item, index) => (
                <Reveal as="article" className="research-card" key={item.id} delay={index * 80}>
                  <p className="research-index">{String(index + 2).padStart(2, '0')} <span>/ {item.type}</span></p>
                  <h3>{item.title}</h3>
                  <p className="research-role">{item.role}{item.organization ? ` · ${item.organization}` : ''}</p>
                  <p>{item.summary}</p>
                  {item.contributions.length > 0 && (
                    <ul className="dot-list compact">
                      {item.contributions.slice(0, 4).map((line) => <li key={line}>{line}</li>)}
                    </ul>
                  )}
                  <Link href={`/research/${item.slug}`} className="text-link">
                    Read more <Icon name="arrowUpRight" size={15} />
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="writing" className="section writing">
        <div className="container">
          <Reveal>
            <div className="section-head split is-light">
              <div>
                <p className="eyebrow"><span>05</span> The Library</p>
                <h2 className="section-title">My Writing<span className="title-dot gold">.</span></h2>
              </div>
              <p className="section-lead">
                Writing is one of the ways I explore the world around me. I write about technology, science, human behavior, education, sustainability and the future of Africa.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <Bookshelf books={books} />
          </Reveal>
        </div>
      </section>

      <section id="leadership" className="section leadership">
        <div className="container">
          <Reveal>
            <SectionHead number="06" label="Leadership & Global Engagement" title={<>Leadership &amp;<br />Global Engagement<span className="title-dot">.</span></>} />
          </Reveal>
          <div className="leader-layout">
            <Reveal className="leader-intro">
              <p className="about-lead">Leadership, for me, is learned in practice: in classrooms, in teams, in communities and in rooms where different perspectives meet.</p>
              <p>These experiences span entrepreneurship, education, sustainability, student representation and international engagement. Open an entry to read more where details are available.</p>
              <div className="leader-stat">
                <strong>{String(leadership.length).padStart(2, '0')}</strong>
                <span>roles &amp; community commitments</span>
              </div>
            </Reveal>
            <Reveal className="leader-list" delay={100}>
              {leadership.map((entry, index) => {
                const hasDetail = entry.description || entry.bullets.length > 0 || entry.photo_url || entry.credential_url;
                if (hasDetail) {
                  return (
                    <details className="leader-item" key={entry.id}>
                      <summary>
                        <LeaderHead entry={entry} index={index} />
                        <span className="toggle-glyph" aria-hidden="true" />
                      </summary>
                      <div className="leader-body">
                        {entry.description && <p>{entry.description}</p>}
                        {entry.bullets.length > 0 && (
                          <ul className="dot-list">
                            {entry.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                          </ul>
                        )}
                        {entry.photo_url && <img src={entry.photo_url} alt={`${entry.role}, ${entry.organization}`} className="leader-photo" loading="lazy" />}
                        {entry.credential_url && (
                          <a href={entry.credential_url} target="_blank" rel="noopener noreferrer" className="text-link">
                            View supporting credential <Icon name="arrowUpRight" size={15} />
                          </a>
                        )}
                      </div>
                    </details>
                  );
                }
                return (
                  <div className="leader-item is-static" key={entry.id}>
                    <LeaderHead entry={entry} index={index} />
                    <span className="leader-static-mark" aria-hidden="true">·</span>
                  </div>
                );
              })}
            </Reveal>
          </div>
        </div>
      </section>

      <section id="awards" className="section awards-band">
        <div className="container">
          <Reveal>
            <SectionHead number="07" label="Recognition" title={<>Awards &amp; Recognition<span className="title-dot">.</span></>} intro="Milestones that mark progress, curiosity and the willingness to contribute." />
          </Reveal>
          <Reveal>
            <ol className="awards-grid">
              {awards.map((award, index) => (
                <li key={award.id} className="award-item">
                  <span className="award-index">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{award.title}</h3>
                    {award.description && <p>{award.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section id="credentials" className="section credentials">
        <div className="container">
          <Reveal>
            <SectionHead number="08" label="Certificates & Professional Development" title={<>Certificates &amp;<br />Professional Development<span className="title-dot">.</span></>} intro="A collection of learning experiences, professional qualifications and international programs that have contributed to my academic and professional development." />
          </Reveal>
          <Reveal delay={80}>
            <CertificateGallery certs={certificates} />
          </Reveal>
        </div>
      </section>

      <section id="skills" className="section skills-band">
        <div className="container">
          <div className="skills-grid">
            <Reveal>
              <p className="eyebrow"><span>09</span> Capabilities</p>
              <h2 className="section-title">Skills &amp; Expertise<span className="title-dot">.</span></h2>
              <div className="language-block">
                <p className="column-label">Languages</p>
                <ul className="language-list">
                  {languages.map((language) => (
                    <li key={language.id}>
                      <span>{language.name}</span>
                      <em>{language.level}</em>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <dl className="skill-list">
                {skills.map((group) => (
                  <div className="skill-row" key={group.id}>
                    <dt>{group.category}</dt>
                    <dd>{group.skills.split(',').map((skill) => skill.trim()).filter(Boolean).map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="beyond" className="section beyond">
        <div className="container">
          <Reveal>
            <SectionHead number="10" label="Beyond Academics" title={<>The questions between<br />disciplines<span className="title-dot">.</span></>} intro="I enjoy exploring the questions that exist between different disciplines. I am fascinated by how people make decisions, how technologies influence behavior, how scientific discoveries become innovations and how individuals contribute to society." />
          </Reveal>
          <div className="interests-grid">
            <Reveal className="interest-col">
              <p className="column-label">Intellectual interests</p>
              <ul className="interest-list">
                {[
                  'Chemical and Materials Engineering', 'Advanced materials and energy conversion', 'Environmental chemistry', 'Artificial intelligence',
                  'Machine learning', 'Neuroscience', 'Psychology', 'Collective intelligence', 'Philosophy', 'Entrepreneurship',
                  'International relations', 'African development', 'Sustainability', 'Human behavior',
                ].map((interest, index) => (
                  <li key={interest}><span>{String(index + 1).padStart(2, '0')}</span>{interest}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="interest-col" delay={100}>
              <p className="column-label">Personal interests</p>
              <ul className="interest-list">
                {['Writing and storytelling', 'Reading', 'Football', 'Public speaking', 'Debating', 'Mentorship', 'Cultural exchange', 'Learning languages', 'Exploring innovative ideas'].map((interest, index) => (
                  <li key={interest}><span>{String(index + 1).padStart(2, '0')}</span>{interest}</li>
                ))}
              </ul>
              <figure className="beyond-quote">
                <blockquote>“Beyond academics, I enjoy writing, playing football, mentoring young people and engaging in conversations that challenge how I understand the world.”</blockquote>
              </figure>
            </Reveal>
          </div>
          {gallery.length > 0 && (
            <Reveal className="moments">
              <div className="moments-head">
                <p className="eyebrow"><span>11</span> Photography</p>
                <h3 className="moments-title">Moments &amp; Experiences</h3>
              </div>
              <Gallery items={gallery} />
            </Reveal>
          )}
        </div>
      </section>

      <section id="contact" className="section contact">
        <div className="container contact-grid">
          <Reveal className="contact-copy">
            <p className="eyebrow"><span>12</span> Contact</p>
            <h2 className="section-title">Let&rsquo;s start a<br />conversation<span className="title-dot">.</span></h2>
            {settings.contact_intro.split(/\n{2,}/).filter(Boolean).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className="contact-direct">
              <a href={`mailto:${profile.email}`} className="contact-direct-item">
                <span className="contact-direct-label">Email</span>
                <span>{profile.email}</span>
              </a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="contact-direct-item">
                <span className="contact-direct-label">LinkedIn</span>
                <span>Connect professionally <Icon name="arrowUpRight" size={15} /></span>
              </a>
              <a href={profile.researchgate} target="_blank" rel="noopener noreferrer" className="contact-direct-item">
                <span className="contact-direct-label">ResearchGate</span>
                <span>Read the research <Icon name="arrowUpRight" size={15} /></span>
              </a>
            </div>
          </Reveal>
          <Reveal className="contact-panel" delay={100}>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
