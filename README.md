# Mohamed Hassan — Cyber Security Engineer & Full-Stack Developer

Personal portfolio highlighting my work across **Offensive Web Security** and **Full-Stack Web Development**, including security labs, tooling notes, and full-stack applications.

🔗 **Live Deployment:** [https://mohsaar-portfolio-mocha.vercel.app](https://mohsaar-portfolio-mocha.vercel.app)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

---

## Preview

### Intro / Initialization Screen
![0x01 init 0xmohsaar intro screen](public/kickname.png)

### Hero & Navigation Header
![Mohamed Hassan portfolio header and hero section](public/header.png)

---

## What’s Inside

- **About & Credentials:** Background in Computer Science (Mansoura University), certifications (CompTIA Security+, Network+, A+, eJPT), and NTI Fortinet training.
- **Experience:** Bug bounty hunting & vulnerability research alongside full-stack development experience.
- **Stack (`Tools of the trade`):** Interactive breakdown across *Offensive Security*, *Backend & Data*, and *Frontend & Tools*.
- **Selected Projects:** Featuring projects such as *Vulnerability-Vault*, *my-bounty-notes*, *GallCare*, *Jawhara E-Commerce Platform*, *Employee Management & Payroll System*, and a *Custom Python Compiler*.
- **Contact:** Direct channel to reach out for security assessments or full-stack work.

---

## Tech Stack

- Next.js 16 App Router and React 19
- TypeScript
- Framer Motion
- Tailwind CSS 4 and custom global CSS
- `v0-cms` for local portfolio content
- Web3Forms for contact submissions
- Vercel Web Analytics in production

---

## Local Development

Requirements: Node.js 20.9 or newer and npm.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Portfolio content is stored in `.v0-cms/portfolio/mohamed-hassan.md`.

The contact form reads `NEXT_PUBLIC_WEB3FORMS_KEY` and currently has a public Web3Forms-key fallback. You can override it in `.env.local`:

```dotenv
NEXT_PUBLIC_WEB3FORMS_KEY=your_web3forms_access_key
```

`NEXT_PUBLIC_` values are included in browser JavaScript. Only use a Web3Forms key intended for public client-side forms here; never put privileged credentials in this variable. `.env.local` is ignored by Git.

---

## Checks and Production Build

```powershell
npm run typecheck
npm run build
npm run start
```

The production build uses Next.js's default `.next` output. TypeScript build errors are not ignored. There is no separate lint script configured.

---

## Deploy to Vercel

1. Push the repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected Next.js framework settings and default build/output settings. The build command is `npm run build`; do not set a static output directory.
4. Add `NEXT_PUBLIC_WEB3FORMS_KEY` in the project's Environment Variables for the environments you use. This overrides the fallback. Because it is a `NEXT_PUBLIC_` variable, it is public in the client bundle.
5. Deploy. Vercel will build pull requests as previews and deploy pushes to the production branch automatically.

Netlify can also deploy Next.js projects through its Next.js adapter; leave the publish directory to the adapter rather than setting a static export directory.

---

## Links

* **Live Site:** [https://mohsaar-portfolio-mocha.vercel.app](https://mohsaar-portfolio-mocha.vercel.app)
* **GitHub:** [https://github.com/mohsaar](https://github.com/mohsaar)
* **X:** [https://x.com/0xmohsaar](https://x.com/0xmohsaar)
* **Medium:** [https://medium.com/@0xmohsaar](https://medium.com/@0xmohsaar)

---

## License

This project is open-source and available under the [MIT License](LICENSE).
