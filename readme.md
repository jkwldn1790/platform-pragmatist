<h1 align=center>Astro + Tailwind CSS + TypeScript Starter and Boilerplate</h1>

<p align=center>Astroplate is a free starter template built with Astro, TailwindCSS & TypeScript, providing everything you need to jumpstart your Astro project and save valuable time.</p>

<p align=center>Made with ♥ by <a href="https://zeon.studio/">Zeon Studio</a></p>

<p align=center> If you find this project useful, please give it a ⭐ to show your support. </p>

<h2 align="center"> <a target="_blank" href="https://astroplate.netlify.app/" rel="nofollow">👀 Demo</a> | <a target="_blank" href="https://astroplate-multilang.netlify.app/" rel="nofollow">👀 Demo Multilang</a> | <a  target="_blank" href="https://pagespeed.web.dev/analysis/https-astroplate-netlify-app/yzx3foum3w?form_factor=desktop">Page Speed (100%)🚀</a>
</h2>

<p align=center>
  <a href="https://github.com/withastro/astro/releases/tag/astro%405.15.9">
    <img src="https://img.shields.io/static/v1?label=ASTRO&message=5.15&color=000&logo=astro"  alt="Astro Version 5.15"/>
  </a>

  <a href="https://github.com/zeon-studio/astroplate/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/zeon-studio/astroplate" alt="license"></a>

  <img src="https://img.shields.io/github/languages/code-size/zeon-studio/astroplate" alt="code size">

  <a href="https://github.com/zeon-studio/astroplate/graphs/contributors">
    <img src="https://img.shields.io/github/contributors/zeon-studio/astroplate" alt="contributors"></a>
</p>

## 📌 Key Features

- 👥 Multi-Authors
- 🌐 Multilingual
- 🎯 Similar Posts Suggestion
- 🔍 Search Functionality
- 🌑 Dark Mode
- 🏷️ Tags & Categories
- 🔗 Netlify setting pre-configured
- 📞 Support contact form
- 📱 Fully responsive
- 📝 Write and update content in Markdown / MDX
- 📎 Google Tag Manager
- 💬 Disqus Comment
- 🔳 Syntax Highlighting

### 📄 15+ Pre-designed Pages

- 🏠 Homepage
- 👤 About
- 📞 Contact
- 👥 Authors
- 👤 Author Single
- 📝 Blog
- 📝 Blog Single
- 🚫 Custom 404
- 💡 Elements
- 📄 Privacy Policy
- 🏷️ Tags
- 🏷️ Tag Single
- 🗂️ Categories
- 🗂️ Category Single
- 🔍 Search

## 🔗 Integrations

- astro/react
- astro/sitemap
- astro/tailwind

## 🚀 Getting Started

### Local development

From the project root, run this once on a fresh checkout.

```bash
nvm install
make install
make start
```

Open [localhost:4321](http://localhost:4321). The server runs in the background. In a new terminal, Make automatically uses the Node version in `.nvmrc` when installed under nvm. You can also use that Node version on your PATH.

| Command | Purpose |
| --- | --- |
| `make` | List available commands |
| `make start` | Start development with theme watching |
| `make status` | Show the development URL and process status |
| `make logs FOLLOW=1` | Stream dev logs until Ctrl+C |
| `make restart` | Refresh the search index after editing blog posts |
| `make stop` | Stop development |
| `make preview` | Build and serve a separate preview on port 4322 |
| `make preview-stop` | Stop the preview |
| `make verify` | Run the security and build checks below |
| `make docker-run` | Build and serve the container on port 3000 |
| `make docker-scan` | Rebuild the local image and fail on Trivy findings (requires Trivy) |

### Security checks and production build

```bash
npm audit --audit-level=low
npm run check
npm run build
node scripts/check-security.mjs
npm run preview
```

Commit `package-lock.json` with dependency changes. The project disables dependency lifecycle scripts and uses two npm overrides for patched selector parsers used by SVGO and Tailwind Typography. Remove each override when the parent library resolves a patched version on its own.

Review Markdown, MDX, frontmatter, and images as trusted project source. MDX can run code during builds. Keep unreviewed uploads out of the content tree and keep the development server on localhost. New MDX components need explicit imports. The production build uses Astro's per-page CSP with hashed scripts and styles. Keep response headers in `netlify.toml` and `config/nginx/nginx.conf` in sync.

### Local Docker preview

```bash
docker build -t platform-pragmatist .
docker run --rm --read-only --tmpfs /tmp --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:3000:8080 platform-pragmatist
```

The container serves HTTP on port 8080 as the nginx user. Terminate TLS at the hosting provider or reverse proxy in production.

<!-- reporting issue -->

## 🐞 Reporting Issues

We use GitHub Issues as the official bug tracker for this Template. Please Search [existing issues](https://github.com/zeon-studio/astroplate/issues). It’s possible someone has already reported the same problem.
If your problem or idea has not been addressed yet, feel free to [open a new issue](https://github.com/zeon-studio/astroplate/issues).

<!-- licence -->

## 📝 License

Copyright (c) 2023 - Present, Designed & Developed by [Zeon Studio](https://zeon.studio/)

**Code License:** Released under the [MIT](https://github.com/zeon-studio/astroplate/blob/main/LICENSE) license.

**Image license:** The images are only for demonstration purposes. They have their license, we don't have permission to share those images.

## 💻 Need Custom Development Services?

If you need a custom theme, theme customization, or complete website development services from scratch you can [Hire Us](https://zeon.studio/).
