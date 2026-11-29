# Sehatuna V6 — Development Plan

## Agreed product decisions
- Mobile-first app experience for iPhone and Android; native-feeling layout, no horizontal overflow, safe-area support, unified navigation and design tokens.
- Accessibility throughout: screen-reader names, logical focus order, high contrast, scalable text, large touch targets, reduced motion, clear error/success states, and voice/text alternatives.
- All forms must validate required values, trim whitespace, validate formats and logical ranges, retain entered data on errors, prevent duplicate submits, show field-level errors, and confirm successful persistence.
- Home “Attended” action must update the same appointment record and open the post-appointment form; saved follow-up must be linked to that appointment and reflected across home and appointments.
- All screens share components, spacing, typography, button states, empty/loading/error states, and navigation behavior.

## Sanad assistant
- One assistant with text and voice modes.
- Name: Sanad (سند). Warm, calm, empathetic, easy to understand, especially for older adults.
- Saudi Arabic voice, masculine, clear and natural; understands Arabic/Saudi dialect and English.
- Allowed tasks only: general health education and medicine explanations; app guidance; create appointments and medications using existing forms; confirm appointment attendance and collect post-appointment form answers; confirm dose taken or postpone according to existing app options.
- Assistant gathers missing required fields from the user, summarizes entries, asks for confirmation, and only reports success after backend confirmation.
- No diagnosis, prescriptions, medication changes, or actions outside these tasks.

## Memory and privacy
- Personalization uses the user's app preferences and relevant app records across the app, only with explicit consent and scoped access.
- Do not send entire health records to the model. Send minimum necessary context for the current task.
- Mic is never active in background; permission requested only on user action. Voice is optional and text alternative always available.
- Provide conversation clear controls and a data-access settings screen explaining what Sanad can read.

## Delivery stages
1. Review all existing pages, forms, and data flows; inventory them.
2. Redesign mobile interface and establish reusable design system.
3. Fix and test each form and validation.
4. Fix appointment attendance + post-appointment flow.
5. Accessibility audit across pages and screen-reader/large text tests.
6. Configure secure backend, authentication, database, row-level security, and privacy controls.
7. Implement Sanad chat and permission-scoped context.
8. Add speech recognition and masculine Saudi voice output; controls for stop/replay/speed.
9. End-to-end tests, security review, and release only after approval.

## Current status
This branch is a planning/scaffolding branch only. The app has not yet received the full V6 implementation; the live `main` branch is unchanged. Do not use with real health information until privacy/security review and backend setup are complete.
