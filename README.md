# HostFit PHP

**Check a PHP app against a hosting plan before you deploy it.** Open one HTML file, select your Composer file and enter the PHP settings from your hosting panel. HostFit shows which package needs a different PHP version or a missing extension. Everything runs locally.

[हिन्दी में शुरू करें](README.hi.md) · [Example inputs](examples/) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

## Try it in one minute

1. Download the repository ZIP and extract it. Open `index.html` in a browser. No install, server or SSH access is needed.
2. The built-in example shows **5 of 7** checks matching. The root project accepts PHP 8.2, but `sample/receipts` requires PHP 8.3 or newer and the `intl` extension.
3. Change PHP to `8.3.12`, add `intl` to the extension list and select **Check compatibility**. The example now shows **7 of 7** matches.
4. Select **New check** to start with your own files. The **हिन्दी** button changes the interface language.

## Check your project

Prefer the project's **composer.lock**. HostFit reads its root platform requirements and the requirements of locked packages. A **composer.json** check covers only direct requirements and conflicts. A green result for that file can miss a stricter dependency in the lock file.

In your hosting panel, select the right site and find its active PHP version and enabled modules. Enter that version and the **full** list for that runtime. Some hosts show only optional modules. Confirm any apparent omissions with your provider. Web PHP, scheduled tasks and command-line PHP can use different settings.

Use comma-separated names, spaces, one module per line or the output of `php -m`. Add a module version as `redis=6.1.0`. A minor version like `8.2` is enough for `^8.1`. A rule such as `>=8.2.5` needs the patch number. A blank extension list leaves extension checks open for review.

| Result | Meaning | What to do |
| --- | --- | --- |
| Fix | The given profile disagrees with a requirement or conflict. | Expand the row, check the requesting packages and confirm the host settings. |
| Review | A detail is missing, a provider may satisfy the rule or a constraint needs Composer. | Add the exact version or verify it in the target environment. |
| Matched | The supplied information meets the rules tested for this item. | Continue with the deployment checks for the app. |

The report groups rules by platform item. If four packages require PHP, PHP still counts as one check. A failed rule takes precedence over a review in that group. Expand a row to see every rule.

## What stays private

The page has no analytics, network dependencies or persistent project storage. It does not contact your server, run PHP, execute Composer scripts or install packages. **Save report** creates an English text summary with the PHP version, counts and affected platform identifiers. Package names, raw constraints, paths and URLs are omitted. Review the summary before sharing it. Detailed on-screen results and CLI JSON can include private package names.

Do not paste `.env`, credentials, an entire `phpinfo()` page or an unredacted configuration dump. Files are limited to 8 MiB each.

## Optional CLI

Node.js 20+ is needed only for the CLI, tests and rebuild. No dependency installation is needed.

```sh
node cli.cjs examples/store.lock --host examples/working-host.json
node cli.cjs examples/store.lock --host examples/host.json --dev --json
```

The first example exits with 0. The second intentionally demonstrates mismatches and exits with 1. Point `--host` at a JSON profile like this one.

```json
{
  "php": "8.3.12",
  "extensions": ["json", "intl", "pdo_mysql", "mbstring", "gd", "zip", "redis=6.1.0"]
}
```

| Exit | HostFit result |
| --- | --- |
| 0 | All listed checks matched |
| 1 | One or more mismatches |
| 2 | Manual review required or no platform constraints found |
| 3 | Invalid input or usage |

By default the check covers production dependencies. `--dev` adds root development rules and locked development packages. `--json` prints the full structured result, including owners and constraints. Use it only where full logs are appropriate.

## Scope and limits

- Checks stable numeric versions, comparisons, caret and tilde ranges, trailing wildcards, hyphen ranges, AND and OR. Unrecognised version syntax goes to review.
- Reads `php` and `ext-*` requirements. Other platform types, including Composer APIs, PHP build variants and `lib-*`, require manual review.
- Reads declared conflicts where available. Missing or mismatched items supplied by a package via `provide` or `replace` go to review. No dependencies are resolved, installed or fetched.
- Assumes a current lock file. HostFit cannot check whether it matches the root manifest. Platform overrides are ignored. Undeclared requirements, database access, permissions, web roots and server configuration are outside the check.
- For a final check where Composer is available, run `composer check-platform-reqs --no-dev` against installed production dependencies or `composer check-platform-reqs --lock --no-dev` against the lock file. Confirm the web runtime separately if it differs.

See Composer's [platform packages](https://getcomposer.org/doc/articles/composer-platform-dependencies.md), [version rules](https://getcomposer.org/doc/articles/versions.md) and [platform check command](https://getcomposer.org/doc/03-cli.md#check-platform-reqs).

## Development

```sh
node bundle.cjs
node --test
node bundle.cjs --check
```

The CLI and browser share [hostfit.js](hostfit.js). The [UI source](ui/) and [example data](examples/) are bundled into the portable `index.html`. Edit the sources, rebuild, and commit the updated HTML with your changes. The [contribution guide](CONTRIBUTING.md) includes browser tests and ideas for small improvements.
