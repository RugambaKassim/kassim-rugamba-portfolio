import Link from 'next/link';
import { notFound } from 'next/navigation';
import Gallery from '@/components/Gallery';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import { getProjectBySlug, getProjects } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await (await getProjectBySlug(slug));
  if (!project) return { title: 'Project not found' };
  return { title: project.title, description: project.summary };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = await (await getProjectBySlug(slug));
  if (!project) notFound();

  const all = await (await getProjects());
  const position = all.findIndex((item) => item.id === project.id);
  const previous = all[(position - 1 + all.length) % all.length];
  const next = all[(position + 1) % all.length];
  const paragraphs = project.description.split(/\n{2,}/).filter(Boolean);
  const directVideo = project.video_url && (project.video_url.startsWith('/api/public/project/') || /\.(mp4|webm)(\?|$)/i.test(project.video_url));
  const galleryItems = project.gallery.map((image, index) => ({
    id: image.mediaId,
    url: image.url,
    title: project.title,
    caption: `${project.title} — project image ${index + 1}`,
    category: '',
    media_type: 'image',
  }));

  return (
    <article className="detail-page project-detail">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/#projects"><Icon name="arrowLeft" size={15} /> All projects</Link>
          <span aria-hidden="true">/</span>
          <span>{project.category}</span>
        </nav>

        <header className="detail-header">
          <div>
            <p className="eyebrow"><span>{String(position + 1).padStart(2, '0')}</span> Selected Work</p>
            <h1>{project.title}</h1>
          </div>
          <p className="detail-lead">{project.summary}</p>
        </header>

        <Reveal className="detail-cover">
          <img src={project.cover} alt={project.coverIsUploaded ? `${project.title} project image` : `${project.title} concept illustration`} />
          {!project.coverIsUploaded && <span className="concept-tag">Concept illustration</span>}
        </Reveal>

        <div className="detail-layout">
          <div className="detail-main">
            {paragraphs.map((paragraph) => <p key={paragraph} className="detail-paragraph">{paragraph}</p>)}

            {project.features.length > 0 && (
              <section className="detail-section">
                <p className="column-label">Main features</p>
                <ul className="feature-grid">
                  {project.features.map((feature, index) => (
                    <li key={feature}><span>{String(index + 1).padStart(2, '0')}</span>{feature}</li>
                  ))}
                </ul>
              </section>
            )}

            {project.contribution && (
              <section className="detail-section contribution-block">
                <p className="column-label">My contribution</p>
                <p className="contribution-text">{project.contribution}</p>
              </section>
            )}

            {project.video_url && (
              <section className="detail-section">
                <p className="column-label">Project video</p>
                {directVideo ? (
                  <video className="detail-video" controls preload="metadata" poster={project.cover} src={project.video_url}>
                    Your browser does not support video playback.
                  </video>
                ) : (
                  <a href={project.video_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                    Watch project video <Icon name="external" size={16} />
                  </a>
                )}
              </section>
            )}

            {galleryItems.length > 0 && (
              <section className="detail-section">
                <p className="column-label">Project gallery</p>
                <Gallery items={galleryItems} showFilters={false} />
              </section>
            )}

            {project.documents.length > 0 && (
              <section className="detail-section">
                <p className="column-label">Supporting documents</p>
                <ul className="document-list">
                  {project.documents.map((doc) => (
                    <li key={doc.mediaId}>
                      <a href={doc.url} target="_blank" rel="noopener noreferrer">
                        <span>{doc.title}</span>
                        <Icon name="arrowUpRight" size={16} />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="detail-aside">
            <div className="fact-block">
              <p className="column-label">Project details</p>
              <dl className="fact-list">
                <div><dt>Role</dt><dd>{project.role}</dd></div>
                <div><dt>Category</dt><dd>{project.category}</dd></div>
                {project.program && <div><dt>Program</dt><dd>{project.program}</dd></div>}
                <div><dt>Stage</dt><dd>{project.stage}</dd></div>
              </dl>
            </div>
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-large detail-live">
                Visit live project <Icon name="arrowUpRight" size={18} />
              </a>
            )}
            <a href="mailto:kassim.rugamba@um6p.ma?subject=Question%20about%20a%20project" className="text-link">
              Discuss this project <Icon name="arrowUpRight" size={16} />
            </a>
          </aside>
        </div>

        <nav className="project-pager" aria-label="Project navigation">
          <Link href={`/projects/${previous.slug}`} className="pager-link pager-prev">
            <span className="pager-label"><Icon name="arrowLeft" size={15} /> Previous project</span>
            <strong>{previous.title}</strong>
          </Link>
          <Link href={`/projects/${next.slug}`} className="pager-link pager-next">
            <span className="pager-label">Next project <Icon name="arrowRight" size={15} /></span>
            <strong>{next.title}</strong>
          </Link>
        </nav>
      </div>
    </article>
  );
}
