# Beyond Chats Frontend

A React app bootstrapped with Create React App.

## Prerequisites
- Node.js 18+
- npm 9+

## Setup
```bash
npm install
```

## Development
```bash
npm start
```
Runs the app in development mode at `http://localhost:3000`.

## Build
```bash
npm run build
```
Creates a production build in the `build/` directory.

## Environment Variables
Create a `.env` or `.env.local` file in this folder if needed, for example:
```bash
REACT_APP_API_BASE_URL=https://beyondchatsbackend-production.up.railway.app/api
```

## Project Structure
- `src/` React source code
- `public/` static assets and HTML template

## Test
```bash
npm test
```

## Notes
- Ensure the backend is running and `REACT_APP_API_BASE_URL` points to it.
