# WORMGPT V2 — starter project

An iPhone-friendly, installable PWA starter with a black/red cyberpunk interface.
The backend keeps the OpenAI API key server-side.

## Requirements
- Node.js 20+
- An OpenAI API key
- A deployment host for the server and static client (for example, Render + a static host)

## Run locally
1. Copy `.env.example` to `server/.env` and add your API key.
2. In one terminal:
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. In another terminal:
   ```bash
   cd client
   npm install
   npm run dev
   ```
4. Open the Vite URL. For iPhone testing, use a secure HTTPS deployment or a trusted local-network tunnel.

## Security
- Never put `OPENAI_API_KEY` in `client/`, browser JavaScript, or a public repository.
- Add authentication, rate limiting, usage limits, and abuse monitoring before public deployment.
- This starter intentionally does not include unrestricted system access, shell execution, or autonomous actions.
- Do not upload sensitive files unless you understand the storage and retention settings of your hosting and AI providers.

## Features in this starter
- Responsive chat UI and cyberpunk styling
- Server-side OpenAI Responses API call
- Browser speech-to-text where supported
- Browser text-to-speech
- PWA manifest and service worker shell caching
- Clear configuration points for auth, file upload, and memory

## Next milestones
1. Add user authentication and per-user rate limits.
2. Add file upload with strict size/type validation and temporary storage.
3. Add opt-in conversation history with delete/export controls.
4. Add retrieval/search tools with explicit user approval for external actions.
5. Deploy backend and frontend, then install from Safari: Share → Add to Home Screen.
