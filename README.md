# DISH TV — Personal Portfolio

A channel-based personal portfolio exploring the intersection of software development, technology, and visual design.

**Live Website:** [ananyakavuridev.github.io/dishtv_portfolio](https://ananyakavuridev.github.io/dishtv_portfolio/)

**Repository:** [github.com/ananyakavuridev/dishtv_portfolio](https://github.com/ananyakavuridev/dishtv_portfolio)

---

## Overview

DISH TV is a personal portfolio developed to present technical projects, creative work, and areas of interest through an interactive, television-inspired interface.

The experience uses a channel-based navigation system instead of a conventional long-form scrolling layout. Its visual identity draws on analog television interfaces, signal interference, editorial typography, and monochromatic design.

The project combines frontend development with interaction design, motion, and visual storytelling.

## Sections

| Section | Description |
|---|---|
| Home | Personal introduction and portfolio overview. |
| Projects | Selected software development projects and technical work. |
| The Human System | Interests spanning neuroscience, psychology, artificial intelligence, and design. |
| Creative Lab | Original posters, visual compositions, and design experiments. |
| About & Contact | Background information and contact details. |

## Selected Projects

### ¡Qué Cultura!
A bilingual digital magazine covering Hispanic cinema, music, art, and popular culture.

- **Live:** [que-cultura-theta.vercel.app](https://que-cultura-theta.vercel.app/)
- **Source:** [GitHub Repository](https://github.com/ananyakavuridev/que-cultura)

### Dirac Notation Quantum Simulator
An interactive educational simulator demonstrating quantum mechanics concepts through Dirac notation, quantum gates, measurement, and probability visualisation.

- **Live:** [Dirac Notation Quantum Simulator](https://ananyakavuridev.github.io/dirac-notation-simulator/)
- **Source:** [GitHub Repository](https://github.com/ananyakavuridev/dirac-notation-simulator)

## Design Approach

The interface follows an experimental editorial direction characterised by:

- Monochromatic visual language and high-contrast typography.
- Television-inspired navigation and analog visual references.
- Signal distortion, scanlines, and glitch-inspired transitions.
- Full-screen section layouts.
- Interactive presentation of technical and creative work.
- Responsive interface design.

## Technology Stack

The application is built using a modern frontend development workflow.

- **React** — Component-based user interface.
- **TypeScript** — Static typing.
- **Vite** — Development server and build tooling.
- **Tailwind CSS** — Utility-first styling.

Additional dependencies are documented in `package.json`.

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/ananyakavuridev/dishtv_portfolio.git
```

Navigate to the project directory:

```bash
cd dishtv_portfolio
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

### Production Build

Generate an optimised production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Deployment

The portfolio is hosted using **GitHub Pages**.

The project is configured for repository-based hosting, which requires the Vite base path to match the repository name:

```ts
base: '/dishtv_portfolio/'
```

Deployment is managed through GitHub Actions.

Workflow configuration:

```text
.github/workflows/deploy.yml
```

When the workflow is configured to deploy on pushes to `main`, subsequent updates can be published by committing and pushing changes:

```bash
git add .
git commit -m "Update portfolio"
git push origin main
```

GitHub Actions then builds and deploys the application to GitHub Pages.

## Repository Structure

The project follows a component-based frontend architecture. Key directories and configuration files include:

```text
dishtv_portfolio/
├── public/                  # Static assets
├── src/                     # Application source code
│   ├── assets/              # Images and other assets
│   ├── components/          # Reusable interface components
│   └── ...                  # Application modules
├── .github/
│   └── workflows/           # GitHub Actions workflows
├── index.html
├── package.json
├── vite.config.ts
└── README.md
```

*Directory names may vary depending on the current implementation.*

## Development Status

DISH TV is an evolving project. The portfolio will continue to receive improvements to its interactions, visual presentation, accessibility, responsiveness, and project documentation.

## Author

**Ananya**  

---

