import { Router } from "express";
import { SitemapStream, streamToPromise } from "sitemap";
import { createGzip } from "zlib";

const router = Router();

let sitemapCache = null;
let sitemapCacheTime = 0; // Timestamp of last generation
const CACHE_DURATION = 1000 * 60 * 60 * 12; // 12 hours

const logos = [
  {
    id: "adobe-xd",
    name: "Adobe XD",
  },
  {
    id: "bootstrap",
    name: "Bootstrap",
  },
  {
    id: "couchdb",
    name: "Couch DB",
  },
  {
    id: "css",
    name: "CSS",
  },
  {
    id: "docker",
    name: "Docker",
  },
  {
    id: "ejs",
    name: "EJS",
  },
  {
    id: "express-js",
    name: "Express.js",
  },
  {
    id: "figma",
    name: "Figma",
  },
  {
    id: "github",
    name: "Github",
  },
  {
    id: "html",
    name: "HTML",
  },
  {
    id: "java",
    name: "Java",
  },
  {
    id: "javascript",
    name: "JS",
  },
  {
    id: "jquery",
    name: "JQuery",
  },
  {
    id: "less",
    name: "LESS",
  },
  {
    id: "MinIO",
    name: "MinIO",
  },
  {
    id: "mysql",
    name: "MySQL",
  },
  {
    id: "nginx",
    name: "Nginx",
  },
  {
    id: "node-js",
    name: "Node.js",
  },
  {
    id: "php",
    name: "PHP",
  },
  {
    id: "podman",
    name: "Podman",
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
  },
  {
    id: "pytest",
    name: "Pytest",
  },
  {
    id: "python",
    name: "Python",
  },
  {
    id: "react-js",
    name: "React.js",
  },
  {
    id: "redis",
    name: "Redis",
  },{
    id: "render",
    name: "Render",
  },
  {
    id: "ruby",
    name: "Ruby",
  },
  {
    id: "sass",
    name: "SASS",
  },
  {
    id: "selenium",
    name: "Selenium",
  },
  {
    id: "skeleton",
    name: "Skeleton",
  },
  {
    id: "svelte",
    name: "Svelte",
  },
  {
    id: "tailwind",
    name: "Tailwind",
  },
  {
    id: "unittest",
    name: "Unittest",
  },
  {
    id: "wordpress",
    name: "Wordpress",
  },
  {
    id: "xml",
    name: "XML",
  },
]

router.get("/sitemap.xml", async (req, res) => {
  res.header("Content-Type", "application/xml");
  res.header("Content-Encoding", "gzip");
  res.header("Cache-Control", "public, max-age=43200"); // 12 hours

  // Serve from cache if still valid
  if (sitemapCache && Date.now() - sitemapCacheTime < CACHE_DURATION) {
    console.log("Serving sitemap from cache");
    return res.send(sitemapCache);
  }

  try {
    console.log("Generating new sitemap...");

    const sitemapStream = new SitemapStream({
      hostname: "https://katiewiessfelt.onrender.com",
    });
    const gzipStream = sitemapStream.pipe(createGzip());

    sitemapStream.write({ url: "/", changefreq: "monthly", priority: 1.0 });
    sitemapStream.write({
      url: "/about",
      changefreq: "monthly",
      priority: 0.8,
    });
    sitemapStream.write({
      url: "/projects",
      changefreq: "monthly",
      priority: 0.8,
    });
    sitemapStream.write({
      url: "/work-history",
      changefreq: "monthly",
      priority: 0.8,
    });

    const projects = [
      { slug: "TIBI", lastmod: "2025-10-09" },
      { slug: "bed-and-biscuits", lastmod: "2025-10-09" },
      { slug: "portfolio", lastmod: "2025-10-09" },
    ];

    projects.forEach((project) => {
      sitemapStream.write({
        url: `/projects/${project.slug}`,
        changefreq: "monthly",
        priority: 0.7,
        lastmodISO: project.lastmod,
      });
    });

    sitemapStream.end();

    // Convert to buffer and cache it
    const buffer = await streamToPromise(gzipStream);
    sitemapCache = buffer;
    sitemapCacheTime = Date.now();

    // Send response
    res.send(buffer);
  } catch (err) {
    console.error("Error generating sitemap:", err);
    res.status(500).end();
  }
});

router.get("/robots.txt", (req, res) => {
  res.type("text/plain");
  res.send(
    `User-agent: *<br/>
    Allow: /<br/>
    Sitemap: https://katiewiessfelt.onrender.com/api/sitemap.xml`,
  );
});


router.get("/navigation", (req, res) => {
  res.json(
    [
      {
        title: "home",
        id: "home",
        href: "/"
      },
      {
        title: "projects",
        id: "projects",
        href: "/projects",
        dropdown: [
          {
            title: "Castle CMS",
            badge: "code",
            links: [
              {
                title: "SHA256",
                href: "https://github.com/castlecms/castle.cms/pull/553"
              },
              {
                title: "Fix Celery",
                href: "https://github.com/castlecms/castle.cms/pull/554"
              },
              {
                title: "Dynamic Form",
                href: "https://github.com/castlecms/castle.cms/pull/572"
              },
              {
                title: "Open AI",
                href: "https://github.com/castlecms/castle.cms/pull/580"
              },
              {
                title: "Fix Upload File Form",
                href: "https://github.com/castlecms/castle.cms/pull/583"
              },
              {
                title: "Query Listing",
                href: "https://github.com/castlecms/castle.cms/pull/612"
              },
            ]
          },
          {
            title: "Personal Projects",
            links: [
              {
                title: "TIBI",
                href: "/projects/TIBI"
              },
              {
                title: "Bed and Biscuits",
                href: "/projects/bed-and-biscuits"
              },
              {
                title: "Portfolio",
                href: "/projects/portfolio"
              },
            ]
          }
        ]
      },
      {
        title: "work history",
        id: "experience"
      },
      {
        title: "about",
        id: "about"
      }
    ]
  )
});

// skills graph on home page
router.get("/skills-graph", (req, res) => {
  res.json({
    name: "Skills",
    color: 0x00ffff, // cyan
    children: [
      {
        name: "Languages",
        color: 0xff7700, // orange
        children: [
          {
            name: "Frontend",
            children: [
              {
                name: "Node.js",
                value: 7,
                image: "/images/logos/node-js.png",
                experience: [
                  {
                    label: "Personal Project: Portfolio",
                    link: "https://github.com/katiewiessfelt/portfolio",
                  },
                  { label: "Nine by Six", years: 1, link: "/work-history#9x6" },
                ],
              },
              {
                name: "Svelte",
                value: 6,
                image: "/images/logos/svelte.png",
                experience: [{ label: "Personal Project: TIBI" }],
              },
              {
                name: "React",
                value: 5,
                image: "/images/logos/react-js.png",
                experience: [
                  {
                    label: "Personal Project: Bed and Biscuits",
                    link: "https://github.com/katiewiessfelt/bed-and-biscuits",
                  },
                  { label: "School, UW-Stevens Point: Capstone", years: 0.5 },
                ],
              },
              {
                name: "Wordpress",
                value: 5,
                image: "/images/logos/wordpress.png",
                experience: [
                  { label: "WIPPS", years: 1.5, link: "/work-history#wipps" },
                  {
                    label: "Nine by Six",
                    years: 1.5,
                    link: "/work-history#9x6",
                  },
                ],
              },
              {
                name: "HTML",
                value: 8,
                image: "/images/logos/html.png",
                experience: [
                  { label: "School, UW-Stevens Point", years: 1 },
                  {
                    label: "Wildcard",
                    years: 2.5,
                    link: "/work-history#wildcard-intern",
                  },
                  {
                    label: "Nine by Six",
                    years: 1.5,
                    link: "/work-history#9x6",
                  },
                ],
              },
              {
                name: "JS",
                image: "/images/logos/javascript.png",
                experience: [
                  { label: "School, UW-Stevens Point", years: 1 },
                  {
                    label: "Wildcard",
                    years: 2.5,
                    link: "/work-history#wildcard-intern",
                  },
                  {
                    label: "Nine by Six",
                    years: 1.5,
                    link: "/work-history#9x6",
                  },
                ],
                children: [
                  {
                    name: "jQuery",
                    value: 8,
                    image: "/images/logos/jquery.png",
                    experience: [
                      { label: "School, UW-Stevens Point", years: 1 },
                      {
                        label: "Wildcard",
                        years: 2.5,
                        link: "/work-history#wildcard-intern",
                      },
                      {
                        label: "Nine by Six",
                        years: 1.5,
                        link: "/work-history#9x6",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            name: "Backend",
            children: [
              {
                name: "XML",
                value: 5,
                image: "/images/logos/xml.png",
                experience: [
                  {
                    label: "Wildcard",
                    years: 2,
                    link: "/work-history#wildcard",
                  },
                ],
              },
              {
                name: "Express.js",
                value: 7,
                image: "/images/logos/express-js.png",
                experience: [
                  {
                    label: "Personal Project: Portfolio",
                    link: "https://github.com/katiewiessfelt/portfolio",
                  },
                  { label: "Nine by Six", years: 1, link: "/work-history#9x6" },
                ],
              },
              {
                name: "Python",
                value: 8,
                image: "/images/logos/python.png",
                experience: [
                  {
                    label: "Wildcard",
                    years: 2.5,
                    link: "/work-history#wildcard-intern",
                  },
                ],
              },
              {
                name: "PHP",
                value: 7,
                image: "/images/logos/php.png",
                experience: [
                  { label: "School, UW-Stevens Point", years: 0.5 },
                  {
                    label: "Nine by Six",
                    years: 1.5,
                    link: "/work-history#9x6",
                  },
                ],
              },
              {
                name: "Java",
                value: 4,
                image: "/images/logos/java.png",
                experience: [{ label: "School, UW-Stevens Point", years: 1 }],
              },
              {
                name: "Ruby",
                value: 4,
                image: "/images/logos/ruby.png",
              },
            ],
          },
        ],
      },
      {
        name: "Styling",
        color: 0xffff00, // yellow
        children: [
          {
            name: "CSS",
            image: "/images/logos/css.png",
            experience: [
              { label: "School, UW-Stevens Point", years: 1.5 },
              {
                label: "Wildcard",
                years: 2.5,
                link: "/work-history#wildcard-intern",
              },
              { label: "Nine by Six", years: 1.5, link: "/work-history#9x6" },
            ],
            children: [
              {
                name: "LESS",
                value: 4,
                image: "/images/logos/less.png",
                experience: [
                  {
                    label: "Wildcard",
                    years: 2.5,
                    link: "/work-history#wildcard-intern",
                  },
                ],
              },
              {
                name: "SASS",
                value: 4,
                image: "/images/logos/sass.png",
                experience: [
                  {
                    label: "Wildcard",
                    years: 2.5,
                    link: "/work-history#wildcard-intern",
                  },
                  {
                    label: "Nine by Six",
                    years: 1.5,
                    link: "/work-history#9x6",
                  },
                ],
              },
            ],
          },
          {
            name: "Tailwind",
            value: 4,
            image: "/images/logos/tailwind.png",
            experience: [{ label: "Personal Project: TIBI" }],
          },
          {
            name: "Skeleton",
            value: 4,
            image: "/images/logos/skeleton.png",
            experience: [{ label: "Personal Project: TIBI" }],
          },
          {
            name: "Bootstrap",
            value: 8,
            image: "/images/logos/bootstrap.png",
            experience: [
              { label: "School, UW-Stevens Point", years: 1 },
              {
                label: "Wildcard",
                years: 2.5,
                link: "/work-history#wildcard-intern",
              },
              { label: "Nine by Six", years: 1.5, link: "/work-history#9x6" },
            ],
          },
        ],
      },
      {
        name: "UI/UX",
        color: 0x00ff00, // green
        children: [
          {
            name: "AdobeXD",
            value: 5,
            image: "/images/logos/adobe-xd.png",
            experience: [{ label: "School, UW-Stevens Point", years: 1 }],
          },
          {
            name: "Figma",
            value: 7,
            image: "/images/logos/figma.png",
            experience: [
              { label: "School, UW-Stevens Point", years: 1 },
              {
                label: "Coursera: Create a High-Fidelity Prototype with Figma",
              },
              { label: "Personal Projects: Wireframing", link: "/projects" },
            ],
          },
        ],
      },
      {
        name: "Testing",
        color: 0x8a2be2, // purple
        children: [
          {
            name: "Cypress",
            value: 4,
            image: "images/logos/cypress.png",
            experience: [
              {
                label:
                  "Coursera: Cypress UI automation testing for absolute beginners",
              },
            ],
          },
          {
            name: "UnitTest",
            value: 8,
            image: "images/logos/unittest.png",
            experience: [
              {
                label: "Wildcard",
                years: 2.5,
                link: "/work-history#wildcard-intern",
              },
            ],
          },
          {
            name: "Pytest",
            value: 6,
            image: "images/logos/pytest.png",
            experience: [
              {
                label: "Wildcard",
                years: 1,
                link: "/work-history#wildcard-intern",
              },
            ],
          },
          {
            name: "Selenium",
            value: 6,
            image: "images/logos/selenium.png",
            experience: [
              { label: "Wildcard", years: 1, link: "/work-history#wildcard" },
            ],
          },
          {
            name: "MinIO",
            value: 6,
            image: "images/logos/MinIO.png",
            experience: [
              { label: "Wildcard", years: 1, link: "/work-history#wildcard" },
            ],
          },
        ],
      },
      {
        name: "Database",
        color: 0x0000ff, // blue
        children: [
          {
            name: "Github",
            value: 7,
            image: "images/logos/github.png",
            experience: [
              { label: "School, UW-Stevens Point", years: 0.5 },
              {
                label: "Wildcard",
                years: 2.5,
                link: "/work-history#wildcard-intern",
              },
              { label: "Nine by Six", years: 1.5, link: "/work-history#9x6" },
            ],
          },
          {
            name: "Nginx",
            value: 4,
            image: "images/logos/nginx.png",
          },
          {
            name: "NoSQL",
            children: [
              {
                name: "Redis",
                value: 6,
                image: "images/logos/redis.png",
                experience: [
                  {
                    label: "Wildcard",
                    years: 1.5,
                    link: "/work-history#wildcard",
                  },
                  { label: "Personal Project: TIBI" },
                ],
              },
              {
                name: "CouchDB",
                value: 7,
                image: "/images/logos/couchdb.png",
                experience: [
                  {
                    label: "Wildcard",
                    years: 1.5,
                    link: "/work-history#wildcard",
                  },
                ],
              },
            ],
          },
          {
            name: "Relational",
            children: [
              {
                name: "PostgreSQL",
                value: 4,
                image: "images/logos/postgresql.png",
                experience: [
                  {
                    label: "Wildcard",
                    years: 0.5,
                    link: "/work-history#wildcard-intern",
                  },
                ],
              },
              {
                name: "MySQL",
                value: 7,
                image: "/images/logos/mysql.png",
                experience: [
                  {
                    label: "Nine by Six",
                    years: 1.5,
                    link: "/work-history#9x6",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        name: "Containers",
        color: 0xff00ff, // pink
        children: [
          {
            name: "Docker",
            value: 7,
            image: "images/logos/docker.png",
            experience: [
              {
                label: "Wildcard",
                years: 2.5,
                link: "/work-history#wildcard-intern",
              },
              { label: "Nine by Six", years: 1.5, link: "/work-history#9x6" },
            ],
          },
          {
            name: "Podman",
            value: 7,
            image: "images/logos/podman.png",
            experience: [
              {
                label: "Wildcard",
                years: 2.5,
                link: "/work-history#wildcard-intern",
              },
              { label: "Nine by Six", years: 1.5, link: "/work-history#9x6" },
            ],
          },
        ],
      },
    ],
  });
});

router.get("/work-history", (req, res) => {
  res.json([
    {
      title: "Junior Web Developer",
      id: "9x6",
      company: "Nine by Six, Remote",
      date: "September 2024 - Present",
      description: [
        "Contribute to the design, development, and maintenance of dynamic web applications and websites",
        "Develop clean, efficient, and well-documented code using HTML, CSS, and JavaScript, ensuring responsiveness and functionality",
        "Collaborate with senior developers to troubleshoot and implement features aligned with performance and functional requirements",
        "Participate in code reviews to enhance code quality and provide constructive feedback to peers",
        "Identify, debug, and resolve user-reported and testing-found issues",
        "Assist with integrating third-party APIs and services into applications",
        "Stay updated on industry trends and technologies to enhance skill set and project outcomes",
        "Utilize Git for version control and collaborate effectively within a team environment",
      ],
    },
    {
      title: "Web Developer",
      id: "wildcard",
      company: "Wildcard Corp., Stevens Point, WI",
      date: "June 2022 - October 2024",
      description: [
        "Provide programming solutions and time-sensitive support for enterprise-level and major customers",
        "Collaborate with project managers, programmers, systems developers, and web designers throughout the website development process",
        "Resolve complex technical design issues and conduct root cause analysis of system problems",
        "Offer input and advice on company projects",
        "Code, test, debug, and document software procedures and testing",
        "Design new software, develop prototypes, and experiment with new applications; modify, expand, and update existing applications",
        "Research the latest news and techniques in software design and development",
        "Plan and implement new software solutions across diverse platforms and frameworks",
        "Mentor interns with weekly check-ins to address questions and blockers",
        "Delegate tasks to ensure continued project development",
        "Review pull requests and provide suggestions for improving code efficiency",
      ],
    },
    {
      title: "Web Developer Intern",
      id: "wildcard-intern",
      company: "Wildcard Corp., Stevens Point, WI",
      date: "January 2022 - June 2022",
      description: [
        "Write reusable, testable, and efficient code",
        "Construct, test, and develop custom web applications for client and corporate use",
        "Diagnose and fix programming issues and bugs",
        "Learn and utilize open-source tools for websites",
        "Contribute effectively as a member of an agile development team",
        "Develop and expand programming language knowledge and skills",
      ],
    },
    {
      title: "Student Web/Game Developer",
      id: "uwsp-land-education",
      company: "UWSP Center for Land Use Education, Stevens Point, WI",
      date: "September 2021 - January 2022",
      description: [
        "Converted a physical board game to an online platform using Construct 3",
        "Provided regular updates to the development team and ensuring project milestones were met on time",
      ],
    },
    {
      title: "Information Technology Specialist",
      id: "wipps",
      company: "Wisconsin Institute for Public Policy and Service (WIPPS)",
      date: "September 2020 - January 2022",
      description: [
        "Managed and updated the WIPPS website, including maintaining event pages, coordinating updates, and ensuring that the website effectively supported organizational activities",
        "Oversaw database management and facilitated the technology needs of the staff",
        "Contributed to the smooth operation of conferences and other events",
      ],
    },
  ])
});

// PROJECTS
router.get("/projects", (req, res) => {
  res.json(
    [
      {
        title: "Castle CMS",
        href: "https://castlecms.io",
        snippet: "Backend contributions in Python for CastleCMS, a custom content management system by Wildcard Corp.",
        description: "I contributed Python code across several backend repositories supporting CastleCMS, a custom content management system developed by Wildcard Corp. My work focused on enhancing backend functionality, maintaining clean and scalable code, and ensuring smooth integration within the larger system architecture. This project deepened my experience working within established codebases and collaborating on enterprise-level software.",
        image: "/images/logos/CastleCMS.png",
        alt: "Castle CMS logo",
        links: [
          {
            title: "sha256",
            href: "https://github.com/castlecms/castle.cms/pull/553",
          },
          {
            title: "Fix celery",
            href: "https://github.com/castlecms/castle.cms/pull/554",
          },
          {
            title: "Dynamic form",
            href: "https://github.com/castlecms/castle.cms/pull/572",
          },
          {
            title: "Open AI",
            href: "https://github.com/castlecms/castle.cms/pull/580",
          },
          {
            title: "Fix upload file form",
            href: "https://github.com/castlecms/castle.cms/pull/583",
          },
          {
            title: "Query Listing",
            href: "https://github.com/castlecms/castle.cms/pull/612",
          }
        ]
      },
      {
        title: "Personal Projects",
        snippet: "A collection of personal projects showcasing design, problem-solving, and web development skills.",
        description: "I enjoy exploring new technologies and sharpening my skills through personal projects. The following projects reflect my ability to learn independently, take ideas from concept to code, and apply both design and development practices across different contexts.",
        image: "/images/logos/katieWiessfelt.png",
        alt: "Katie Wiessfelt logo",
        links: [
          {
            title: "Bed and Biscuits",
            href: "/projects/bed-and-biscuits",
          },
          {
            title: "Portfolio",
            href: "/projects/portfolio",
          },
          {
            title: "TIBI",
            href: "/projects/TIBI",
          },
        ]
      },
    ]
  )
})

router.get("/projects/bed-and-biscuits", (req, res) => {
  const language_list = ["Figma", "HTML", "CSS", "Bootstrap", "JS", "React.js", "Github"]
  const languages = language_list.map(name => logos.find(logo => logo.name === name))

  res.json(
    {
        title: "Bed and Biscuits",
        imgsrc: "/images/projects/bed-and-biscuits",
        languages: languages,
        url: "https://katiewiessfelt.github.io/bed-and-biscuits/",
        giturl: "https://github.com/katiewiessfelt/bed-and-biscuits",
        wireframes:[
          {
            title: "Mood Board",
            src: "moodBoard.png",
          },
          {
            title: "Home Page",
            src: "home.png",
          },
          {
            title: "Bakery",
            src: "bakery.png",
          },
          {
            title: "Menu Display",
            src: "menuDisplay.png",
          },
          {
            title: "Boarding",
            src: "boarding.png",
          },
          {
            title: "Boarding Member Page",
            src: "boardingMemberPage.png",
          },
          {
            title: "About Page",
            src: "about.png",
          },
        ],
        description: [
          `Bed & Biscuits is a responsive React website I designed and developed to showcase a fictional dog boarding and daycare business. From designing the interface to building reusable React components and deploying the finished application with GitHub Pages, the project gave me hands-on experience with the full front-end development lifecycle. Built using React, HTML, CSS, and JavaScript, it focuses on responsive design and a clean, intuitive user experience across desktop and mobile devices while strengthening my ability to structure React applications and translate high-fidelity designs into maintainable code.`,
        ],
        learned: [
          `This project strengthened my understanding of React's component-based architecture and reinforced the importance of reusable components, responsive layouts, and writing clean, maintainable front-end code.`,
        ],
      }
  )
})

router.get("/projects/portfolio", (req, res) => {
  const language_list = ["Figma", "HTML", "CSS", "Bootstrap", "JS", "Node.js", "Express.js", "Github", "Render"]
  const languages = language_list.map(name => logos.find(logo => logo.name === name))

  res.json(
    {
        title: "Portfolio",
        imgsrc: "/images/projects/portfolio",
        languages: languages,
        url: "/",
        giturl: "https://github.com/katiewiessfelt/portfolio",
        wireframes:[
          {
            title: "Home Page",
            src: "Home.png",
          },
          {
            title: "Experience",
            src: "Experience.png",
          },
          {
            title: "Portfolio",
            src: "Portfolio.png",
          },
        ],
        description: [
          `Personal Portfolio Website is a full-stack portfolio application that I designed and developed from scratch to showcase my projects, technical skills, and professional experience. Built with Node.js, Express.js, HTML, CSS, JavaScript, Bootstrap, and EJS, the site features dynamic project rendering, reusable templates, responsive layouts, and interactive UI components. I deployed the application on Render, gaining experience with deploying and maintaining a server-rendered web application. The project also gave me the opportunity to deepen my knowledge of Express.js, improve my backend development skills, and create a maintainable architecture that I continue to expand with new features and projects.`,
        ],
        learned: [
          `This project strengthened my understanding of Express.js, server-side rendering with EJS, and organizing a full-stack application for long-term maintainability. I gained experience deploying and managing a Node.js application on Render, creating reusable layouts and components, and designing a responsive user interface that works well across desktop and mobile devices. It also reinforced the importance of planning application structure early to make future updates and new project additions much easier.`,
        ]
      }
  )
})

router.get("/projects/TIBI", (req, res) => {
  const language_list = ["Figma", "HTML", "CSS", "Skeleton", "Tailwind", "JS", "Svelte", "Redis", "Github", "Docker"]
  const languages = language_list.map(name => logos.find(logo => logo.name === name))

  res.json(
    {
        title: "TIBI",
        imgsrc: "/images/projects/TIBI",
        languages: languages,
        url: "",
        giturl: "",
        wireframes:[
          {
            title: "Login V1",
            src: "login1.png",
          },
          {
            title: "Login V2",
            src: "login2.png",
          },
          {
            title: "Login V3",
            src: "login3.png",
          },
          {
            title: "Login V4",
            src: "login4.png",
          },
          {
            title: "Login V6",
            src: "login6.png",
          },
          {
            title: "Login V7",
            src: "login7.png",
          },
        ],
        description: [
          `I contributed to the frontend development of the TIBI web application, a financial reporting platform designed to visualize and organize transaction data. My primary focus was building user-facing features, supporting early-stage development through mock data, and helping shape the UI/UX through wireframing and implementation.`,
          `I created Figma wireframes to define layout structure and interaction patterns for key parts of the application, including tabbed reporting views, transaction breakdowns, and data visualization dashboards. These designs informed the development of reusable SvelteKit components and helped establish a consistent interface across multiple reporting modes (e.g., simple and detailed views).`,
          `On the implementation side, I built and maintained frontend components using SvelteKit, Tailwind CSS, and Skeleton UI. This included dynamic tables, responsive layouts, and chart-based visualizations for financial data. I worked within a component-driven architecture to ensure the UI remained modular and adaptable as features evolved.`,
          `To support frontend development before backend completion, I created structured mock datasets that simulated real API responses. This allowed the UI to be fully built and tested independently of backend availability and ensured consistent data flow across different views.`,
          `Additionally, I implemented a Redis-based caching layer on the frontend-facing side of the application to reduce redundant requests and minimize load on the backend during development. This improved performance during development and supported a smoother iteration cycle while the API was still evolving.`,
        ],
        learned: [
          `This project strengthened my ability to translate early-stage product ideas into functional frontend systems. Working with Figma improved my understanding of how design decisions impact component structure, layout hierarchy, and user interaction flow.`,
          `I gained hands-on experience building scalable frontend applications using SvelteKit, particularly in managing reusable components and structuring dynamic, data-driven interfaces. Working with Tailwind CSS and Skeleton UI improved my ability to rapidly build consistent, responsive designs while maintaining clean and maintainable styling practices.`,
          `Creating mock datasets helped me better understand how to model real-world API responses and design frontend logic that can adapt as backend systems evolve. This improved my ability to build independently of backend constraints while still maintaining realistic data flow.`,
          `I also learned how caching strategies like Redis can be used to optimize performance and reduce unnecessary load on backend systems, giving me a better understanding of data flow and efficiency considerations in full-stack architectures.`,
          `Overall, the project strengthened my skills in UI/UX implementation, frontend architecture, and bridging design and engineering through structured data modeling and performance-conscious development practices.`,
        ],
      }
  )
})

export default router;
