# Justify API (minimal)

Initial repository containing a small TypeScript HTTP server and a router.
This is the initial commit with just the server and router skeletons

## Next steps (to be implemented)
- Add /api/token POST endpoint to issue tokens based on email.
- Add deterministic token service and authentication middleware.
- Add /api/justify POST endpoint that accepts plain text, justify it to 80 chars lines, and enforce a daily limit of 80,000 words per token.
- Add tests and CI.