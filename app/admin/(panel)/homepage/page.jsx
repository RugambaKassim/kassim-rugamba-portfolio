import SettingsForm from '@/components/admin/SettingsForm';
import { getSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminHomepagePage() {
  const settings = await (await getSettings());
  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Homepage</p>
          <h1>Homepage words.</h1>
          <p>Edit the short labels and introductions that frame the homepage sections.</p>
        </div>
      </div>
      <SettingsForm mode="homepage" initial={settings} />
    </>
  );
}
