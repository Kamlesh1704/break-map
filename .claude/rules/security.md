# Security rules

Security is a hard requirement, not a polish step. Treat every input as hostile until validated.
If a task conflicts with a rule here, stop and tell the user instead of working around it.

## 1. Trust boundaries (this project's main attack surface)

Breakmap reads OpenAPI specs and source code it did not write. Both are **untrusted input**.

- Validate everything from files, network, argv, env vars, and parsed YAML/JSON at the boundary with a schema. Allow-list, do not deny-list.
- **Parsing**: use safe parsers only (no YAML tags that construct objects, no `eval`, no `new Function`). Cap input size, nesting depth, and node count to stop YAML/JSON bombs ("billion laughs", deep nesting).
- **Prototype pollution**: never merge or assign untrusted keys onto plain objects. Reject `__proto__`, `constructor`, `prototype`. Use `Map` or `Object.create(null)` for keyed untrusted data. Avoid deep-merge helpers on untrusted data.
- **`$ref` resolution**: local file refs must resolve inside an allowed root (no `../` escape, resolve symlinks and compare real paths). Remote refs are off by default; if enabled, allow-list hosts, `https` only, block private/loopback/link-local/metadata IPs (SSRF), cap redirects, response size and timeout. Detect and cap circular and exponential ref expansion.
- **Paths**: never build file paths from untrusted strings without normalizing and checking containment. Never write outside the intended output directory.
- **ReDoS**: no regexes with nested quantifiers on untrusted input. Prefer string methods or bounded patterns. Never build a `RegExp` from user input without escaping.
- **Command injection**: do not use `exec`/shell strings. Use `execFile`/`spawn` with an argument array and `shell: false`. Never interpolate untrusted data into a command.
- **Resource limits**: bound memory, file count, and runtime for any loop driven by input size. Fail with a clear error, never hang.

## 2. Output and injection (XSS, HTML, Markdown, terminal)

- Anything derived from a spec or source code (field names, descriptions, paths) is untrusted when rendered.
- **HTML/React**: rely on React's default escaping. Never use `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval`, or inline event-handler strings. If rich text is unavoidable, sanitize with a vetted library (DOMPurify) behind one reviewed wrapper and ask the user first.
- **URLs**: validate `href`/`src` against an allow-list of schemes (`https:`, `http:`, `mailto:`). Reject `javascript:` and `data:`. Add `rel="noopener noreferrer"` to `target="_blank"`.
- **Generated HTML reports**: ship with a strict CSP (`default-src 'none'`; script/style by hash or nonce, no `unsafe-inline`/`unsafe-eval`). Embedded JSON data is serialized safely (escape `<`, `>`, `&`, U+2028/2029) so `</script>` cannot break out.
- **Markdown / PR comments / GitHub step summaries**: escape untrusted text; do not allow raw HTML or mentions (`@user`) to be injected.
- **Terminal output**: strip ANSI/control characters from untrusted strings before printing.
- **SQL/NoSQL** (if a database is ever added): parameterized queries or an ORM's bound parameters only; never string-concatenate queries. Same for LDAP, XPath, and template engines.

## 3. Web application checklist (apply when a server/web app exists)

- **CSRF**: SameSite=Lax/Strict cookies plus anti-CSRF tokens (or double-submit) on state-changing requests; check `Origin`/`Referer`; never change state on GET.
- **Auth/session**: `HttpOnly`, `Secure`, `SameSite` cookies; short-lived tokens; rotate on login; hash passwords with Argon2id/bcrypt; rate-limit and lock out brute force; MFA where possible. Never store tokens in `localStorage`.
- **Authorization**: deny by default; check permissions server-side on every request and object (prevents IDOR/BOLA). Never trust client-supplied roles or ids.
- **Headers**: CSP, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`/`X-Frame-Options` (clickjacking).
- **CORS**: explicit origin allow-list; never `*` with credentials.
- **Uploads**: validate type by content, cap size, store outside web root, randomize names, never execute.
- **SSRF / open redirect**: allow-list outbound hosts and redirect targets.
- **Mass assignment**: pick allowed fields explicitly; never spread request bodies into models.
- **Rate limiting and request size limits** on every public endpoint.
- **Errors**: generic messages to clients, detail in server logs only. No stack traces to users.
- **Transport**: HTTPS everywhere, TLS verification never disabled (`rejectUnauthorized: false` is forbidden).

## 4. Secrets and data

- Never hardcode secrets, tokens, keys, or credentials. Read from env/secret manager. Commit only `.env.example` with fake values.
- Never log secrets, tokens, full request bodies, or personal data. Redact before logging.
- Do not read, print, or edit `.env*` files, private keys, or credential stores.
- Use `crypto.randomUUID()` / `crypto.randomBytes()` for ids and tokens. Never `Math.random()` for anything security related. Use `crypto.timingSafeEqual` to compare secrets.
- Do not invent cryptography. Use Node's `crypto`/WebCrypto with modern algorithms (AES-GCM, SHA-256+, Ed25519).
- Collect and keep the minimum data needed.

## 5. Supply chain and CI

- Dependencies: pinned exact versions, lockfile committed, `pnpm install --frozen-lockfile` in CI, run `pnpm audit` regularly. Prefer few, well-maintained packages. Be wary of install scripts and typosquats; do not enable lifecycle scripts for new packages without asking.
- **GitHub Actions** (future `packages/action`):
  - Set `permissions:` explicitly with least privilege (default `contents: read`).
  - Pin third-party actions to a full commit SHA.
  - Never interpolate `${{ github.event.* }}` (PR titles, branch names, bodies) directly into `run:` scripts. Pass through `env:` and quote it. This prevents script injection.
  - Avoid `pull_request_target` with checkout of untrusted code. Never expose secrets to fork PRs.
  - Treat action inputs as untrusted.
- Publishing: use npm provenance and 2FA; never commit tokens.

## 6. Secure defaults and failure

- Fail closed: on a validation or auth failure, refuse. Never default to the permissive path.
- Least privilege for file, network, and process access.
- Prefer secure-by-default options; require an explicit flag to loosen (`--allow-remote-refs`).
- Add a test for every security control (traversal blocked, oversized input rejected, malicious field name rendered inert).

## Before finishing any task that touches input, output, files, network, or auth

Run through this checklist and mention any item you could not satisfy:

- [ ] All external input validated; unknown data typed `unknown` until narrowed
- [ ] No injection sink fed with untrusted data (HTML, shell, path, regex, SQL, URL)
- [ ] No secrets in code, logs, or output
- [ ] Limits on size/depth/time for input-driven work
- [ ] Errors do not leak internals
- [ ] New dependency was approved, pinned, and audited
- [ ] Security test added
