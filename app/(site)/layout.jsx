import Opening from '@/components/Opening';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { getDefaultCv, getProfile, getPublicSettings } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }) {
  const profile = await (await getProfile());
  const settings = await (await getPublicSettings());
  const cv = await (await getDefaultCv());
  const cvUrl = cv ? `/api/public/cv?v=${encodeURIComponent(cv.updated_at)}` : null;
  const style = {
    '--burgundy': settings.accent_color || '#762B3B',
    '--forest': settings.forest_color || '#174C42',
    '--gold': settings.gold_color || '#B28A50',
  };

  return (
    <div className="site" style={style}>
      <a href="#main" className="skip-link">Skip to content</a>
      <Opening />
      <SiteHeader profile={profile} cvUrl={cvUrl} />
      <main id="main">{children}</main>
      <SiteFooter profile={profile} settings={settings} cvUrl={cvUrl} />
    </div>
  );
}
