import { useEffect, useState } from 'react';
import { SITE } from '../data/site';

function getLocalTime(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '12:00';
  }
}

export function Footer() {
  const [time, setTime] = useState<string>(() => getLocalTime(SITE.timezone));

  useEffect(() => {
    const update = () => setTime(getLocalTime(SITE.timezone));
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const telHref = `tel:${SITE.phone.replace(/[^+\d]/g, '')}`;

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__grid">
          <div className="site-footer__col">
            <span className="text-ui">{SITE.name}</span>
            <span className="text-ui site-footer__label">{SITE.taglineShort}</span>
            <span className="text-ui site-footer__label tabular">© {SITE.copyrightYear}</span>
          </div>

          <div className="site-footer__col">
            <span className="text-ui site-footer__label">Reach me</span>
            <a href={`mailto:${SITE.email}`} className="text-ui site-footer__link">
              {SITE.email}
            </a>
            <a href={telHref} className="text-ui site-footer__link tabular">
              {SITE.phone}
            </a>
          </div>

          <div className="site-footer__col">
            <span className="text-ui site-footer__label">Based in</span>
            <span className="text-ui">{SITE.location}</span>
            <span className="text-ui tabular site-footer__label">{time} there now</span>
          </div>

          <div className="site-footer__col site-footer__col--right">
            <span className="text-ui site-footer__label">Social</span>
            {SITE.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="text-ui site-footer__link"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>

        <a href={`mailto:${SITE.email}`} className="site-footer__email">
          {SITE.email}
        </a>
      </div>
    </footer>
  );
}
