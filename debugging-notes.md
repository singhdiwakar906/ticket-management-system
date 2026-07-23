# Debugging Notes - Troubleshooting Log

This document records technical bugs, compiler warnings, and dependency issues encountered during the project, along with their root causes and resolutions.

---

## 1. Vitest CLI: Unknown Option `--threads`

* **Symptoms**: Running `npm run test` fails with the error message:
  ```
  CACError: Unknown option `--threads`
  ```
* **Root Cause**: The test runner script was originally configured as `vitest run --threads=false` to enforce single-threaded database testing. In newer versions of Vitest, the `--threads` CLI argument was deprecated and dropped from the CLI parameter registry.
* **Resolution**: Updated `backend/package.json` to run simple `vitest run` instead. Single-threaded behavior is instead achieved if needed by using `vitest run --pool=forks` or simply relying on SQLite's default concurrent reading performance.

---

## 2. SQLite Database Locking

* **Symptoms**: Tests fail with `PRISMA_CLIENT_ERROR: Database is locked`.
* **Root Cause**: SQLite handles multiple writes sequentially. Running Vitest test files in parallel sometimes causes multiple instances to write to `dev.db` simultaneously, resulting in a thread contention block.
* **Resolution**: In the integration test suite (`backend/tests/ticket.test.js`), we clean and seed the database using a robust, synchronous `beforeAll` block. This ensures that the test sequence executes sequentially in a single file process.

---

## 3. Proxy Errors in Frontend Console

* **Symptoms**: Axios requests to `/api/tickets` return `504 Gateway Timeout` or `404 Not Found` in the browser console.
* **Root Cause**: The React Vite dev server is running on port 3000, but the Express server is running on port 3001. If the proxy inside `vite.config.js` is misconfigured or pointing to the wrong port, requests fail.
* **Resolution**: Configured a proxy block in `frontend/vite.config.js`:
  ```javascript
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true
    }
  }
  ```
  Also verified that Express starts on port `3001` (controlled via `PORT` environment variable or defaulting to 3001).
