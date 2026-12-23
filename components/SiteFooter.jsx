import Link from 'next/link';
import Icon from './Icon';

export default function SiteFooter({ profile, settings, cvUrl }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-brand">Kassim Rugamba</p>
            <p>{profile.headline}</p>
            <p className="footer-contact-line">{settings.contact_email || profile.email}</p>
          </div>
          <div>
            <h3>Navigate</h3>
            <ul>
              <li><a href="#about">About</a></li>
              <li><a href="#projects">Projects</a></li>
              <li><a href="#research">Research</a></li>
              <li><a href="#writing">Writing</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          <div>
            <h3>Profiles</h3>
            <ul>
              <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <Icon name="arrowUpRight" size={12} /></a></li>
              <li><a href={profile.researchgate} target="_blank" rel="noopener noreferrer">ResearchGate <Icon name="arrowUpRight" size={12} /></a></li>
              <li><a href={`mailto:${profile.email}`}>Email <Icon name="mail" size={12} /></a></li>
            </ul>
          </div>
          <div>
            <h3>Documents</h3>
            <ul>
              <li>{cvUrl ? <a href={cvUrl} download>Download CV <Icon name="download" size={12} /></a> : <span>CV on request</span>}</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Kassim Rugamba. All rights reserved.</span>
          <span>Science. Ideas. Innovation. Humanity.</span>
        </div>
      </div>
    </footer>
  );
}
