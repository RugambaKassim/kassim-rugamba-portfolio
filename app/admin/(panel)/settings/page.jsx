import SettingsForm from '@/components/admin/SettingsForm';
import { getSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await (await getSettings());
  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Settings</p>
          <h1>Site identity.</h1>
          <p>Set the website title and the description that appears in browser tabs and link previews.</p>
        </div>
      </div>
      <SettingsForm mode="settings" initial={settings} />
    </>
  );
}
