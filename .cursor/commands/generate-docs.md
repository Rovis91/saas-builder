# Generate/Update Documentation

## Overview
Command for AI agents to generate or update documentation in the `.agent` folder.

## When to Use
- After implementing features or discovering new processes
- Before complex implementations (document requirements first)
- When system architecture evolves

## Documentation Types

### 📋 Tasks (`/Tasks/`)
PRDs and implementation plans for features.
```markdown
# [Feature] - Implementation Plan

## Overview
Brief description and purpose.

## Requirements
- Functional/non-functional requirements
- User stories and acceptance criteria

## Technical Specs
- Architecture decisions
- Technology choices
- Integration points

## Implementation Plan
### Phase 1: [Milestone]
- [ ] Task 1
- [ ] Task 2

## Dependencies
Prerequisites and dependencies.

## Success Metrics
How to measure success.
```

### ⚙️ System (`/System/`)
Current system architecture and technical details.
```markdown
# [Component] Documentation

## Overview
Component purpose and role.

## Architecture
- Structure and data flow
- Key patterns used

## Integration Points
- APIs, databases, other components

## Configuration
- Environment variables
- Setup requirements

## Recent Changes
Updates and migration notes.
```

### 📖 SOP (`/SOP/`)
Standard operating procedures and best practices.
```markdown
# [Process] - Standard Operating Procedure

## Purpose
Why this process exists.

## Prerequisites
Required tools and knowledge.

## Steps
1. **Step 1**: Description
   ```bash
   # Commands if applicable
   ```

## Common Issues
Problems and solutions.

## Verification
How to verify success.
```

## Instructions for AI

1. **Choose Type**: Tasks=requirements, System=architecture, SOP=processes
2. **Check Existing**: Update files rather than creating duplicates
3. **Use Templates**: Follow the format above, include code examples
4. **Add Context**: Explain decisions, not just what was done

## Best Practices
- Be specific with file paths and examples
- Cross-reference related docs
- Keep current - update after changes
- Use clear structure and formatting

## Verification
- [ ] Follows template
- [ ] Includes working examples
- [ ] References are accurate
- [ ] Provides clear value
