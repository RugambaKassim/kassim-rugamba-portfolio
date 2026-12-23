import Link from 'next/link';
import Icon from '@/components/Icon';

export default function NotFound() {
  return (
    <div className="not-found">
      <p className="eyebrow">404</p>
      <h1>This page is not on the shelf<span className="title-dot">.</span></h1>
      <p>The address may have changed, or the page may not be published.</p>
      <Link href="/" className="btn btn-primary btn-large">
        Return home <Icon name="arrowRight" size={18} />
      </Link>
    </div>
  );
}
