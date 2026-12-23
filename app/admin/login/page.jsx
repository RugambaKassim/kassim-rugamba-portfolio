import { redirect } from 'next/navigation';
import Link from 'next/link';
import LoginForm from '@/components/admin/LoginForm';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Owner Sign-In',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user) redirect('/admin');
  return (
    <main className="admin-login">
      <div className="admin-login-card">
        <Link href="/" className="brand admin-login-brand">KR<span>.</span></Link>
        <p className="admin-login-kicker">Private administration</p>
        <h1>Owner sign-in.</h1>
        <p className="admin-login-copy">This area is for the website owner. Sign in to manage content, documents and messages.</p>
        <LoginForm />
        <Link href="/" className="admin-login-back">← Back to the website</Link>
      </div>
      <div className="admin-login-aside" aria-hidden="true">
        <span className="admin-login-monogram">KR.</span>
        <p>Science. Ideas. Innovation. Humanity.</p>
      </div>
    </main>
  );
}
