import SettingsForm from '@/components/admin/SettingsForm';
import { getSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminAppearancePage() {
  const settings = await (await getSettings());
  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Website Appearance</p>
          <h1>Color and character.</h1>
          <p>Keep the editorial palette consistent. The warm ivory background and midnight navy text stay fixed for readability.</p>
        </div>
      </div>
      <SettingsForm mode="appearance" initial={settings} />
    </>
  );
}
