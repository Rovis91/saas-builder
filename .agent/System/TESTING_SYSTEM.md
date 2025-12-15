# Cypress Testing System - SaaS Template

## Overview
E2E-only testing strategy focusing on critical user journeys. TypeScript provides type safety, Cypress validates UI behavior and data flow.

## Architecture

### Test Structure
```
cypress/
├── e2e/
│   ├── auth/           # Login/logout flows
│   ├── dashboard/      # Dashboard metrics & navigation
│   ├── feature 1/      
│   └── feature 2/
```

## Core Principles

1. **Test User Journeys, Not Components**: Validate end-to-end flows as users experience them
2. **Data Isolation**: Each test uses isolated agency/user data via RLS
3. **One Assert per Test**: Focus on single responsibility
4. **Resilient Selectors**: Use data-testid over classes/IDs
5. **No Sleep**: Use cy.wait() for network requests only
