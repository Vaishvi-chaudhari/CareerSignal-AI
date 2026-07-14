import React from 'react';
import { Activity, Mail, Heart, ArrowUpRight } from 'lucide-react';

/* Inline brand SVGs — lucide-react removed brand icons */
const GithubIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
  </svg>
);

const LinkedInIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const XTwitterIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const footerLinks = {
  Product: [
    { label: 'Dashboard', href: '#Dashboard' },
    { label: 'Skill Trends', href: '#Trends' },
    { label: 'Demand Forecast', href: '#Forecast' },
    { label: 'Resume Analyzer', href: '#Resume Check' },
  ],
  Resources: [
    { label: 'Documentation', href: '#' },
    { label: 'API Reference', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Changelog', href: '#' },
  ],
  Company: [
    { label: 'About', href: '#About' },
    { label: 'Contact', href: 'mailto:Vaishvichaudhary11@gmail.com' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
  ],
};

const socialLinks = [
  { icon: GithubIcon, href: 'https://github.com/Vaishvi-chaudhari', label: 'GitHub', hoverColor: 'hover:text-white hover:bg-gray-800' },
  { icon: LinkedInIcon, href: 'https://www.linkedin.com/in/vaishvi-chaudhari-621600272/', label: 'LinkedIn', hoverColor: 'hover:text-white hover:bg-blue-600' },
  { icon: XTwitterIcon, href: 'https://x.com/Vaishvi_11', label: 'X (Twitter)', hoverColor: 'hover:text-white hover:bg-black' },
  { icon: Mail, href: 'mailto:Vaishvichaudhary11@gmail.com', label: 'Email', hoverColor: 'hover:text-white hover:bg-indigo-600' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const handleScrollTo = (e, href) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const sectionId = href.replace('#', '');
      const element = document.getElementById(sectionId);
      if (element) {
        const navHeight = 80;
        const top = element.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="footer-wrapper">
      {/* Animated gradient divider line */}
      <div className="footer-gradient-line" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top section — 4-column grid */}
        <div className="footer-grid">
          {/* Brand column */}
          <div className="footer-brand-col">
            <div className="flex items-center mb-4">
              <div className="footer-logo-ring">
                <Activity className="h-5 w-5 text-indigo-400" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">
                CareerSignal AI
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 max-w-xs">
              Real-time job market intelligence powered by AI. Track skill trends,
              forecast demand, and optimize your career trajectory.
            </p>

            {/* Social icons */}
            <div className="flex space-x-2">
              {socialLinks.map(({ icon: Icon, href, label, hoverColor }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={`footer-social-icon ${hoverColor}`}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="footer-col-heading">{category}</h4>
              <ul className="space-y-3">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      onClick={(e) => handleScrollTo(e, href)}
                      className="footer-link group"
                    >
                      <span>{label}</span>
                      <ArrowUpRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom-bar">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            © {currentYear} CareerSignal AI. All rights reserved.
          </p>
          <p className="text-slate-400 dark:text-slate-500 text-sm flex items-center gap-1.5">
            Made with <Heart className="h-3.5 w-3.5 text-red-400 footer-heart-pulse" /> by
            <span className="font-semibold text-indigo-500">Vaishvi</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
