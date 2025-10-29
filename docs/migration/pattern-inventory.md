# Angular to React Pattern Inventory

This document maps all Angular patterns found in the Clinical Trial Portal codebase to their React equivalents, along with migration complexity assessments.

## Components

| Angular Pattern | Location | React Equivalent | Complexity | Notes |
|----------------|----------|------------------|------------|-------|
| **Standalone Component** | All components use `standalone: true` | Functional Component | Low | No NgModules to migrate, direct mapping to React components |
| **DashboardComponent** | `src/app/features/dashboard/dashboard.component.ts` | Functional Component with hooks | Medium | Uses forkJoin, Chart.js integration, multiple state variables |
| **TrialListComponent** | `src/app/features/trials/trial-list/trial-list.component.ts` | Functional Component with custom hooks | Medium | Uses MatTableDataSource, @ViewChild for pagination/sorting |
| **TrialDetailComponent** | `src/app/features/trials/trial-detail/trial-detail.component.ts` | Functional Component with useParams | Low | Route parameters, sequential service calls |
| **ParticipantListComponent** | `src/app/features/participants/participant-list.component.ts` | Functional Component | Low | Simple inline template, MatTableDataSource |
| **HeaderComponent** | `src/app/shared/components/header/header.component.ts` | Functional Component | Low | Presentational component with RouterLink |
| **Smart vs Presentational** | Dashboard, TrialList, TrialDetail are "smart" (inject services) | Custom hooks for data fetching | Medium | Services become custom hooks, props flow downward |
| **Component Communication** | None found (no @Input/@Output usage) | N/A | N/A | No parent-child communication patterns to migrate |

## Services & Dependency Injection

| Angular Pattern | Location | React Equivalent | Complexity | Notes |
|----------------|----------|------------------|------------|-------|
| **TrialService with BehaviorSubject** | `src/app/core/services/trial.service.ts:11-12` | Custom hook `useTrials()` with Context API or React Query | High | BehaviorSubject state management needs careful conversion |
| **ParticipantService** | `src/app/core/services/participant.service.ts` | Custom hook `useParticipants()` | Medium | HTTP operations, no state management |
| **HttpClient GET** | All services use `this.http.get()` | `axios.get()` or `fetch()` | Low | Direct API call replacement |
| **HttpClient POST/PATCH/DELETE** | CRUD methods in services | `axios.post/patch/delete()` | Low | Standard HTTP operations |
| **Constructor Injection** | `constructor(private trialService: TrialService)` | Custom hooks or props | Medium | Services → hooks, context providers, or props |
| **providedIn: 'root'** | All services are singletons | Context Provider at app root | Medium | Use Context API for shared state/services |

## State Management

| Angular Pattern | Location | React Equivalent | Complexity | Notes |
|----------------|----------|------------------|------------|-------|
| **BehaviorSubject** | `trial.service.ts:11` - `private trialsSubject = new BehaviorSubject<Trial[]>([])` | `useState` + Context API or React Query | High | Observable stream → state variable, publish via Context |
| **Observable.subscribe()** | All components subscribe to service observables | `useEffect` with state updates | Medium | Replace subscribe with async/await + setState |
| **async pipe** | Not heavily used in templates | Direct state access | Low | No async pipe in React, use state directly |
| **Local Component State** | `loading = true`, `stats: TrialStats \| null = null` | `useState<boolean>()`, `useState<TrialStats \| null>()` | Low | Direct mapping to React state hooks |

## Routing

| Angular Pattern | Location | React Equivalent | Complexity | Notes |
|----------------|----------|------------------|------------|-------|
| **Lazy Loading with loadComponent** | `app.routes.ts:11` - `loadComponent: () => import('./features/dashboard/...')` | `React.lazy()` + `Suspense` | Low | Similar pattern, wrap routes in Suspense boundary |
| **Route Configuration** | `app.routes.ts:3-29` | React Router v6 routes with JSX | Low | 5 routes total, straightforward mapping |
| **Route Parameters** | `app.routes.ts:18` - `path: 'trials/:id'` | `useParams()` hook | Low | Access params via `const { id } = useParams()` |
| **Route Navigation** | Not found in opened files | `useNavigate()` hook | Low | Programmatic navigation if needed |
| **RouterLink** | `header.component.html`, `trial-list.component.html` | `<Link to="/path">` from react-router-dom | Low | Direct equivalent exists |
| **Redirect** | `app.routes.ts:5-6` - `redirectTo: '/dashboard'` | `<Navigate to="/dashboard" />` | Low | Use Navigate component or useNavigate hook |

## RxJS & Observables

| Angular Pattern | Location | React Equivalent | Complexity | Notes |
|----------------|----------|------------------|------------|-------|
| **Observable<T>** | Return type of all service methods | `Promise<T>` with async/await | Medium | Replace Observable with Promise, remove .subscribe() |
| **map operator** | `trial.service.ts:56` - `.pipe(map(trials => {...}))` | Array methods or transformation in async function | Low | Use `.map()` on arrays or transform in async function |
| **filter operator** | `trial.service.ts:57` - `trials.filter(t => t.status === 'active')` | Array `.filter()` method | Low | Direct equivalent, native JS method |
| **forkJoin** | `dashboard.component.ts:103` - `forkJoin({ stats: ..., trials: ... })` | `Promise.all([...])` | Medium | Combine multiple promises, destructure results |
| **subscribe** | `dashboard.component.ts:106` - `.subscribe({ next: ..., error: ... })` | `try/catch` with async/await | Medium | Replace with async/await pattern + error handling |
| **No switchMap/mergeMap/combineLatest found** | N/A | N/A | N/A | Only basic RxJS operators used |

## Forms & Validation

| Angular Pattern | Location | React Equivalent | Complexity | Notes |
|----------------|----------|------------------|------------|-------|
| **Reactive Forms** | NOT FOUND | N/A | N/A | No FormGroup/FormControl/FormBuilder usage in codebase |
| **Template-driven Forms** | NOT FOUND | N/A | N/A | No [(ngModel)] usage found |
| **Form Validation** | NOT FOUND | N/A | N/A | No validation patterns to migrate |

## UI Components (Angular Material → Material-UI)

| Angular Material | Location | MUI Equivalent | Complexity | Notes |
|-----------------|----------|----------------|------------|-------|
| **MatCard** | dashboard, trial-detail components | `<Card>`, `<CardContent>` | Low | Similar component structure |
| **MatTable** | trial-list, participant-list | `<Table>`, `<TableContainer>`, `<TableBody>`, `<TableRow>` | Medium | More verbose structure in MUI |
| **MatTableDataSource** | `trial-list.component.ts:39` | Custom state + filtering logic | Medium | Implement filtering/sorting manually or use library |
| **MatPaginator** | trial-list component | `<TablePagination>` | Low | Similar pagination component |
| **MatSort** | trial-list component | Custom sorting logic or MUI Table | Medium | MUI has sortable tables |
| **MatButton** | All components | `<Button>` | Low | Direct equivalent |
| **MatIcon** | All components | `<Icon>` from @mui/icons-material | Low | Import specific icons |
| **MatChips** | trial-list, participant-list | `<Chip>` | Low | Direct equivalent |
| **MatToolbar** | header component | `<AppBar>` + `<Toolbar>` | Low | Similar component |
| **MatProgressSpinner** | All loading states | `<CircularProgress>` | Low | Direct equivalent |
| **MatDivider** | trial-detail component | `<Divider>` | Low | Direct equivalent |
| **MatFormField** | trial-list component (search) | `<TextField>` | Low | Input with label built-in |
| **MatInput** | trial-list component | `<TextField>` | Low | Direct equivalent |

## Pipes

| Angular Pipe | Location | React Equivalent | Complexity | Notes |
|-------------|----------|------------------|------------|-------|
| **StatusColorPipe** | `src/app/shared/pipes/status-color.pipe.ts` | Helper function `getStatusColor(status: string): string` | Low | Pure transformation function in `utils/` |
| **date pipe** | `trial-list.component.html:63` - `{{ trial.startDate \| date:'mediumDate' }}` | `date-fns` or native `Intl.DateTimeFormat` | Low | Use formatting library or native APIs |
| **titlecase pipe** | `trial-list.component.html:44` - `{{ trial.status \| titlecase }}` | String helper function | Low | Simple string transformation |

## Lifecycle Hooks

| Angular Hook | Location | React Equivalent | Complexity | Notes |
|-------------|----------|------------------|------------|-------|
| **ngOnInit** | All feature components (5 components) | `useEffect(() => {}, [])` | Low | Empty dependency array = run once on mount |
| **ngOnDestroy** | NOT FOUND | N/A | N/A | No cleanup needed in current codebase |
| **Constructor** | All components with service injection | Component body or `useEffect` | Low | Initialization logic moves to component body or useEffect |

## Template Syntax

| Angular Syntax | Location | React Equivalent | Complexity | Notes |
|---------------|----------|------------------|------------|-------|
| **\*ngIf** | `dashboard.component.html:4, 8` | Conditional rendering with `&&` or ternary | Low | `{loading && <Spinner />}` |
| **\*ngFor** | Table rows in templates | `.map()` in JSX | Low | `{items.map(item => <Row key={item.id} />)}` |
| **Property binding [property]** | `dashboard.component.html:69` - `[data]="trialStatusChartData"` | JSX props | Low | `data={trialStatusChartData}` |
| **Event binding (event)** | `trial-list.component.html:12` - `(keyup)="applyFilter($event)"` | JSX event handlers | Low | `onKeyUp={applyFilter}` |
| **Two-way binding [(ngModel)]** | NOT FOUND | N/A | N/A | No two-way binding in codebase |
| **Interpolation {{ }}** | All templates | JSX expressions `{}` | Low | `{stats.totalTrials}` |

## ViewChild & Template References

| Angular Pattern | Location | React Equivalent | Complexity | Notes |
|----------------|----------|------------------|------------|-------|
| **@ViewChild(MatPaginator)** | `trial-list.component.ts:42` | `useRef<HTMLElement>()` | Medium | Refs for DOM access, library-specific refs vary |
| **@ViewChild(MatSort)** | `trial-list.component.ts:43` | `useRef<HTMLElement>()` or MUI's built-in sorting | Medium | MUI Table has built-in sorting props |

## Chart.js Integration

| Angular Pattern | Location | React Equivalent | Complexity | Notes |
|----------------|----------|------------------|------------|-------|
| **ng2-charts** | `dashboard.component.ts:6` - `BaseChartDirective` | `react-chartjs-2` | Low | Similar API, different wrapper |
| **Chart configuration** | `dashboard.component.ts:34-91` | Same configuration objects | Low | Chart.js config is framework-agnostic |
| **Chart registration** | `dashboard.component.ts:14` - `Chart.register(...registerables)` | Same registration in app setup | Low | One-time setup in main.tsx |

## Summary Statistics

- **Total Components**: 6 (5 feature + 1 shared)
- **Total Services**: 2 (TrialService, ParticipantService)
- **Total Models**: 5 interfaces (Trial, TrialStats, Participant, Visit, VitalSigns)
- **Total Routes**: 5 + 1 redirect
- **RxJS Operators Used**: map, filter, forkJoin, BehaviorSubject
- **Angular Material Components**: 13 different components
- **Custom Pipes**: 1 (StatusColorPipe)
- **Lifecycle Hooks**: ngOnInit only (no ngOnDestroy)
- **Forms**: None (no Reactive Forms or Template-driven Forms)
- **Component Communication**: None (no @Input/@Output)

## Migration Priority Recommendations

### High Priority (Complex Patterns)
1. **BehaviorSubject State Management** - Core architectural pattern, needs careful conversion to Context API or React Query
2. **Service Layer** - Convert to custom hooks with proper state management
3. **RxJS forkJoin** - Convert to Promise.all with proper error handling
4. **MatTableDataSource** - Implement filtering/sorting logic manually

### Medium Priority (Standard Conversions)
1. **ngOnInit → useEffect** - Straightforward but affects all components
2. **Observable.subscribe → async/await** - Common pattern, needs consistent approach
3. **Angular Material → MUI** - Component-by-component conversion
4. **Lazy Loading** - Convert to React.lazy with Suspense boundaries

### Low Priority (Simple Conversions)
1. **Template Syntax** - Direct equivalents exist
2. **Pipes** - Convert to helper functions
3. **RouterLink** - Direct equivalent in react-router-dom
4. **Lifecycle (constructor)** - Simple initialization logic
