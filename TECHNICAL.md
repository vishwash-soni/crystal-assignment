# Crystal People: technical note

**Stack:** React (Vite), Tailwind, Supabase (Postgres), Groq SDK (`openai/gpt-oss-120b`) in a serverless function.

**Flow:** browser → Supabase for reviews; browser → `/api/ai` → Groq. The Groq key stays on the server.

**Data:** one `reviews` row per employee per month (three scores, comment, timestamp). Saving the same month again updates it; `created_at` keeps the first submission time.

**Limits:** logins are hardcoded and the database policies allow anonymous read and write, so anyone with the publishable key can access all reviews. `/api/ai` has no authentication or rate limit. Use demo data only.

## Why AI this way
Review quality is the weak point of monthly check-ins: comments are vague or do not match the scores. The review check catches this before the employee sees it, using recent history. The manager stays in control and nothing is applied automatically. Employees can turn their history into three actions for the next month.

## With more time
Supabase Auth with per-role row level security, rate limiting, saved action plans with follow-up in the next review, team trends, and tests of AI output quality.
