# Memory Management & Synchronization Strategy

## Overview
This document outlines the strategy for managing application state, specifically distinguishing between synchronized data (real-time collaboration) and asynchronous data (forms/independent actions).

## 1. Synchronized Data (Real-time)
Used for collaborative features or complex views where state must reflect the database immediately (e.g., `EstateDetailsDialog`).

### Strategy
- **Optimistic Updates:** Immediate UI feedback before server confirmation.
- **Debounced Mutations:** Batch rapid changes to reduce server load.
- **Stable References:** Critical for preventing unnecessary re-renders and effect triggers.
  - **Hook Stability:** Ensure hooks like `useDebouncedMutation` depend on stable methods (e.g., `mutation.mutate`) rather than unstable objects.
  - **Effect Guards:** Use refs or checks to prevent effects from firing on every render if dependencies are unstable.

### Implementation Pattern
```typescript
// Good: Depends on stable 'mutate' function
const { mutate, flush } = useDebouncedMutation(mutation, 1000);
useEffect(() => {
  // Safe to use flush if useDebouncedMutation is stable
  return () => flush(); 
}, [flush]);
```

## 2. Asynchronous Data (Forms)
Used for isolated actions where immediate synchronization isn't required until submission (e.g., `ProspectionFormDialog`).

### Strategy
- **Local State:** Manage state locally (React `useState` or `react-hook-form`).
- **Single Submission:** Send data only on explicit user action (e.g., "Save" button).
- **No Debounce Needed:** Since updates aren't continuous, debounce is unnecessary.

## 3. Memory & Performance
- **Garbage Collection:** Ensure timeouts and listeners are cleared in `useEffect` cleanup functions.
- **Render Optimization:**
  - Use `useMemo` and `useCallback` to stabilize props passed to children.
  - Avoid passing new object literals or arrow functions as props to pure components.
- **Query Caching:** Leverage React Query's cache but invalidate intelligently to avoid stale data without over-fetching.
