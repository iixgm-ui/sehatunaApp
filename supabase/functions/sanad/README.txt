Sanad Edge Function

Deploy this function to your Supabase project. The function requires a signed-in user JWT and OPENAI_API_KEY stored as a Supabase secret. It does not save chat history or call database write operations.

Recommended secret: OPENAI_API_KEY
Optional secret: OPENAI_MODEL (defaults to gpt-6.2-sol)

Do not put the OpenAI key in the website files or GitHub.
