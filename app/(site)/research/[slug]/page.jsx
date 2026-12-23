import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import ResearchActions from '@/components/ResearchActions';
import { getResearch, getResearchBySlug } from '@/lib/queries';

export const dynamic = 'force-dynamic';

function citationFor(item) {
  return `Rugamba, K. (${item.year || 'n.d.'}). ${item.title} [Research preprint].${item.external_url ? ` ResearchGate. ${item.external_url}` : ''}`;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const item = await (await getResearchBySlug(slug));
  if (!item) return { title: 'Research not found' };
  return { title: item.title, description: item.summary };
}

export default async function ResearchPage({ params }) {
  const { slug } = await params;
  const item = await (await getResearchBySlug(slug));
  if (!item) notFound();
  const all = await (await getResearch());
  const position = all.findIndex((entry) => entry.id === item.id);
  const next = all[(position + 1) % all.length];
  const previous = all[(position - 1 + all.length) % all.length];
  const paragraphs = item.summary.split(/\n{2,}/).filter(Boolean);

  return (
    <article className="detail-page research-detail">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/#research"><Icon name="arrowLeft" size={15} /> Research &amp; Scientific Exploration</Link>
          <span aria-hidden="true">/</span>
          <span>{item.type}</span>
        </nav>

        <header className="research-detail-header">
          <p className="eyebrow"><span>{String(position + 1).padStart(2, '0')}</span> {item.type}{item.year ? ` · ${item.year}` : ''}</p>
          <h1>{item.title}</h1>
          <p className="research-detail-byline">{item.role}{item.organization ? ` · ${item.organization}` : ''}</p>
        </header>

        <div className="research-paper-layout">
          <Reveal className="research-paper">
            <div className="research-paper-head">
              <span>KR · Research</span>
              <span>{item.year || item.type}</span>
            </div>
            <section>
              <p className="column-label">Abstract</p>
              {paragraphs.map((paragraph) => <p key={paragraph} className="detail-paragraph">{paragraph}</p>)}
            </section>

            {item.contributions.length > 0 && (
              <section className="research-paper-section">
                <p className="column-label">Contributions &amp; scope</p>
                <ol className="numbered-list">
                  {item.contributions.map((contribution, index) => (
                    <li key={contribution}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <p>{contribution}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className="research-paper-section citation-box">
              <p className="column-label">Suggested citation</p>
              <p>{citationFor(item)}</p>
            </section>

            {!item.pdf_url && item.external_url && (
              <div className="research-read-note">
                <Icon name="book" size={22} />
                <div>
                  <strong>Read the full text</strong>
                  <p>The complete preprint is available through ResearchGate. The abstract and scope are shown on this page.</p>
                  <a href={item.external_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    Read on ResearchGate <Icon name="external" size={16} />
                  </a>
                </div>
              </div>
            )}
          </Reveal>

          <aside className="research-detail-aside">
            <div className="fact-block">
              <p className="column-label">Publication details</p>
              <dl className="fact-list">
                <div><dt>Type</dt><dd>{item.type}</dd></div>
                <div><dt>Role</dt><dd>{item.role}</dd></div>
                {item.organization && <div><dt>Institution</dt><dd>{item.organization}</dd></div>}
                {item.year && <div><dt>Year</dt><dd>{item.year}</dd></div>}
              </dl>
            </div>
            <div className="research-detail-actions">
              {item.external_url && (
                <a href={item.external_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-large">
                  View on ResearchGate <Icon name="external" size={17} />
                </a>
              )}
              {item.pdf_url && (
                <a href={item.pdf_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-large">
                  Download PDF <Icon name="download" size={17} />
                </a>
              )}
              <ResearchActions title={item.title} year={item.year} url={item.external_url || `/research/${item.slug}`} pdfUrl={item.pdf_url} />
            </div>
          </aside>
        </div>

        <nav className="project-pager" aria-label="Research navigation">
          <Link href={`/research/${previous.slug}`} className="pager-link pager-prev">
            <span className="pager-label"><Icon name="arrowLeft" size={15} /> Previous</span>
            <strong>{previous.title}</strong>
          </Link>
          <Link href={`/research/${next.slug}`} className="pager-link pager-next">
            <span className="pager-label">Next <Icon name="arrowRight" size={15} /></span>
            <strong>{next.title}</strong>
          </Link>
        </nav>
      </div>
    </article>
  );
}
