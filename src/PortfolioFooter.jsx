import { useState } from 'react';

import './PortfolioFooter.css';

/* ============================================
   CONTACT AND SOCIAL LINKS
============================================ */

const EMAIL = 'hosapetvarun@gmail.com';

const GITHUB =
    'https://github.com/hosapetvarun';

const GARS =
    'https://garsrobotics.com';

/* ============================================
   VISUAL ASSETS
============================================ */

const EDITOR =
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/5bc1d856-0342-40d4-b7ca-c490ac20624a.png';

const LEFT_HAND =
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/4c029f38-d0a0-46d1-9ebc-3edcdaa11fc1.png';

const RIGHT_HAND =
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/7eba3f06-a99e-44b8-bd46-7ccfaf6b2363.png';

/* ============================================
   ICON COMPONENTS
============================================ */

function ArrowIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                d="M4 12h16m-7-7 7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function SocialIcon({ type }) {
    if (type === 'github') {
        return (
            <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
            >
                <path
                    d="
            M9 19c-4 1-4-2-6-2
            m12 4v-3.8
            a3.3 3.3 0 0 0-.9-2.6
            c3-.3 6.1-1.5 6.1-6.7
            a5.2 5.2 0 0 0-1.4-3.6
            4.8 4.8 0 0 0-.1-3.5
            S17.5.5 15 2.4
            a13 13 0 0 0-6 0
            C6.5.5 5.3.8 5.3.8
            a4.8 4.8 0 0 0-.1 3.5
            A5.2 5.2 0 0 0 3.8 8
            c0 5.2 3.1 6.4 6.1 6.7
            a3.3 3.3 0 0 0-.9 2.6
            V21
          "
                />
            </svg>
        );
    }

    if (type === 'mail') {
        return (
            <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
            >
                <rect
                    x="3"
                    y="5"
                    width="18"
                    height="14"
                    rx="2"
                />

                <path d="m3 7 9 6 9-6" />
            </svg>
        );
    }

    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <circle
                cx="12"
                cy="12"
                r="9"
            />

            <path
                d="
          M3 12h18
          M12 3a15 15 0 0 1 0 18
          M12 3a15 15 0 0 0 0 18
        "
            />
        </svg>
    );
}

/* ============================================
   BRAND
============================================ */

function FooterBrand() {
    return (
        <div className="vf-brand">
            <a
                href="#about"
                className="vf-brand-name"
                aria-label="Varun Hosapet, back to top"
            >
                <svg
                    viewBox="0 0 32 34"
                    aria-hidden="true"
                >
                    <path
                        d="
              M16 2
              5 27
              h22
              L16 2Z
              M16 2v25
              M8 30h20
              M16 27l10-5
            "
                    />
                </svg>

                <span>varun hosapet</span>
            </a>

            <p>
                Computer Science graduate interested in
                software development and creating useful
                digital experiences.
            </p>

            <div className="vf-socials">
                <a
                    href={GITHUB}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                >
                    <SocialIcon type="github" />
                </a>

                <a
                    href={`mailto:${EMAIL}`}
                    aria-label="Email"
                >
                    <SocialIcon type="mail" />
                </a>

                <a
                    href={GARS}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GARS Robotics website"
                >
                    <SocialIcon type="web" />
                </a>
            </div>
        </div>
    );
}

/* ============================================
   FOOTER NAVIGATION
============================================ */

const projectLinks = [
    {
        label: 'GARS Robotics',
        href: GARS,
        external: true
    },
    {
        label: 'STAY HUB',
        href: '#projects'
    },
    {
        label: 'Discover Mysore',
        href: '#projects'
    },
    {
        label: 'Hospital Management',
        href: '#projects'
    }
];

const exploreLinks = [
    {
        label: 'About',
        href: '#about'
    },
    {
        label: 'Technologies',
        href: '#identity'
    },
    {
        label: 'Selected Work',
        href: '#projects'
    },
    {
        label: 'Education',
        href: '#education'
    }
];

const connectLinks = [
    {
        label: 'Email',
        href: `mailto:${EMAIL}`
    },
    {
        label: 'GitHub',
        href: GITHUB,
        external: true
    },
    {
        label: 'Live Website',
        href: GARS,
        external: true
    }
];

function FooterColumn({ title, links }) {
    return (
        <nav
            className="vf-column"
            aria-label={title}
        >
            <h3>{title}</h3>

            <ul>
                {links.map(link => (
                    <li key={`${title}-${link.label}`}>
                        <a
                            href={link.href}
                            target={
                                link.external
                                    ? '_blank'
                                    : undefined
                            }
                            rel={
                                link.external
                                    ? 'noopener noreferrer'
                                    : undefined
                            }
                        >
                            {link.label}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

/* ============================================
   EMAIL CONTACT FORM
============================================ */

function ContactForm() {
    const [address, setAddress] = useState('');
    const [feedback, setFeedback] = useState('');

    const compose = event => {
        event.preventDefault();

        const normalized = address.trim();

        const input =
            event.currentTarget.elements.namedItem(
                'visitorEmail'
            );

        if (
            !normalized ||
            !input?.validity.valid
        ) {
            setFeedback(
                'Please enter a valid email address.'
            );

            input?.focus();

            return;
        }

        const subject = encodeURIComponent(
            'Portfolio inquiry'
        );

        const body = encodeURIComponent(
            `Hi Varun,

I would like to connect.

My email: ${normalized}`
        );

        setFeedback(
            'Opening your email application. Please send the composed email there.'
        );

        window.location.href =
            `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    };

    return (
        <div className="vf-contact-box">
            <h3>Start a conversation</h3>

            <form
                className="vf-email-form"
                onSubmit={compose}
                noValidate
            >
                <label
                    className="vf-sr"
                    htmlFor="vf-visitor-email"
                >
                    Your email address
                </label>

                <input
                    id="vf-visitor-email"
                    name="visitorEmail"
                    type="email"
                    autoComplete="email"
                    placeholder="yourname@example.com"
                    value={address}
                    onChange={event => {
                        setAddress(event.target.value);

                        if (feedback) {
                            setFeedback('');
                        }
                    }}
                    required
                />

                <button
                    type="submit"
                    aria-label="Compose an email to Varun"
                >
                    <ArrowIcon />
                </button>
            </form>

            <p className="vf-note">
                Opens your email app. Nothing is stored.
            </p>

            <p
                className="vf-feedback"
                role="status"
                aria-live="polite"
            >
                {feedback}
            </p>
        </div>
    );
}

/* ============================================
   CALL TO ACTION
============================================ */

function FooterCTA() {
    return (
        <div className="vf-cta vf-inner">
            <div className="vf-copy">
                <div className="vf-pill vf-enter">
                    <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            d="
                m12 2
                1.8 7.2
                L21 11
                l-7.2 1.8
                L12 20
                l-1.8-7.2
                L3 11
                l7.2-1.8
                L12 2Z
              "
                        />
                    </svg>

                    OPEN TO OPPORTUNITIES
                </div>

                <h2 id="vf-title">
                    <span>
                        <b>Let's build something</b>
                    </span>

                    <span>
                        <b>meaningful.</b>
                    </span>
                </h2>

                <p className="vf-description vf-enter">
                    I'm Varun Hosapet, a Computer Science graduate
                    interested in frontend engineering, software
                    development and building useful digital
                    experiences. Let's create something together.
                </p>

                <a
                    className="vf-button vf-enter"
                    href={`mailto:${EMAIL}`}
                >
                    Get in touch

                    <ArrowIcon />
                </a>
            </div>

            <div
                className="vf-editor"
                aria-hidden="true"
            >
                <img
                    src={EDITOR}
                    alt=""
                    width="912"
                    height="700"
                    loading="lazy"
                    decoding="async"
                />
            </div>
        </div>
    );
}

/* ============================================
   BOTTOM BRAND VISUAL
============================================ */

function FooterBottom() {
    return (
        <div className="vf-bottom">
            <img
                className="vf-hand vf-hand-left"
                src={LEFT_HAND}
                width="582"
                height="290"
                alt=""
                loading="lazy"
                decoding="async"
            />

            <p className="vf-copyright">
                © 2026 <span>/</span> Varun Hosapet{' '}
                <span>/</span> Software Developer
            </p>

            <img
                className="vf-hand vf-hand-right"
                src={RIGHT_HAND}
                width="558"
                height="328"
                alt=""
                loading="lazy"
                decoding="async"
            />

            <div
                className="vf-wordmark"
                aria-hidden="true"
            >
                VARUN
            </div>
        </div>
    );
}

/* ============================================
   MAIN PORTFOLIO FOOTER
============================================ */

export default function PortfolioFooter() {
    return (
        <section
            className="vf"
            id="contact"
            aria-labelledby="vf-title"
        >
            <FooterCTA />

            <footer className="vf-footer">
                <div className="vf-inner vf-grid">
                    <FooterBrand />

                    <FooterColumn
                        title="Projects"
                        links={projectLinks}
                    />

                    <FooterColumn
                        title="Explore"
                        links={exploreLinks}
                    />

                    <FooterColumn
                        title="Connect"
                        links={connectLinks}
                    />

                    <ContactForm />
                </div>

                <FooterBottom />
            </footer>
        </section>
    );
}