# React Architecture Design for Clinical Trial Portal

This document outlines the proposed React application structure for the migrated Clinical Trial Portal, with architectural decisions and rationale.

## Project Structure

```
clinical-trial-portal-react/
├── public/                          # Static assets
│   └── favicon.ico
├── src/
│   ├── api/                         # API configuration and client
│   │   ├── config.ts               # API endpoints, base URL
│   │   └── client.ts               # Axios instance configuration
│   │
│   ├── hooks/                       # Custom hooks (replaces Angular services)
│   │   ├── useTrials.ts            # Trial data fetching and state
│   │   ├── useParticipants.ts      # Participant data fetching and state
│   │   └── useTrialStats.ts        # Computed trial statistics
│   │
│   ├── contexts/                    # Context API providers (optional)
│   │   └── TrialContext.tsx        # Global trial state if needed
│   │
│   ├── components/
│   │   ├── shared/                  # Reusable components
│   │   │   ├── Header/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Header.test.tsx
│   │   │   │   └── Header.module.css
│   │   │   ├── LoadingSpinner/
│   │   │   │   └── LoadingSpinner.tsx
│   │   │   └── ErrorMessage/
│   │   │       └── ErrorMessage.tsx
│   │   │
│   │   └── features/                # Feature-specific components
│   │       ├── Dashboard/
│   │       │   ├── Dashboard.tsx
│   │       │   ├── Dashboard.test.tsx
│   │       │   ├── Dashboard.module.css
│   │       │   ├── StatCard.tsx            # Sub-component
│   │       │   ├── TrialStatusChart.tsx    # Sub-component
│   │       │   └── EnrollmentChart.tsx     # Sub-component
│   │       │
│   │       ├── Trials/
│   │       │   ├── TrialList/
│   │       │   │   ├── TrialList.tsx
│   │       │   │   ├── TrialList.test.tsx
│   │       │   │   ├── TrialList.module.css
│   │       │   │   ├── TrialTable.tsx      # Sub-component
│   │       │   │   └── TrialSearchBar.tsx  # Sub-component
│   │       │   │
│   │       │   └── TrialDetail/
│   │       │       ├── TrialDetail.tsx
│   │       │       ├── TrialDetail.test.tsx
│   │       │       ├── TrialDetail.module.css
│   │       │       ├── TrialInfo.tsx       # Sub-component
│   │       │       └── ParticipantList.tsx # Sub-component
│   │       │
│   │       ├── Participants/
│   │       │   ├── ParticipantList.tsx
│   │       │   ├── ParticipantList.test.tsx
│   │       │   └── ParticipantList.module.css
│   │       │
│   │       └── Reports/
│   │           ├── Reports.tsx
│   │           ├── Reports.test.tsx
│   │           └── Reports.module.css
│   │
│   ├── utils/                       # Helper functions (replaces Angular pipes)
│   │   ├── statusColor.ts          # Status to color mapping
│   │   ├── dateFormat.ts           # Date formatting utilities
│   │   └── calculations.ts         # Enrollment percentage, etc.
│   │
│   ├── types/                       # TypeScript interfaces (copied from Angular)
│   │   ├── trial.ts                # Trial, TrialStats interfaces
│   │   ├── participant.ts          # Participant, Visit, VitalSigns interfaces
│   │   └── index.ts                # Barrel exports
│   │
│   ├── routes/                      # React Router configuration
│   │   └── index.tsx               # Route definitions with lazy loading
│   │
│   ├── App.tsx                      # Root component
│   ├── App.test.tsx                # Root component tests
│   ├── App.css                     # Global styles
│   ├── main.tsx                    # Application entry point
│   ├── vite-env.d.ts              # Vite type definitions
│   └── setupTests.ts               # Test configuration
│
├── .vscode/
│   └── settings.json               # VS Code configuration
│
├── package.json                     # Dependencies and scripts
├── vite.config.ts                  # Vite configuration
├── tsconfig.json                   # TypeScript configuration
├── tsconfig.node.json              # TypeScript config for Vite
├── jest.config.js                  # Jest configuration
├── .eslintrc.json                  # ESLint rules
├── .prettierrc.json                # Prettier formatting rules
├── .gitignore                      # Git ignore patterns
└── README.md                       # Project documentation
```

## Architectural Decisions

### 1. State Management: React Query vs Context API

**Decision**: Use **React Query** for server state, useState for local UI state

**Rationale**:
- The Angular app's `BehaviorSubject` pattern is primarily for server-side data caching
- React Query provides:
  - Automatic background refetching
  - Cache management
  - Loading/error states out of the box
  - Request deduplication
  - Optimistic updates
- Context API would require manual implementation of all the above
- Most state in this app is server-side (trials, participants) not client-side

**Implementation**:
```typescript
// hooks/useTrials.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export const useTrials = () => {
  return useQuery({
    queryKey: ['trials'],
    queryFn: async () => {
      const { data } = await axios.get<Trial[]>(API_ENDPOINTS.trials);
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCreateTrial = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (trial: Omit<Trial, 'id' | 'createdAt' | 'updatedAt'>) => {
      const { data } = await axios.post<Trial>(API_ENDPOINTS.trials, trial);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trials'] });
    },
  });
};
```

### 2. Component Organization: Feature-based vs Type-based

**Decision**: **Feature-based** organization under `components/features/`

**Rationale**:
- Matches Angular's structure (`src/app/features/`)
- Easier to understand domain boundaries
- Co-locates related components (TrialList, TrialDetail under Trials/)
- Scales better as features grow
- Easier to extract features into separate packages if needed

### 3. Styling Approach: CSS Modules vs Styled Components

**Decision**: **CSS Modules** (`.module.css` files)

**Rationale**:
- No runtime overhead (unlike styled-components)
- Scoped styles automatically
- Familiar CSS syntax
- Works well with MUI (can use both together)
- Better TypeScript integration
- Easier migration from Angular's component styles

**Example**:
```tsx
// Dashboard.module.css
.container {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.statsGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

// Dashboard.tsx
import styles from './Dashboard.module.css';

const Dashboard = () => (
  <div className={styles.container}>
    <div className={styles.statsGrid}>
      {/* ... */}
    </div>
  </div>
);
```

### 4. Routing: React Router v6

**Decision**: Use **React Router v6** with data router patterns

**Implementation**:
```tsx
// routes/index.tsx
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('../components/features/Dashboard/Dashboard'));
const TrialList = lazy(() => import('../components/features/Trials/TrialList/TrialList'));
const TrialDetail = lazy(() => import('../components/features/Trials/TrialDetail/TrialDetail'));

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { 
        path: 'dashboard', 
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Dashboard />
          </Suspense>
        )
      },
      { 
        path: 'trials', 
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <TrialList />
          </Suspense>
        )
      },
      { 
        path: 'trials/:id', 
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <TrialDetail />
          </Suspense>
        )
      },
      // ... other routes
    ],
  },
]);

export const Routes = () => <RouterProvider router={router} />;
```

**Lazy Loading**: All route components use `React.lazy()` to match Angular's lazy loading pattern.

### 5. Testing Strategy

**Decision**: Jest + React Testing Library + MSW

**Component Testing Approach**:
```typescript
// Dashboard.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Dashboard } from './Dashboard';

const createTestQueryClient = () => new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

describe('Dashboard', () => {
  it('displays loading spinner initially', () => {
    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <Dashboard />
      </QueryClientProvider>
    );
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays trial statistics after loading', async () => {
    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <Dashboard />
      </QueryClientProvider>
    );
    
    await waitFor(() => {
      expect(screen.getByText(/total trials/i)).toBeInTheDocument();
    });
  });
});
```

**API Mocking with MSW**:
```typescript
// mocks/handlers.ts
import { rest } from 'msw';
import { API_ENDPOINTS } from '../api/config';

export const handlers = [
  rest.get(API_ENDPOINTS.trials, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json([
        {
          id: '1',
          name: 'Test Trial',
          status: 'active',
          // ...
        },
      ])
    );
  }),
];
```

### 6. Type Safety: Strict TypeScript Configuration

**Decision**: Enable strict mode with additional rules

**tsconfig.json**:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 7. API Client Configuration

**Decision**: Centralized Axios instance with interceptors

**Implementation**:
```typescript
// api/client.ts
import axios from 'axios';
import { API_BASE_URL } from './config';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default apiClient;
```

### 8. Chart.js Integration

**Decision**: Use `react-chartjs-2` with Chart.js 4.x

**Setup** (in `main.tsx`):
```typescript
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);
```

**Usage**:
```tsx
import { Doughnut, Bar } from 'react-chartjs-2';

<Doughnut data={chartData} options={chartOptions} />
```

Chart configuration objects are copied directly from Angular (framework-agnostic).

### 9. Error Boundaries

**Decision**: Implement error boundaries for graceful error handling

**Implementation**:
```tsx
// components/shared/ErrorBoundary/ErrorBoundary.tsx
import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <div>Something went wrong.</div>;
    }

    return this.props.children;
  }
}
```

### 10. Material-UI Theme Configuration

**Decision**: Create custom theme matching Angular Material colors

**Implementation**:
```tsx
// theme.ts
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', // Matches Angular Material primary
    },
    secondary: {
      main: '#4caf50', // Matches Angular Material accent
    },
    error: {
      main: '#f44336',
    },
    warning: {
      main: '#ff9800',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

// App.tsx
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';

<ThemeProvider theme={theme}>
  <CssBaseline />
  <RouterProvider router={router} />
</ThemeProvider>
```

## Utility Functions (Replacing Angular Pipes)

### statusColor.ts
```typescript
export type MuiColor = 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';

export const getStatusColor = (status: string): MuiColor => {
  const colorMap: Record<string, MuiColor> = {
    'active': 'primary',
    'completed': 'success',
    'planning': 'warning',
    'suspended': 'error',
    'enrolled': 'primary',
    'withdrawn': 'warning',
    'screening': 'info',
  };
  return colorMap[status.toLowerCase()] || 'primary';
};
```

### dateFormat.ts
```typescript
export const formatDate = (dateString: string, format: 'short' | 'medium' | 'long' = 'medium'): string => {
  const date = new Date(dateString);
  
  const formats: Record<string, Intl.DateTimeFormatOptions> = {
    short: { month: 'numeric', day: 'numeric', year: '2-digit' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { month: 'long', day: 'numeric', year: 'numeric' },
  };
  
  return new Intl.DateTimeFormat('en-US', formats[format]).format(date);
};
```

### calculations.ts
```typescript
export const calculateEnrollmentPercentage = (current: number, target: number): number => {
  if (target === 0) return 0;
  return Math.round((current / target) * 100);
};

export const calculateCompletionRate = (completed: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};
```

## Dependency Summary

### Core Dependencies
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "@tanstack/react-query": "^5.8.0",
    "@mui/material": "^5.14.0",
    "@mui/icons-material": "^5.14.0",
    "@emotion/react": "^11.11.0",
    "@emotion/styled": "^11.11.0",
    "react-hook-form": "^7.48.0",
    "chart.js": "^4.4.0",
    "react-chartjs-2": "^5.2.0",
    "axios": "^1.6.0"
  }
}
```

### Dev Dependencies
```json
{
  "devDependencies": {
    "@testing-library/react": "^14.1.0",
    "@testing-library/jest-dom": "^6.1.0",
    "@testing-library/user-event": "^14.5.0",
    "jest": "^29.7.0",
    "@types/jest": "^29.5.0",
    "jest-environment-jsdom": "^29.7.0",
    "ts-jest": "^29.1.0",
    "msw": "^2.0.0",
    "eslint": "^8.54.0",
    "eslint-plugin-react": "^7.33.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "@typescript-eslint/parser": "^6.12.0",
    "@typescript-eslint/eslint-plugin": "^6.12.0",
    "eslint-config-prettier": "^9.0.0",
    "eslint-plugin-prettier": "^5.0.0",
    "prettier": "^3.1.0",
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0",
    "typescript": "^5.3.0"
  }
}
```

## Migration Phases

### Phase 1: Assessment & Planning ✅ (Current)
- Pattern inventory
- Migration challenges documentation
- Architecture design

### Phase 2: Setup React Infrastructure ✅ (Current)
- Initialize Vite project
- Install dependencies
- Configure tooling
- Copy TypeScript interfaces

### Phase 3: Core Infrastructure (Next)
- Setup React Query provider
- Create custom hooks (useTrials, useParticipants)
- Implement utility functions
- Setup routing with lazy loading

### Phase 4: Shared Components
- Header component
- LoadingSpinner component
- ErrorMessage component
- ErrorBoundary component

### Phase 5: Feature Components
- ParticipantList (simplest)
- TrialList (medium)
- TrialDetail (route params)
- Dashboard (most complex)
- Reports (placeholder)

### Phase 6: Testing & Validation
- Write unit tests for utilities
- Write component tests
- Integration testing with MSW
- E2E testing with JSON Server

### Phase 7: Polish & Optimization
- Performance optimization
- Accessibility audit
- Code review
- Documentation

## Performance Considerations

1. **Code Splitting**: Lazy load all route components
2. **Memoization**: Use React.memo for expensive components
3. **Query Caching**: Configure React Query stale/cache times appropriately
4. **Virtual Scrolling**: Consider for large participant lists (if needed)
5. **Bundle Size**: Monitor with Vite's bundle analyzer

## Accessibility (a11y)

1. **Semantic HTML**: Use proper HTML elements
2. **ARIA Labels**: Add labels where needed
3. **Keyboard Navigation**: Ensure all interactions work via keyboard
4. **Focus Management**: Proper focus indicators
5. **MUI a11y**: Material-UI has good built-in accessibility

## Next Steps

After Phase 2 completion:
1. Create custom hooks for data fetching
2. Implement shared components (Header, LoadingSpinner)
3. Migrate ParticipantList component (simplest)
4. Add tests for each migrated component
5. Continue with remaining components in order of complexity

## Conclusion

This architecture balances:
- **Familiarity**: Similar structure to Angular app
- **Best Practices**: Modern React patterns (hooks, React Query, lazy loading)
- **Maintainability**: Clear organization, typed interfaces, comprehensive tests
- **Performance**: Code splitting, query caching, optimizations
- **Developer Experience**: Strong TypeScript, ESLint, Prettier, VS Code integration

The design ensures a smooth migration path while adopting React best practices.
