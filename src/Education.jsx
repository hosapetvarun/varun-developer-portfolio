import './Education.css';

const education = [
    {
        number: '01',
        level: "BACHELOR'S DEGREE",
        title: 'Computer Science & Engineering',
        institution: "Bachelor's Degree",
        year: '2023 - 2026',
        description:
            'Building knowledge in programming, software development and computer science.'
    },
    {
        number: '02',
        level: 'DIPLOMA',
        title: 'Mechanical Engineering',
        institution:
            'Government Tool Room & Training Centre (GTTC)',
        year: '2019 - 2023',
        description:
            'Developed a foundation in engineering through technical education and practical learning.'
    },
    {
        number: '03',
        level: 'SSLC / CLASS 10',
        title: 'Secondary School Education',
        institution:
            'ADARSHA VIDYALAYA (RMSA), BADAMI',
        year: '2019',
        description:
            'Completed secondary school education and established the foundation for further studies.'
    }
];

const VIDEO_URL =
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4';

function EducationCard({ item }) {
    return (
        <article
            className={`education-glass-card education-card-${item.number}`}
        >
            <div className="education-card-top">
                <span>{item.level}</span>
                <span>{item.number}</span>
            </div>

            <div className="education-card-body">
                <span className="education-year">
                    {item.year}
                </span>

                <h3>{item.title}</h3>

                <p className="education-institution">
                    {item.institution}
                </p>

                <p className="education-description">
                    {item.description}
                </p>
            </div>

            
        </article>
    );
}

export default function Education() {
    return (
        <section
            id="education"
            className="education-section"
            aria-labelledby="education-title"
        >
            <video
                className="education-video"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
            >
                <source
                    src={VIDEO_URL}
                    type="video/mp4"
                />
            </video>

            <div
                className="education-overlay"
                aria-hidden="true"
            />

            <div className="education-content">
                <header className="education-heading">
                    

                    <h2 id="education-title">
                        My learning
                        <br />
                        <em>journey.</em>
                    </h2>

                    
                </header>

                <div className="education-cards">
                    {education.map(item => (
                        <EducationCard
                            key={item.number}
                            item={item}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}