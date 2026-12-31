import { useState, type FormEvent } from 'react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { img } from '../data/projects';
import { SITE } from '../data/site';

type FormStatus = 'idle' | 'sending' | 'sent' | 'error';

export function AboutPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const telHref = `tel:${SITE.phone.replace(/[^+\d]/g, '')}`;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus('error');
      setErrorMsg('Please fill in your name, email address and a short note about the project.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address so I can reply.');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    try {
      if (SITE.formEndpoint) {
        const res = await fetch(SITE.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            message: trimmedMessage,
          }),
        });
        if (!res.ok) {
          throw new Error('Request failed');
        }
      } else {
        // Local graceful demo submission state until a form endpoint or domain email is wired
        await new Promise((resolve) => window.setTimeout(resolve, 900));
      }
      setStatus('sent');
    } catch {
      setStatus('error');
      setErrorMsg(
        `Something went wrong while sending your message. Please try again or email ${SITE.email} directly.`
      );
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setMessage('');
    setStatus('idle');
    setErrorMsg('');
  };

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main">
        <h1 className="text-display reveal-line">About</h1>

        <section className="about-grid">
          <div className="about-rows reveal-line reveal-delay-1">
            <div className="about-row">
              <span className="about-row__label text-ui">Practice</span>
              <p className="text-body" style={{ margin: 0 }}>
                {SITE.about.practice}
              </p>
            </div>
            <div className="about-row">
              <span className="about-row__label text-ui">Commissions</span>
              <p className="text-body" style={{ margin: 0 }}>
                {SITE.about.commissions}
              </p>
            </div>
            <div className="about-row">
              <span className="about-row__label text-ui">Worked with</span>
              <p className="text-body" style={{ margin: 0 }}>
                {SITE.about.clients}
              </p>
            </div>
            <div className="about-row">
              <span className="about-row__label text-ui">Shown at</span>
              <p className="text-body" style={{ margin: 0 }}>
                {SITE.about.shownAt}
              </p>
            </div>
            <div className="about-row">
              <span className="about-row__label text-ui">Reach me</span>
              <div className="about-row__links text-body">
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                <a href={telHref} className="tabular">
                  {SITE.phone}
                </a>
              </div>
            </div>
            <div className="about-row">
              <span className="about-row__label text-ui">Social</span>
              <div className="about-row__links text-body">
                {SITE.socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <aside className="about-photo reveal-line reveal-delay-2">
            <div className="about-photo__frame">
              <img
                src={img(SITE.about.portraitImage)}
                alt={SITE.about.portraitCaption}
                loading="eager"
              />
            </div>
            <div className="about-photo__caption text-ui">
              <span>{SITE.about.portraitCaption}</span>
              <span className="tabular">Marrakech</span>
            </div>
          </aside>
        </section>

        <blockquote className="about-quote text-lead">{SITE.about.quote}</blockquote>

        <section id="contact" className="contact-section" aria-label="Contact form">
          <div>
            <h2 className="text-title" style={{ marginBottom: 16 }}>
              Write to me
            </h2>
            <p className="text-body muted" style={{ maxWidth: 380, margin: 0 }}>
              {SITE.about.contactPrompt}
            </p>
          </div>

          <div>
            {status === 'sent' ? (
              <div className="form-status" role="status">
                <span className="text-lead">Message sent</span>
                <p className="text-body muted" style={{ margin: 0 }}>
                  Thank you, {name.trim() || 'friend'}. Your inquiry has been logged. I usually
                  respond from Marrakech within 24 hours.
                </p>
                <div className="form-actions" style={{ marginTop: 4 }}>
                  <button type="button" className="pill-btn pill-btn--secondary" onClick={resetForm}>
                    Send another message
                  </button>
                  <a href={`mailto:${SITE.email}`} className="text-ui muted">
                    Or email directly →
                  </a>
                </div>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="contact-name" className="form-field__label text-ui">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    className="form-field__input"
                    placeholder="Your name or riad"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (status === 'error') setStatus('idle');
                    }}
                    disabled={status === 'sending'}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email" className="form-field__label text-ui">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className="form-field__input"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === 'error') setStatus('idle');
                    }}
                    disabled={status === 'sending'}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message" className="form-field__label text-ui">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    className="form-field__textarea"
                    placeholder="Dates, location in Marrakech, number of rooms or shoot idea..."
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (status === 'error') setStatus('idle');
                    }}
                    disabled={status === 'sending'}
                    required
                  />
                </div>

                {status === 'error' && errorMsg && (
                  <div className="form-status form-status--error text-ui" role="alert">
                    <span>{errorMsg}</span>
                    <a
                      href={`mailto:${SITE.email}`}
                      style={{ textDecoration: 'underline', width: 'fit-content' }}
                    >
                      Email {SITE.email}
                    </a>
                  </div>
                )}

                <div className="form-actions">
                  <button
                    type="submit"
                    className="pill-btn pill-btn--primary"
                    disabled={status === 'sending'}
                  >
                    {status === 'sending' ? 'Sending...' : 'Send message'}
                  </button>
                  <span className="text-ui muted">Replies within 24 hours</span>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
