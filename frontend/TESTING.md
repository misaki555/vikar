FORMÅL
Denne frontend bruger to slags tests:

Unit/component tests med Jest (hurtige tests af komponenter og logik)
E2E tests med Playwright (rigtig browser, tester vigtige flows som login + redirect)

VIGTIGT: Kør kommandoer fra frontend-mappen
Åbn terminal i repo-roden og gå ind i frontend:
cd frontend
INSTALLATION (ens for hele teamet)
Anbefalet (reproducerbar install):
npm ci
Hvis npm ci fejler (fx mismatch mellem package.json og lockfile):
npm install
Windows-tip (EPERM / esbuild.exe):

Stop Vite (Ctrl+C i terminalen hvor "npm run dev" kører)
Stop Playwright hvis det kører
Prøv igen:
npm ci
Hvis nødvendigt:
rmdir /s /q node_modules
npm ci

JEST (Unit/component tests)
Kør alle Jest-tests:
npm test
Kør Jest direkte:
npm run test:jest
Ryd Jest cache hvis noget driller:
npx jest --clearCache
npm test
PLAYWRIGHT (E2E tests)
Første gang på en maskine: installer Playwright browsers:
npx playwright install
Kør alle E2E tests:
npm run test:e2e
Kør E2E med synlig browser (debug):
npx playwright test --headed
Hvis webServer ikke starter / timeout:
(PowerShell)
$env:DEBUG="pw:webserver"
npm run test:e2e
HVORFOR SKAL JEG IKKE STARTE VITE MANUELT?
Playwright er sat op med webServer i playwright.config.ts,
så Playwright selv starter Vite og venter på at URL’en svarer
før tests kører.
Standard URL (som vi bruger):
http://localhost:5173
Hvis localhost og 127.0.0.1 opfører sig forskelligt på Windows,
så brug localhost i config (det matcher Vite “Local: http://localhost:5173/”).
HVOR LIGGER TESTENE?
Jest tests:
frontend/src//*.test.ts
frontend/src//*.test.tsx
Playwright E2E tests:
frontend/e2e/*.spec.ts
TYPISKE FEJL (hurtige fixes)

Playwright: "No tests found"


Tjek at testfiler ligger i frontend/e2e/
Tjek at filerne ender på .spec.ts
Tjek at playwright.config.ts har: testDir: "./e2e"


Playwright webServer timeout


Sørg for at playwright.config.ts bruger samme URL som Vite lytter på
(oftest http://localhost:5173)


curl virker ikke i PowerShell
PowerShell har ofte curl som alias til Invoke-WebRequest.
Brug derfor:
curl.exe -I "http://localhost:5173"

PLAYWRIGHT OUTPUT (skal IKKE committes)
Playwright genererer artifacts som fx:
frontend/test-results/
frontend/playwright-report/
Disse skal ignoreres i git (se .gitignore nedenfor).
============================================================
GITIGNORE (så det gælder for ALLE på teamet)
Hvis I vil ignorere Playwright artifacts for alle (ikke kun din PC),
skal det stå i repo’ets .gitignore og committes.
Åbn .gitignore i repo-roden og tilføj:
Playwright artifacts (må ikke committes)
frontend/test-results/
frontend/playwright-report/
frontend/blob-report/
frontend/.playwright/
Hvis frontend/test-results/ allerede ligger lokalt (untracked), kan du slette den:
rmdir /s /q frontend\test-results
============================================================
HUSK: HVAD SKAL COMMITS MED I DIN BRANCH?
Det der skal med:

frontend/playwright.config.ts
frontend/e2e/ (dine .spec.ts filer)
frontend/package.json (scripts + dependency)
frontend/package-lock.json (Playwright dependency)
frontend/TESTING.md (hvis I opdaterer docs)
.gitignore (hvis du tilføjer ignore-regler)

Det der IKKE skal med:

frontend/test-results/ (skal ignoreres)
frontend/playwright-report/ (skal ignoreres)

Et godt commit-flow (fra repo-roden):
git add frontend/playwright.config.ts frontend/e2e frontend/package.json frontend/package-lock.json frontend/TESTING.md .gitignore
git commit -m "Add Playwright E2E smoke tests and update testing docs"
