# doctoli-pro

DÔCTÔLI Pro: the staff web app (pharmacy, clinic, insurer, ops, governance), one login, one section per role.

| | |
|---|---|
| Open | `http://SERVER_IP:3009` |
| Backend | `http://SERVER_IP:3008`, or the organisation variable `API_URL` if set |
| Deploy | every push to `main` (Actions › Deploy) |

Exported from `doctoli-one` (`node deploy/export.mjs`). Change the code there, then export again.

Run locally:

```
npm install
npm run dev -w apps/web
```
