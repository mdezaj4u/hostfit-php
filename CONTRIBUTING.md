# Contributing to HostFit PHP

Issues and pull requests in English or Hindi are welcome. Small, reproducible cases help the most.

## Report a mismatch

Reduce the problem to a few fictional packages and a sample host profile. Include the rule, expected result, actual result and whether development packages were enabled. When available, mention the Composer version and result on a matching runtime.

Keep customer details, private package names, raw production lock files and server dumps out of issues. See [SECURITY.md](SECURITY.md) for private reporting.

## Make a change

1. Start with a failing example under `test/` or a small example profile.
2. Edit `hostfit.js` for behaviour shared by the CLI and UI, `cli.cjs` for the command line, or the files in `ui/` for the page. Keep the browser working without a network connection.
3. Run `node bundle.cjs`, `node --test` and `node bundle.cjs --check`. Include the rebuilt `index.html` with the source change.
4. Describe the user-facing effect and the cases you checked in the pull request.

Use Node.js 20 or newer. No npm install is required. New syntax needs tests for the first included version, the first excluded version and unknown patch numbers. When in doubt, require review.

## Browser checks

Open the rebuilt page and try the demo in both languages. Check that a new file clears sample host values, that an edit hides stale results and that an exported text report excludes package names.

For the optional automated browser test, use Python 3 with Playwright and Chromium installed.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 test/browser_smoke.py
```

Set the `CHROMIUM` environment variable to use an existing browser executable. This test runs locally with networking disabled. The default GitHub workflow runs the dependency-free Node suite.

## Useful first contributions

- Add a minimal, anonymous example for an extension naming difference between panels.
- Improve the Hindi help text after trying it on a small phone.
- Add coverage for supported Composer syntax at tricky version boundaries.

For maintainers, reproduce reported discrepancies with a small fixture, check the platform rule against Composer, and record the fix and any limitations in the changelog before tagging a release.
