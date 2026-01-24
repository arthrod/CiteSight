# Contributing to CiteSight

First off, thank you for considering contributing to CiteSight! It's people like you that make CiteSight such a great tool for the legal community.

## Code of Conduct

By participating in this project, you are expected to maintain a respectful and constructive environment for everyone.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples** (screenshots, code snippets, etc.)
- **Describe the behavior you observed and what you expected**
- **Include your environment details** (OS, browser, Node version, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- **Use a clear and descriptive title**
- **Provide a detailed description of the suggested enhancement**
- **Explain why this enhancement would be useful**
- **List any similar features in other tools** (if applicable)

### Pull Requests

1. **Fork the repo** and create your branch from `main`
2. **Follow the coding standards** outlined below
3. **Write clear commit messages** following conventional commits format
4. **Update documentation** if you're changing functionality
5. **Test your changes** thoroughly
6. **Ensure the linter passes** (`npm run lint`)
7. **Submit your pull request**

## Development Setup

### Prerequisites

- Node.js 18+ and npm
- CourtListener API key ([get one free](https://www.courtlistener.com/help/api/))
- Docker (optional, for testing production build)

### Local Development

```bash
# Clone your fork
git clone https://github.com/your-username/cite-sight.git
cd cite-sight

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# Start development server
npm run dev
```

### Running Tests

```bash
# Run linting
npm run lint

# Build the project
npm run build
```

## Coding Standards

### TypeScript

- **Use TypeScript** for all new code
- **Avoid `any` type** - use proper typing or `unknown`
- **Export types** from component files when they're reusable
- **Use interfaces** for object shapes, types for unions/intersections

### React

- **Use functional components** with hooks
- **Keep components small** (<400 lines)
- **Extract custom hooks** for reusable logic
- **Use proper prop typing** with TypeScript interfaces
- **Memoize expensive computations** with `useMemo`/`useCallback`

### Styling

- **Use Tailwind CSS** utility classes
- **Follow the existing design system**
- **Ensure responsive design** (mobile-first approach)
- **Use shadcn/ui components** when possible

### File Organization

```
src/
├── components/     # Reusable UI components
├── pages/         # Page-level components
├── hooks/         # Custom React hooks
├── services/      # API and external service integrations
├── utils/         # Pure utility functions
└── lib/           # Shared libraries and helpers
```

### Naming Conventions

- **Components**: PascalCase (e.g., `CitationCard.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `useAuth.ts`)
- **Utilities**: camelCase (e.g., `formatCitation.ts`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_FILE_SIZE`)
- **Types/Interfaces**: PascalCase (e.g., `CitationResult`)

### Git Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(citations): add batch validation support

Implement batch citation validation to process multiple
citations in a single API call, reducing latency.

Closes #123
```

```
fix(pdf): resolve OCR timeout on large files

Increase timeout threshold and add progress indicator
for files over 10MB.

Fixes #456
```

## Project-Specific Guidelines

### Working with CourtListener API

- **Respect rate limits** (5000 requests/hour)
- **Handle 429 errors** gracefully with exponential backoff
- **Test with real citations** from different jurisdictions

### Working with LlamaParse (Optional)

- **LlamaParse** is used for PDF text extraction
- **Graceful degradation** when API key not configured (users can paste text manually)
- **Free tier limits**: 1000 pages/day

### Security

- **Never commit secrets** or API keys
- **Use environment variables** for all configuration
- **Validate all user inputs** with Zod schemas
- **Follow OWASP guidelines** for web security

## Documentation

- **Update README.md** for user-facing changes
- **Add JSDoc comments** for complex functions
- **Document breaking changes** in CHANGELOG.md
- **Update .env.example** when adding new environment variables

## Testing Checklist

Before submitting a PR, ensure:

- [ ] Code follows the style guidelines
- [ ] Linter passes without errors
- [ ] All new features are documented
- [ ] Environment variables are documented in .env.example
- [ ] No console.log statements in production code (use logger utility)
- [ ] No hardcoded credentials or API keys
- [ ] Responsive design works on mobile and desktop
- [ ] Tested in at least Chrome and Firefox

## Community

- **Be respectful** and constructive in all interactions
- **Help others** when you can
- **Ask questions** if you're unsure about something
- **Share your knowledge** through documentation and examples

## Recognition

Contributors will be recognized in:
- GitHub contributors page
- CHANGELOG.md for significant contributions
- README.md acknowledgments section

## Questions?

Feel free to:
- Open a [GitHub Discussion](https://github.com/JaySmith502/cite-sight/discussions)
- Ask in existing issues
- Reach out to maintainers

Thank you for contributing to CiteSight!
