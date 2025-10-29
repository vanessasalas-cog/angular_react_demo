# Angular to React Migration Challenges

This document identifies specific migration challenges for the Clinical Trial Portal application, with detailed strategies for addressing each challenge.

## 1. State Management: BehaviorSubject → useState/Context

### Challenge Description

The Angular application uses RxJS `BehaviorSubject` for centralized state management in services:

**Current Angular Pattern** (`src/app/core/services/trial.service.ts:11-12`):
```typescript
private trialsSubject = new BehaviorSubject<Trial[]>([]);
public trials$ = this.trialsSubject.asObservable();
```

Components subscribe to the observable stream to receive state updates:
```typescript
this.trialService.trials$.subscribe(trials => {
  this.trials = trials;
});
```

### Why It's Challenging

- **Different Mental Models**: Angular's Observable streams are "push-based" (data pushed to subscribers), while React is "pull-based" (components re-render when state changes)
- **Singleton Service Pattern**: Angular services are singletons injected everywhere, React needs explicit Context Providers or prop drilling
- **Subscription Management**: Angular's `.subscribe()` returns a subscription to unsubscribe; React uses `useEffect` cleanup functions
- **Multiple Subscribers**: BehaviorSubject can have multiple subscribers; React Context provides state to multiple consumers but works differently

### Migration Strategy

**Option 1: Context API (Recommended for Simple State)**

Create a Context Provider:
```typescript
// contexts/TrialContext.tsx
const TrialContext = createContext<TrialContextType | null>(null);

export const TrialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [trials, setTrials] = useState<Trial[]>([]);
  
  const loadTrials = async () => {
    const data = await axios.get<Trial[]>(API_ENDPOINTS.trials);
    setTrials(data.data);
  };
  
  return (
    <TrialContext.Provider value={{ trials, loadTrials }}>
      {children}
    </TrialContext.Provider>
  );
};

export const useTrials = () => {
  const context = useContext(TrialContext);
  if (!context) throw new Error('useTrials must be used within TrialProvider');
  return context;
};
```

**Option 2: React Query (Recommended for Complex State + Caching)**

```typescript
// hooks/useTrials.ts
export const useTrials = () => {
  return useQuery({
    queryKey: ['trials'],
    queryFn: async () => {
      const { data } = await axios.get<Trial[]>(API_ENDPOINTS.trials);
      return data;
    }
  });
};

// Usage in component
const { data: trials, isLoading, error } = useTrials();
```

**Option 3: Custom Hook with Local State (For Component-Scoped State)**

```typescript
// hooks/useTrials.ts
export const useTrials = () => {
  const [trials, setTrials] = useState<Trial[]>([]);
  const [loading, setLoading] = useState(false);
  
  const loadTrials = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get<Trial[]>(API_ENDPOINTS.trials);
      setTrials(data);
    } finally {
      setLoading(false);
    }
  }, []);
  
  return { trials, loading, loadTrials };
};
```

### Recommendation

Use **React Query** for this application because:
- Handles loading/error states automatically
- Provides caching and background refetching
- Better suited for data fetching patterns
- Reduces boilerplate code

---

## 2. Lifecycle Hooks: ngOnInit → useEffect

### Challenge Description

All Angular components use `ngOnInit` for initialization logic:

**Current Angular Pattern**:
```typescript
ngOnInit(): void {
  this.loadDashboardData();
}
```

### Why It's Challenging

- **Execution Timing**: Angular's `ngOnInit` runs after component initialization but before rendering; React's `useEffect` runs after the first render
- **Multiple Effects**: Angular typically has one `ngOnInit`; React encourages multiple `useEffect` calls for separation of concerns
- **Dependencies**: React's `useEffect` requires explicit dependency arrays; Angular has no equivalent concept
- **Cleanup**: React's `useEffect` returns cleanup functions; Angular requires separate `ngOnDestroy`

### Migration Strategy

**Basic Pattern**:
```typescript
// Angular
ngOnInit(): void {
  this.loadTrials();
}

// React
useEffect(() => {
  loadTrials();
}, []); // Empty array = run once on mount
```

**With Dependencies**:
```typescript
// React - run effect when trialId changes
useEffect(() => {
  if (trialId) {
    loadTrialDetails(trialId);
  }
}, [trialId, loadTrialDetails]);
```

**With Cleanup**:
```typescript
useEffect(() => {
  const controller = new AbortController();
  
  const fetchData = async () => {
    try {
      const { data } = await axios.get(url, { signal: controller.signal });
      setData(data);
    } catch (err) {
      if (!axios.isCancel(err)) {
        setError(err);
      }
    }
  };
  
  fetchData();
  
  return () => controller.abort(); // Cleanup
}, [url]);
```

### Common Pitfalls

1. **Forgetting Dependencies**: ESLint's `exhaustive-deps` rule helps, but you must understand when to include/exclude dependencies
2. **Infinite Loops**: Including state setters without proper memoization can cause infinite re-renders
3. **Race Conditions**: Async operations in useEffect need proper cleanup to avoid setting state on unmounted components

---

## 3. Dependency Injection: Constructor Injection → Props/Hooks

### Challenge Description

Angular uses constructor injection for services:

**Current Angular Pattern**:
```typescript
constructor(
  private trialService: TrialService,
  private participantService: ParticipantService
) {}
```

### Why It's Challenging

- **No Built-in DI**: React has no built-in dependency injection system
- **Service Singletons**: Angular services are singletons; React requires explicit state management
- **Testability**: Angular's DI makes mocking easy; React requires different testing approaches
- **Coupling**: Angular's DI can hide dependencies; React's explicit approach is more transparent but verbose

### Migration Strategy

**Option 1: Custom Hooks (Recommended)**

Replace service injection with custom hooks:
```typescript
// Angular
constructor(private trialService: TrialService) {}

// React
const { trials, loading, loadTrials } = useTrials();
```

**Option 2: Props (For Testability)**

Pass dependencies as props:
```typescript
interface DashboardProps {
  trialService: TrialService;
  participantService: ParticipantService;
}

const Dashboard: React.FC<DashboardProps> = ({ trialService, participantService }) => {
  // Use services
};
```

**Option 3: Context Providers (For Shared Services)**

Provide services via Context:
```typescript
const ServiceContext = createContext<Services | null>(null);

// In App.tsx
<ServiceContext.Provider value={{ trialService, participantService }}>
  <Dashboard />
</ServiceContext.Provider>

// In components
const { trialService } = useContext(ServiceContext);
```

### Recommendation

Use **custom hooks** for this application - they're the most idiomatic React approach and provide good testability.

---

## 4. Two-way Binding: [(ngModel)] → Controlled Components

### Challenge Description

Angular supports two-way data binding with `[(ngModel)]`:
```html
<input [(ngModel)]="trialName" />
```

**Status**: NOT FOUND in current codebase - no forms implemented yet.

### Migration Strategy (For Future Reference)

React uses controlled components:
```typescript
const [trialName, setTrialName] = useState('');

<input 
  value={trialName} 
  onChange={(e) => setTrialName(e.target.value)} 
/>
```

For complex forms, use **React Hook Form**:
```typescript
const { register, handleSubmit } = useForm<TrialFormData>();

<input {...register('trialName')} />
```

---

## 5. RxJS Observables → Promises/async-await

### Challenge Description

The Angular application uses RxJS extensively:

**Observable Streams**:
```typescript
getTrials(): Observable<Trial[]> {
  return this.http.get<Trial[]>(this.apiUrl);
}
```

**RxJS Operators**:
```typescript
// map operator
return this.getTrials().pipe(
  map(trials => trials.filter(t => t.status === 'active'))
);

// forkJoin operator
forkJoin({
  stats: this.trialService.getTrialStats(),
  trials: this.trialService.getTrials()
}).subscribe({ next: ({ stats, trials }) => { ... }});
```

### Why It's Challenging

- **Different Abstractions**: Observables are lazy, cancellable streams; Promises execute immediately
- **Operator Chains**: RxJS operators compose elegantly; JavaScript needs manual composition
- **Error Handling**: RxJS has `.pipe(catchError())`; JavaScript uses try/catch
- **Multiple Values**: Observables can emit multiple values; Promises resolve once

### Migration Strategy

**Basic Observable → Promise**:
```typescript
// Angular
getTrials(): Observable<Trial[]> {
  return this.http.get<Trial[]>(this.apiUrl);
}

this.trialService.getTrials().subscribe(trials => {
  this.trials = trials;
});

// React
const getTrials = async (): Promise<Trial[]> => {
  const { data } = await axios.get<Trial[]>(API_ENDPOINTS.trials);
  return data;
};

const trials = await getTrials();
setTrials(trials);
```

**map operator → Array methods or async transformation**:
```typescript
// Angular
return this.getTrials().pipe(
  map(trials => trials.filter(t => t.status === 'active'))
);

// React
const trials = await getTrials();
const activeTrials = trials.filter(t => t.status === 'active');
```

**forkJoin → Promise.all**:
```typescript
// Angular
forkJoin({
  stats: this.trialService.getTrialStats(),
  trials: this.trialService.getTrials()
}).subscribe({ next: ({ stats, trials }) => { ... }});

// React
const [stats, trials] = await Promise.all([
  getTrialStats(),
  getTrials()
]);
```

**Error Handling**:
```typescript
// Angular
this.trialService.getTrials().subscribe({
  next: (trials) => { this.trials = trials; },
  error: (error) => { console.error(error); }
});

// React
try {
  const trials = await getTrials();
  setTrials(trials);
} catch (error) {
  console.error(error);
  setError(error);
}
```

---

## 6. ActivatedRoute: Route Parameters

### Challenge Description

Angular uses `ActivatedRoute` to access route parameters:

**Current Angular Pattern** (`trial-detail.component.ts:44`):
```typescript
const trialId = this.route.snapshot.paramMap.get('id');
```

### Migration Strategy

React Router provides `useParams` hook:
```typescript
// React
import { useParams } from 'react-router-dom';

const { id } = useParams<{ id: string }>();
```

Simple and direct equivalent.

---

## 7. ViewChild: Template References

### Challenge Description

Angular uses `@ViewChild` to access child component or element references:

**Current Angular Pattern** (`trial-list.component.ts:42-43`):
```typescript
@ViewChild(MatPaginator) paginator!: MatPaginator;
@ViewChild(MatSort) sort!: MatSort;

ngAfterViewInit() {
  this.dataSource.paginator = this.paginator;
  this.dataSource.sort = this.sort;
}
```

### Migration Strategy

React uses `useRef` for DOM references:
```typescript
const paginatorRef = useRef<HTMLDivElement>(null);

<div ref={paginatorRef}>...</div>
```

**For MUI Table with Pagination/Sorting**:

MUI provides built-in props, no refs needed:
```typescript
<Table>
  <TableHead>
    <TableRow>
      <TableCell sortDirection="asc">
        <TableSortLabel active={true} direction="asc">
          Name
        </TableSortLabel>
      </TableCell>
    </TableRow>
  </TableHead>
</Table>

<TablePagination
  count={totalCount}
  page={page}
  onPageChange={handlePageChange}
  rowsPerPage={rowsPerPage}
/>
```

---

## 8. Angular Material → Material-UI (MUI)

### Challenge Description

The application uses 13 different Angular Material components that need conversion to MUI equivalents.

### Migration Strategy

Most components have direct equivalents:

| Angular Material | MUI Equivalent | Notes |
|-----------------|----------------|-------|
| MatCard | Card, CardContent, CardHeader | Similar API |
| MatTable | Table, TableContainer | More verbose structure |
| MatPaginator | TablePagination | Different props |
| MatButton | Button | Direct equivalent |
| MatIcon | Icon or specific icon imports | Import from @mui/icons-material |

**MatTableDataSource Challenge**:

Angular's `MatTableDataSource` handles filtering, sorting, and pagination automatically:
```typescript
dataSource = new MatTableDataSource<Trial>();
dataSource.filter = filterValue;
dataSource.paginator = this.paginator;
dataSource.sort = this.sort;
```

In React, implement manually:
```typescript
const [filteredData, setFilteredData] = useState<Trial[]>([]);
const [page, setPage] = useState(0);
const [rowsPerPage, setRowsPerPage] = useState(10);
const [orderBy, setOrderBy] = useState<keyof Trial>('name');
const [order, setOrder] = useState<'asc' | 'desc'>('asc');

// Filter
const filtered = data.filter(trial => 
  trial.name.toLowerCase().includes(filter.toLowerCase())
);

// Sort
const sorted = [...filtered].sort((a, b) => {
  if (order === 'asc') {
    return a[orderBy] < b[orderBy] ? -1 : 1;
  }
  return a[orderBy] > b[orderBy] ? -1 : 1;
});

// Paginate
const paginated = sorted.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
```

---

## 9. Custom Pipes → Helper Functions

### Challenge Description

Angular uses pipes for data transformation:

**Current Angular Pattern** (`status-color.pipe.ts`):
```typescript
@Pipe({ name: 'statusColor' })
export class StatusColorPipe implements PipeTransform {
  transform(status: TrialStatus | ParticipantStatus): string {
    const colorMap: Record<string, string> = {
      'active': 'primary',
      'completed': 'accent',
      // ...
    };
    return colorMap[status] || 'primary';
  }
}

// Usage in template
<mat-chip [color]="trial.status | statusColor">
```

### Migration Strategy

Convert to pure helper function:
```typescript
// utils/statusColor.ts
export const getStatusColor = (
  status: TrialStatus | ParticipantStatus | string
): 'primary' | 'secondary' | 'error' | 'warning' => {
  const colorMap: Record<string, 'primary' | 'secondary' | 'error' | 'warning'> = {
    'active': 'primary',
    'completed': 'secondary',
    'planning': 'warning',
    'suspended': 'warning',
    'enrolled': 'primary',
    'withdrawn': 'warning',
    'screening': 'secondary'
  };
  return colorMap[status] || 'primary';
};

// Usage in JSX
<Chip color={getStatusColor(trial.status)}>
  {trial.status}
</Chip>
```

Simple, testable, and more explicit than Angular pipes.

---

## 10. Chart.js Integration

### Challenge Description

Angular uses `ng2-charts` wrapper:
```typescript
import { BaseChartDirective } from 'ng2-charts';

<canvas baseChart
  [data]="trialStatusChartData"
  [options]="trialStatusChartOptions"
  type="doughnut">
</canvas>
```

### Migration Strategy

Use `react-chartjs-2` wrapper:
```typescript
import { Doughnut } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

<Doughnut 
  data={trialStatusChartData} 
  options={trialStatusChartOptions} 
/>
```

Chart configuration objects are framework-agnostic and can be copied directly.

---

## Summary of Complexity Levels

### High Complexity
1. **BehaviorSubject State Management** - Requires architectural decisions (Context vs React Query)
2. **Service Layer Conversion** - Affects entire application architecture

### Medium Complexity
3. **RxJS forkJoin** - Need to understand Promise.all patterns
4. **MatTableDataSource** - Manual implementation of filtering/sorting/pagination
5. **Observable.subscribe** - Consistent async/await pattern needed
6. **ViewChild for library components** - Library-specific solutions

### Low Complexity
7. **ngOnInit → useEffect** - Straightforward with empty dependency array
8. **ActivatedRoute → useParams** - Direct equivalent
9. **Pipes → Helper Functions** - Simple pure function conversion
10. **Template Syntax** - Direct JSX equivalents

---

## Testing Strategy Adjustments

### Angular Testing
- Karma + Jasmine
- TestBed for component testing
- HttpTestingController for HTTP mocking

### React Testing
- Jest + React Testing Library
- render() for component testing
- MSW (Mock Service Worker) for HTTP mocking

**Key Differences**:
- React Testing Library focuses on user interactions, not implementation details
- No need for fixture.detectChanges() - React re-renders automatically
- No dependency injection mocking - use props or mock the hooks directly

---

## Recommended Migration Order

1. **Setup Phase** (Phase 2 - Current): Infrastructure, configuration, interfaces
2. **Utility Layer**: Helper functions (pipes), constants, types
3. **API Layer**: Axios configuration, API client functions
4. **Custom Hooks**: Convert services to hooks (useTrials, useParticipants)
5. **Shared Components**: Header component (no dependencies)
6. **Feature Components**: One at a time, starting with simplest
   - ParticipantList (simplest)
   - TrialList (medium complexity)
   - TrialDetail (uses route params)
   - Dashboard (most complex - uses forkJoin, charts)
   - Reports (if any functionality added)
7. **Testing**: Write tests for each component as you migrate
8. **Integration**: Connect all pieces, setup routing
9. **Validation**: End-to-end testing with JSON Server

This phased approach minimizes risk and allows for incremental validation.
