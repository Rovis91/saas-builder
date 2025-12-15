# SaaS Template - Technical Architecture

## Tech Stack

**Frontend:**
- React 19 (latest features: Actions, optimistic updates, Suspense)
- TypeScript (strict mode, advanced types)
- Vite (fast development, optimized builds)
- Tailwind CSS + Shadcn/ui (modern design system)

**Backend & Database:**
- Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- Row Level Security (RLS) for multi-tenancy
- Real-time subscriptions for live updates

**State Management:**
- React Query (TanStack Query) - unified data cache
- React Router - URL-based state management
- React Hook Form - form state and validation

**Development & DevOps:**
- ESLint + Prettier - code quality
- Storybook - component documentation
- Vercel - deployment and hosting
- GitHub Actions - CI/CD pipeline

## Application Architecture

### Data Flow Pattern
```
Database → React Query Cache → Pages → Components
```

- **Single Source of Truth**: Unified cache with key `['app-data', userId]`
- **Pages**: Orchestrate data access, handle loading/error states
- **Components**: Pure presentation, receive data as props
- **Mutations**: Automatic cache updates with optimistic UI

### Component Organization
```
src/
├── components/
│   ├── [feature]/           # Feature components + local hooks
│   │   ├── Component.tsx     # Main component
│   │   └── useFeature.ts     # Colocated hook
│   ├── shared/              # Reusable across features
│   └── ui/                  # Shadcn/ui primitives
├── hooks/                   # Global shared hooks
├── pages/                   # Route components
├── services/                # Pure business logic
├── types/                   # TypeScript definitions
└── utils/                   # Utility functions
```

### State Management Strategy

**Priority Order:**
1. **URL State** - Filters, dialogs, pagination (shareable, bookmarkable)
2. **Local State** - Temporary UI state, form inputs
3. **Server State** - React Query unified cache

**Cache Configuration:**
- Stale time: 5 minutes
- Garbage collection: 10 minutes
- Auto-refresh: Every 8 minutes
- Window focus refetch: Enabled

## Key Technical Patterns

### Memory Management
- Unified React Query cache prevents data duplication
- Optimistic updates for instant UI feedback
- Automatic cache invalidation on mutations
- Background sync for data freshness

### Component Patterns
- Early returns for conditional rendering
- Max 3 JSX nesting levels
- Event handlers prefixed with `handle`
- Props over context for data flow

### Type Safety
- Strict TypeScript configuration
- Database types auto-generated from Supabase
- Extended types for domain-specific aliases
- No `any` types allowed

### Performance Optimization
- Component memoization where needed
- Image lazy loading and optimization
- Bundle splitting for route-based code splitting
- React Query cache for instant navigation

## Security & Data Isolation

### Multi-Tenancy
- Agency-based data isolation via RLS
- Agent authentication with agency association
- Row-level security policies on all tables
- Secure API key management

### Authentication Flow
- Supabase Auth for user management
- JWT tokens for API access
- Automatic session refresh
- Secure password policies

## Development Workflow

### Local Development
- Hot module replacement
- ESLint for code quality
- Prettier for consistent formatting
- Storybook for component development

### Testing Strategy
- Storybook stories for component testing
- Manual testing for integration flows
- TypeScript for type safety
- ESLint for code quality gates

### Deployment
- Vercel automatic deployments
- Environment-based configuration
- Database migrations via Supabase
- CDN for static assets
