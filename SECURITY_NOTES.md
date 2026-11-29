# Security and Privacy Gate

- Do not place AI provider secrets in frontend code, repository files, or GitHub Pages.
- Use an authenticated backend/edge function; verify user identity on every request.
- Configure row-level security for every personal-data table and test cross-account access denial.
- Restrict CORS to the production origin; add rate limits and request-size limits.
- Send only the minimum contextual health data needed for the current user-approved task.
- Provide explicit consent and controls for assistant data access and memory.
- Never record microphone audio in the background; request mic permission on demand.
- Provide delete/export controls for chats and stored memories as supported.
- Assistant cannot mutate records directly: validated backend actions require a confirmation summary and server-confirmed result.
- Use private storage buckets and owner-scoped policies for medical documents.
- Before release: security, privacy, accessibility, and medical-safety review; no real patient data in demo/testing.

This checklist is not a certification or proof of security.
