# Static analysis
`npm install`; `npm run lint` ; `npm audit --json > lab11/audit.json`. Алдааг нягталж зассаны дараа дахин ажиллуулна. Before/after лог болон audit report нь ажиллуулах хүртэл байхгүй. Critical/High асуудлыг шинэчилж, боломжгүй бол үндэслэл бичнэ. Audit алдаа CI-г унагаана. Хамаарлын version-уудыг бодит audit-аар баталгаажуулна.

## Бодит CI баталгаажуулалт (2026-12-03)

- Өмнөх [run 45927466494](https://github.com/B232270013/csa316/actions/runs/45927466494): lint амжилттай, 5/5 тест амжилттай, audit 6 эмзэг байдал (3 high, 1 moderate, 2 low), exit 1.
- Засвар: Express 4.21.2 → 4.22.3; ESLint 9.22.0 → 9.39.5. Audit-ийн санал болгосон хувилбарууд; security gate хэвээр.
- Дараах [run 47134083129](https://github.com/B232270013/csa316/actions/runs/47134083129): install, lint, test, audit бүгд success.

CI логийн холбогдох бодит мөрүүд:
```text
found 0 vulnerabilities
##[group]Run npm run lint
npm run lint
# tests 5
# pass 5
# fail 0
##[group]Run npm audit --audit-level=high
npm audit --audit-level=high
found 0 vulnerabilities
```

Linter өмнө нь ч амжилттай байсан; зохиомол before/after lint алдаа нэмээгүй. Screenshot болон локал audit JSON тусад нь авна.
