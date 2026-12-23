import ProfileForm from '@/components/admin/ProfileForm';
import { getProfile } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminProfilePage() {
  const profile = await getProfile();
  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Personal Profile</p>
          <h1>Your story, portrait and links.</h1>
          <p>Update the portrait, biography, professional headline and contact details shown on the website.</p>
        </div>
      </div>
      <ProfileForm initial={profile} />
    </>
  );
}
