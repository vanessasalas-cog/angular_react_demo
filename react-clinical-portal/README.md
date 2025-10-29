# React Clinical Portal - Phase 1

This is the initial React project setup for migrating the Angular Clinical Trial Portal application.

## Architectural Decisions

### Testing Framework: Vitest
- **Decision**: Vitest instead of Jest + React Testing Library
- **Reasoning**: Better integration with Vite build system, faster execution, compatible with React Testing Library, working reference implementation in COG-GTM/cypress-realworld-app
- **Reference**: cypress-realworld-app uses Vitest 0.33.0 with excellent integration

### ESLint Configuration: Modern Flat Config
- **Decision**: ESLint flat config format (eslint.config.js) with ESLint 9
- **Reasoning**: Future of ESLint, better TypeScript integration, cleaner configuration, used in COG-GTM/react-hn
- **Reference**: react-hn demonstrates modern flat config with React plugins

### React Router: Version 7
- **Decision**: React Router v7.9.1
- **Reasoning**: Latest stable version, improved TypeScript support, better performance, modern API with BrowserRouter/Routes/Route pattern
- **Reference**: react-hn uses v7 with clean routing setup

### UI Component Library: Material-UI v5
- **Decision**: MUI v5 with Emotion styling
- **Reasoning**: Production-grade component library, excellent TypeScript support, comprehensive documentation
- **Reference**: cypress-realworld-app demonstrates MUI v5 with theme customization

## Setup

```bash
npm install
npm run dev
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run test` - Run tests (single run)
- `npm run test:watch` - Run tests in watch mode
- `npm run format:check` - Check Prettier formatting

## Success Criteria Status

- ✅ React project builds successfully with `npm run build`
- ✅ All ESLint rules pass with `npm run lint` (0 errors)
- ✅ Prettier formatting passes with `npm run format:check`
- ✅ Test runner executes successfully
- ✅ React Router renders at least one route
- ✅ UI component library (MUI) renders basic components

## References

- Primary: COG-GTM/react-hn - Modern Vite + React + Router v7 setup
- Secondary: COG-GTM/cypress-realworld-app - MUI v5 + Vitest implementation
- Prettier Config: Preserved from angular_react_demo/.prettierrc.json
