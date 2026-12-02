// Mô hình dữ liệu CV + dữ liệu mẫu (lấy từ data/CV-NguyenThanhThien.pdf).
// File này dùng chung cho server và client nên không import module Node ở đây.

export type CvLink = { label: string; url: string };

export type CvExperience = {
  title: string;
  company: string;
  period: string;
  place: string;
  skills: string;
  /** Mỗi phần tử là 1 gạch đầu dòng. Dòng bắt đầu bằng "- " là gạch con. */
  bullets: string[];
};

export type CvProject = {
  name: string;
  link: string;
  bullets: string[];
  technologies: string;
};

export type CvSkill = { label: string; value: string };

export type CvEducation = {
  degree: string;
  school: string;
  period: string;
  major: string;
};

export type CvLanguage = { name: string; level: string };

export type CvData = {
  /** Ảnh đại diện dạng data URL (data:image/...;base64,...). Rỗng = không có ảnh. */
  photo: string;
  name: string;
  location: string;
  email: string;
  phone: string;
  links: CvLink[];
  summary: string;
  experience: CvExperience[];
  projects: CvProject[];
  skills: CvSkill[];
  education: CvEducation[];
  languages: CvLanguage[];
};

export const emptyExperience = (): CvExperience => ({
  title: "",
  company: "",
  period: "",
  place: "",
  skills: "",
  bullets: [""],
});
export const emptyProject = (): CvProject => ({ name: "", link: "", bullets: [""], technologies: "" });
export const emptySkill = (): CvSkill => ({ label: "", value: "" });
export const emptyEducation = (): CvEducation => ({ degree: "", school: "", period: "", major: "" });
export const emptyLanguage = (): CvLanguage => ({ name: "", level: "" });
export const emptyLink = (): CvLink => ({ label: "", url: "" });

export const defaultCv: CvData = {
  photo: "",
  name: "Nguyen Thanh Thien",
  location: "Ngu Hanh Son, Da Nang",
  email: "thanhthien0706.developer@gmail.com",
  phone: "0373245002",
  links: [
    { label: "github.com/thanhthien0706", url: "https://github.com/thanhthien0706" },
    { label: "thanhthien-profile.vercel.app", url: "https://thanhthien-profile.vercel.app" },
  ],
  summary:
    "Full-stack Developer with 3+ years of experience delivering robust, scalable web applications. Proficient in modern frontend/backend stacks, Docker-based containerization, CI/CD workflows, and AI-assisted engineering (Cursor, Claude) to accelerate high-quality software delivery, actively aiming toward a Solution Architect role.",
  experience: [
    {
      title: "Freelancer Developer",
      company: "Freelance",
      period: "Jan 2022 - Present",
      place: "Freelance",
      skills: "HTML5/CSS3, SASS, React, Node.js, Vue, JavaScript, TypeScript, Cursor, Claude",
      bullets: [
        "Built and customized responsive websites and high-converting landing pages for 15+ clients, cutting turnaround time by 40% using AI-assisted engineering workflows (Cursor, Claude).",
        "Developed custom automation scripts and RESTful data-dispatching tools (Node.js) to automate business processes, saving clients an average of 10+ hours per week of manual data entry.",
        "Maintained a 100% on-time milestone completion rate and over 95% client satisfaction score across all contract deliverables.",
        "Leveraged **Claude** for rapid prototyping, architecture brainstorming, complex debugging, and unit test generation, improving delivery speed by over 40%.",
        "Set up lightweight Docker environments and automated deployment scripts for client applications, ensuring consistent cross-environment parity and zero configuration drift.",
      ],
    },
    {
      title: "SOFTWARE ENGINEER",
      company: "Napa Global",
      period: "Sep 2022 - Jun 2026",
      place: "Da Nang",
      skills: "ASP.Net, C#, Reactjs, Javascript, Typescript, SQL Server, Nodejs, Nestjs, Nextjs, SSRS, SSIS, CI/CD, Azure...",
      bullets: [
        "Participated in the development of a blockchain project using Golang, focused on USDT trading.",
        "Collaborated with a cross-functional team to deliver a product tracking system for Seven-Eleven stores, enhancing inventory management efficiency.",
        "Develop products to track imported and exported products at Seven-Eleven stores.",
        "Participate in database design and solutions for the project.",
        "Participate in maintaining and developing features of old projects, such as: Adding features to the Access App, creating / Editing reports with Report Builder / SSRS, and creating/editing automatic jobs of SSIS.",
        "Containerized microservices/services supported setting up CI/CD pipelines for automated deployments across Staging and Production environments (Microsoft Azure), minimizing deployment downtime",
        "Reduced website load time (from 15 minutes to 3 minutes) through content optimization and implementation of lazy loading techniques, helping to improve user experience, and solving timeout and out-of-memory issues.",
        "Participate in projects following the Agile Scrum model.",
        "Integrate the login feature with Microsoft Azure and Sync data from Stripe.",
        "Perfecting the UI from Figma",
      ],
    },
    {
      title: "JUNIOR SOFTWARE ENGINEER",
      company: "Da Nang Statistics Office",
      period: "Aug 2025 - Dec 2025",
      place: "Da Nang",
      skills: "Typescript, C#, Sql Server, API, DevExpress",
      bullets: [
        "Developed responsive web forms and dynamic statistical dashboards using DevExpress and C#, cutting monthly reporting turnaround time by 35% across internal departments.",
        "Analyzed and optimized SQL Server queries and indexing strategies, reducing data aggregation query execution time by 40% for large statistical datasets.",
        "Conducted vulnerability assessments and security testing for web portals and mobile services, identifying and resolving over 15 potential security risks prior to production rollout.",
      ],
    },
    {
      title: "INTERN BACKEND ENGINEER",
      company: "FPT Software",
      period: "Jul 2022 - Aug 2022",
      place: "Da Nang",
      skills: "Spring Boot, Java, HTML/CSS, RESTful API, Trello",
      bullets: [
        "Analyzed system requirements and developed RESTful API endpoints using Spring Boot, achieving 100% on-schedule delivery for assigned backend modules.",
        "Authored comprehensive API documentation and Postman collections, accelerating frontend-backend integration and cutting onboarding testing time by 25%.",
        "Managed daily task workflows and sprint backlogs via Trello within an Agile environment, actively contributing to team code reviews and technical discussions.",
      ],
    },
  ],
  projects: [
    {
      name: "Personal Project: WILDLIFE PROTECTION WEBSITE",
      link: "https://vue-app-love-us-new.vercel.app/",
      bullets: [
        "Built a Wildlife Protection Website featuring user authentication, dynamic blogs, interactive games, and detailed organization information. Implemented using VueJS, NodeJS with Express, MongoDB, significantly enhancing awareness about wildlife conservation.",
        "Description of main functions:",
        "- Register, log in, manage blogs, play games,...",
        "- View organization information,...",
      ],
      technologies: "Vuejs, Scss, Javascript, some support libraries, Nodejs (Expressjs framework), MongoDB, some support libraries,...",
    },
    {
      name: "Personal Project: GỐI ĐẦU GIƯỜNG – DIGITAL BOOKSTORE & AUTOMATED CHECKOUT",
      link: "https://goidaugiuong.site/",
      bullets: [
        "Built an SEO-driven landing platform and automated fulfillment pipeline for digital e-books, focused on driving organic search visibility, high conversion rates, and instant digital delivery upon successful payment.",
        "Description of main functions:",
        "- Publish SEO-optimized book introductions, content previews, and promotional landing sections to capture organic traffic.",
        "- Frictionless checkout flow generating dynamic banking QR codes with unique transaction content.",
        "- Webhook listener processing real-time bank transfer notifications to verify payment status and match book SKUs.",
        "- Automated delivery service emailing Google Drive download links to customers instantly after payment verification.",
      ],
      technologies: "Sepay, HTML5, CSS3, JavaScript, Google Apps Script, Google Sheets API, Webhooks, RESTful API, AI-assisted development tools (Cursor, Claude)",
    },
  ],
  skills: [
    { label: "Languages & Frameworks", value: "TypeScript, JavaScript, C# (.NET), React.js, Next.js, Node.js, Nest.js, RestAPI, GraphQL, Expressjs, SASS" },
    { label: "DevOps & Deployment", value: "Docker, Docker Compose, CI/CD Pipelines (GitHub Actions / GitLab CI), Basic Cloud Deployment, Nginx" },
    { label: "Databases & Caching", value: "PostgreSQL, SQL Server, MySQL, MongoDB, Redis" },
    { label: "Testing", value: "Unit Testing with Jest, Vitest, xUnit" },
    { label: "AI-Assisted & Developer Tools", value: "Claude (Claude Code), Cursor, ChatGPT, Prompt Engineering (System Architecture, Code Refactoring, Automated Testing), Git" },
  ],
  education: [
    { degree: "Software Engineer", school: "VIET-HAN UNIVERSITY", period: "Jan 2020 - May 2025", major: "SoftWare Engineer" },
    { degree: "Master Front End & Vuejs", school: "GENETIC - COMPUTER & LANGUAGES", period: "Jul 2021 - Feb 2022", major: "" },
  ],
  languages: [{ name: "English", level: "Limited working proficiency" }],
};

// ---- Chuẩn hoá dữ liệu không tin cậy (body API, file JSON import) ----

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const strs = (v: unknown): string[] => arr(v).map(str);

/** Trả về CvData hợp lệ hoặc null nếu input không giống một CV. */
export function sanitizeCv(input: unknown): CvData | null {
  const o = obj(input);
  if (typeof o.name !== "string") return null;
  const photo = str(o.photo);
  return {
    // Chỉ nhận data URL ảnh, tránh nhét URL/giá trị lạ vào <img src>.
    photo: /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo) ? photo : "",
    name: str(o.name),
    location: str(o.location),
    email: str(o.email),
    phone: str(o.phone),
    links: arr(o.links).map((x) => ({ label: str(obj(x).label), url: str(obj(x).url) })),
    summary: str(o.summary),
    experience: arr(o.experience).map((x) => {
      const e = obj(x);
      return {
        title: str(e.title),
        company: str(e.company),
        period: str(e.period),
        place: str(e.place),
        skills: str(e.skills),
        bullets: strs(e.bullets),
      };
    }),
    projects: arr(o.projects).map((x) => {
      const p = obj(x);
      return { name: str(p.name), link: str(p.link), bullets: strs(p.bullets), technologies: str(p.technologies) };
    }),
    skills: arr(o.skills).map((x) => ({ label: str(obj(x).label), value: str(obj(x).value) })),
    education: arr(o.education).map((x) => {
      const e = obj(x);
      return { degree: str(e.degree), school: str(e.school), period: str(e.period), major: str(e.major) };
    }),
    languages: arr(o.languages).map((x) => ({ name: str(obj(x).name), level: str(obj(x).level) })),
  };
}
