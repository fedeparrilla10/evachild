# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React + TypeScript + Vite project using Tailwind CSS v4 for styling and shadcn/ui components (New York style). The project uses pnpm as package manager.

## Project Documentation

**IMPORTANT**: Before starting any work, review the documentation in `/context/` directory. This folder contains:
- Technical specifications
- Business requirements
- Architecture decisions
- Feature definitions and roadmaps

Always check this documentation to understand the project context and requirements.

## Development Commands

- **Start dev server**: `pnpm dev` (runs Vite dev server with HMR)
- **Build for production**: `pnpm build` (runs TypeScript compilation + Vite build)
- **Lint code**: `pnpm lint` (runs ESLint)
- **Preview production build**: `pnpm preview`

## Architecture

### Tech Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS v4 (using @tailwindcss/vite plugin)
- **UI Components**: shadcn/ui (New York style, configured in components.json)
- **Icons**: lucide-react

### Project Structure

src/
├── assets/ # Imágenes, fuentes, etc.
├── components/
│ ├── common/ # Botones, inputs, modales, etc.
│ ├── layout/ # Header, Sidebar, Footer
│ ├── forms/ # Formularios específicos
│ └── auth/ # Solo ProtectedRoute.jsx
├── pages/
│ ├── auth/ # Login.jsx, Register.jsx
│ ├── children/ # Lista y detalle
│ ├── evaluations/  
│ ├── milestones/  
│ ├── dashboard/ # Dashboard.jsx (uno solo que se adapta)
│ └── users/ # Gestión usuarios (si es admin)
├── services/
│ ├── api.js  
│ ├── authService.js  
│ ├── childService.js
│ └── evaluationService.js
├── hooks/
│ ├── useAuth.js # Hook principal con user, isAdmin, isTeacher como variables
│ └── useChildren.js  
├── context/
│ └── AuthContext.js  
├── utils/
│ ├── constants.js  
│ ├── helpers.js  
│ └── permissions.js # Sistema RBAC simple
└── App.jsx

### Import Aliases

Path aliases are configured in both vite.config.ts and components.json:

- `@/*` resolves to `./src/*`
- `@/components` for components
- `@/lib` for utilities
- `@/hooks` for hooks
- `@/ui` for UI components

### Styling

- Tailwind CSS v4 with Vite plugin
- CSS variables enabled for theming
- Base color: neutral
- Global styles in `src/index.css`
- Uses `clsx` and `tailwind-merge` via the `cn()` utility function
- Always try to use Tailwind classes if possible, but do not hesitate to add custom CSS if needed.

### Component Development

When adding shadcn/ui components, they will be placed in `src/components/ui/` based on the configuration in components.json. The project uses:

- TSX (TypeScript + JSX)
- New York style variants
- Lucide icons
- CSS variables for theming

### Component Naming Conventions

- Use PascalCase for all component names (e.g., `AppLayout`, `AppSidebar`, `ChildrenPage`)
- Always use `const` with arrow functions and `export default`:
  ```typescript
  const ComponentName = () => {
    return <div>Content</div>;
  };

  export default ComponentName;
  ```
- Keep components simple and minimal

## Git Commit Conventions

- Use conventional commit format: `type: description`
- Common types: `feat`, `fix`, `refactor`, `style`, `docs`, `chore`
- Keep commits concise: `feat: add login form` or `fix: validation error`
- **IMPORTANT**: For significant features, ask the user to confirm the commit message before committing
- **NEVER** include promotional text, AI attribution, or "Generated with Claude Code" in commit messages
- Examples:
  - `feat: user authentication`
  - `fix: form validation`
  - `refactor: api service`
  - `style: button component`
