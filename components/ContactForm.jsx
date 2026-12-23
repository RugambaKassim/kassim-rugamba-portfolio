'use client';

import { useId, useState } from 'react';
import Icon from './Icon';

const CATEGORIES = [
  'Research collaboration',
  'Internship',
  'Entrepreneurship',
  'Speaking invitation',
  'Mentorship',
  'Fellowship',
  'General inquiry',
];

const EMPTY = {
  name: '',
  email: '',
  organization: '',
  subject_category: '',
  subject: '',
  message: '',
};

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const uid = useId();

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, website }),
      });
      let data = {};
      try {
        data = await response.json();
      } catch {}
      if (!response.ok) {
        setError(data.error || 'The message could not be sent. Try again.');
        setStatus('error');
        return;
      }
      setStatus('success');
      setForm(EMPTY);
      setWebsite('');
    } catch {
      setError('The message could not be sent. Check your connection and try again.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="contact-success" role="status">
        <span className="contact-success-icon"><Icon name="check" size={24} /></span>
        <p className="eyebrow">Message received</p>
        <h3>Thank you for writing.</h3>
        <p>Your message has been saved in my private inbox. I will reply as soon as I can.</p>
        <button type="button" className="btn btn-outline-light" onClick={() => setStatus('idle')}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="form-row two">
        <div className="field">
          <label htmlFor={`${uid}-name`}>Full name <span aria-hidden="true">*</span></label>
          <input id={`${uid}-name`} name="name" autoComplete="name" required maxLength={120} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Your name" />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-email`}>Email address <span aria-hidden="true">*</span></label>
          <input id={`${uid}-email`} name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" />
        </div>
      </div>
      <div className="form-row two">
        <div className="field">
          <label htmlFor={`${uid}-org`}>Organization <small>optional</small></label>
          <input id={`${uid}-org`} name="organization" autoComplete="organization" maxLength={160} value={form.organization} onChange={(e) => update('organization', e.target.value)} placeholder="University, company or initiative" />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-category`}>Subject category <span aria-hidden="true">*</span></label>
          <select id={`${uid}-category`} name="subject_category" required value={form.subject_category} onChange={(e) => update('subject_category', e.target.value)}>
            <option value="" disabled>Choose a category</option>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${uid}-subject`}>Subject <span aria-hidden="true">*</span></label>
        <input id={`${uid}-subject`} name="subject" required maxLength={180} value={form.subject} onChange={(e) => update('subject', e.target.value)} placeholder="A short subject" />
      </div>
      <div className="field">
        <label htmlFor={`${uid}-message`}>Message <span aria-hidden="true">*</span></label>
        <textarea id={`${uid}-message`} name="message" required rows={6} maxLength={6000} value={form.message} onChange={(e) => update('message', e.target.value)} placeholder="Tell me a little about your idea, question or opportunity." />
        <span className="field-count">{form.message.length} / 6000</span>
      </div>
      <div className="hp-field" aria-hidden="true">
        <label htmlFor={`${uid}-website`}>Leave this field empty</label>
        <input id={`${uid}-website`} name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-submit-row">
        <button type="submit" className="btn btn-primary btn-large" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send Message'} {status !== 'sending' && <Icon name="arrowRight" size={18} />}
        </button>
        <p className="form-note">Your message goes directly to my private inbox.</p>
      </div>
    </form>
  );
}
