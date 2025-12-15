# Storybook Generate Command

Generate Storybook stories and mock data for the specified component or page.

## Usage
`/storybook generate for @component` - Creates stories in appropriate folders.

## Structure
- **Component Stories**: In `stories/[feature]/` for each `components/` subfolder (auth, chat, globe, layout, shared, ui).
- **Page Stories**: In `stories/pages/` for pages in `pages/private/` and `pages/public/`.

## Instructions
1. Analyze the component/page structure and props.
2. Generate `.stories.tsx` files with multiple variants and mock data.
3. Use realistic mock data for props, ensuring stories are functional.
4. Follow Storybook best practices: Default, Variants, Edge Cases.
5. Output files in the specified story folders.
