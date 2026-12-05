import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Dev server on port 5173. The backend is separate (port 4000) — see
// VITE_API_URL in .env. For testing from a phone, run `npm run dev -- --host`
// and set VITE_API_URL to http://<Mac-LAN-IP>:4000, then open
// http://<Mac-LAN-IP>:5173 on the phone.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: false },
});
