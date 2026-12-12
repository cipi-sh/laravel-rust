<div align="center">

<a href="https://cipi.sh">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cipi.sh/brand/cipi-logo-dark.svg">
    <img src="https://cipi.sh/brand/cipi-logo.svg" alt="Cipi" height="48">
  </picture>
</a>

# Cipi Blog · Laravel Rust

**A small blog with an admin area, built on [Laravel for Rust](https://laravel.com/rust/docs) and deployed by [Cipi](https://cipi.sh) on your own Ubuntu VPS.**

One compiled binary, built with `cargo` at every deploy and switched blue/green behind Nginx — with MariaDB, the queue worker and the scheduler.

</div>

> [!WARNING]
> Laravel for Rust is in beta, and Cipi's support for it (`--rust`) is **experimental**. Use this edition to learn and to try things on a staging server.

---

## The same blog, eight stacks

This repository is one of eight editions of the **same application**: the same pages, the same [shadcn/ui](https://ui.shadcn.com) look, the same demo posts and — where there is an admin area — the same admin account. Each is built on a different stack and deployed by [Cipi](https://cipi.sh) on a plain Ubuntu VPS.

| Edition | Stack | What it shows |
| --- | --- | --- |
| [laravel-php](https://github.com/cipi-sh/laravel-php) | Laravel · PHP-FPM | The classic: zero-downtime releases, queue, scheduler |
| [laravel-octane](https://github.com/cipi-sh/laravel-octane) | Laravel · Octane on FrankenPHP | An app kept in memory, with PHP-FPM as a safety net |
| [laravel-jit](https://github.com/cipi-sh/laravel-jit) | Laravel · PHP JIT | The JIT turned on for one app, with a CPU benchmark |
| **[laravel-rust](https://github.com/cipi-sh/laravel-rust)** | **Laravel for Rust** | **A compiled binary, switched blue/green** |
| [laravel-go](https://github.com/cipi-sh/laravel-go) | Laravel for Go | A compiled binary, switched blue/green |
| [symfony](https://github.com/cipi-sh/symfony) | Symfony | Doctrine migrations, Messenger, zero-downtime releases |
| [wordpress](https://github.com/cipi-sh/wordpress) | WordPress (Bedrock) | WordPress from Git, with the Cipi page cache |
| [node-ssr](https://github.com/cipi-sh/node-ssr) | Next.js (SSR) | A Node server, blue/green, with a seeder |

## What's inside

- **Public blog** — the home page with published posts (9 per page), and a page for each post at `/posts/{slug}`.
- **Admin area** at `/admin/posts` — sign in, see how many posts are published and how many are drafts, create, edit, publish, unpublish and delete posts. Drafts are never public.
- **The runtime on screen** — the footer of every page and the *Runtime* card of the admin say which stack is serving: Laravel Rust version, `rustc` version, database.
- **Stack** — Laravel for Rust 0.3 (`laravel-rust` crate with the `database-mysql` feature), Inertia v3 + React 19 + TypeScript, Tailwind CSS v4 with [shadcn/ui](https://ui.shadcn.com) components, MariaDB.
- **Tests** — HTTP feature tests in `tests/` (`cargo test`), run against MariaDB in CI.
- **Server settings in Git** — [`cipi.yml`](cipi.yml).
- **CI/CD** — [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): tests on every push and pull request, deploy to your Cipi server from `main`.

### The demo account

The seeder creates one admin user:

| Email | Password |
| --- | --- |
| `demo@cipi.sh` | `Demo[123]@_CiPi!!!` |

> [!CAUTION]
> This password is public: it is written in this README. On a server reachable from the internet, change it right after seeding (see [Change the demo password](#change-the-demo-password)), or the admin area is everybody's.

---

## Run it on your computer

### What you need

| Tool | Version |
| --- | --- |
| Rust | the stable toolchain, 1.99 or newer (`rustup update stable`) |
| Node.js | 22.18+ or 24.11+ |
| MariaDB | 10.11+ (or MySQL 8) |
| The `laravel` CLI | optional: without it, use `cargo run -- <command>` |

### Step by step

```bash
# 1. Get the code
git clone https://github.com/cipi-sh/laravel-rust.git cipi-blog
cd cipi-blog

# 2. Create a database
mysql -u root -p -e "CREATE DATABASE blog CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"

# 3. Configure the app
cp .env.example .env
#    then edit DATABASE_URL in .env, e.g. mariadb://root:secret@127.0.0.1/blog
cargo run -- key:generate

# 4. Create the tables and the demo data
cargo run -- migrate
cargo run -- db:seed

# 5. Install and build the frontend
npm install
npm run build

# 6. Start the app
cargo run
```

Open <http://localhost:8000> for the blog and <http://localhost:8000/login> for the admin.

While you work on the code, `npm run dev` runs the app, the queue worker and Vite together, and restarts the binary when a `.rs` file changes.

### Useful commands

```bash
cargo test                      # the feature tests (needs the database of DATABASE_URL)
cargo clippy --all-targets      # lint Rust
cargo fmt                       # format Rust
npm run types:check             # TypeScript
npm run check                   # lint and format the frontend
cargo run -- route:list         # the routes
cargo run -- migrate:fresh --seed   # start the database over, with the demo data
```

> The tests create their own copies of the database (`blog_1`, `blog_2`, …), so the database user in `DATABASE_URL` needs permission to create databases.

---

## Deploy it with Cipi

This takes a fresh Ubuntu VPS to a live blog with HTTPS. Commands that start with `sudo cipi` run **on the server**, over SSH.

### 1. A server with Cipi

You need a fresh **Ubuntu 24.04 or 26.04** server (a real VM, not a container), ports 22, 80 and 443 open, and a domain whose `A` record points at it. Linking a release binary needs memory: **4 GB of RAM, or 2 GB plus swap**.

```bash
ssh root@your-server
wget -O - https://cipi.sh/setup.sh | bash
```

The install takes about ten minutes. From then on, connect as the `cipi` user and run every command with `sudo cipi …` ([installation guide](https://cipi.sh/docs/installation)).

### 2. Create the app

Point `blog.example.com` (your domain) at the server, then:

```bash
sudo cipi app create --rust --user=blog --domain=blog.example.com \
    --repository=https://github.com/cipi-sh/laravel-rust.git --engine=mariadb
```

| Flag | Why |
| --- | --- |
| `--rust` | The *Laravel Rust* app type: cargo build at every deploy, blue/green switch |
| `--user=blog` | The app's name and its Linux user |
| `--domain` | The domain Nginx answers on |
| `--repository` | This repository. A public repository given by its `https://` address needs no deploy key. For your fork, use its SSH address (`git@github.com:you/laravel-rust.git`) and add the deploy key Cipi prints (`sudo cipi deploy blog --key`) to the repository as a read-only key |
| `--engine=mariadb` | The database on MariaDB. Cipi writes a `mariadb://` URL in the app's `.env` |

The first Laravel Rust app installs the toolchain (Rust via rustup, a C compiler, Node for the frontend). Cipi then creates the Linux user, the database, `~/shared/.env` (with `APP_KEY`, `APP_URL` and `DATABASE_URL`), two local ports for the blue/green slots, a queue worker and the scheduler.

**Save the summary**: the database password is shown once.

Until the first deploy has run, the domain answers `502`: nothing runs behind Nginx yet.

### 3. Deploy

```bash
sudo cipi deploy blog
```

What happens:

1. **Clone** the commit into `~/releases/N`, with the shared `.env` and `storage/` linked in.
2. **Check the database driver** — this repository already enables `database-mysql` in `Cargo.toml`, so nothing is added.
3. **Frontend** — `npm ci` and `npm run build`.
4. **Build** — `cargo build --release --locked`. The first build compiles every crate: several minutes, more on a small server. Later deploys reuse the build cache.
5. **Migrate** — `bin/app migrate --force` (the migrations are compiled into the binary).
6. **Switch** — the new binary starts on the idle slot; Nginx moves to it only when it answers on `/up`, and the old one finishes its requests.
7. **Worker** — the queue worker restarts on the new release.

If the first build is stopped by the time limit, give it more time and deploy again (what was compiled is kept):

```bash
sudo cipi app deploy-config blog --build-timeout=3600
sudo cipi deploy blog
```

### 4. HTTPS

```bash
sudo cipi ssl install blog
```

A Let's Encrypt certificate, renewed by itself. `APP_URL` already starts with `https://`.

### 5. Load the demo data

```bash
sudo cipi app artisan blog db:seed --force
```

`cipi app artisan` runs a command of the binary in the release being served. The seeder creates the demo account and the posts. It can run again at any time: it restores the demo posts, keeps the posts you added and leaves the account's password as it is.

Open `https://blog.example.com` — and `https://blog.example.com/login` to sign in.

### 6. Change the demo password

The app has a command for it. As the app's user, so it can ask for the password without echoing it:

```bash
sudo su - blog
laravel user:password demo@cipi.sh       # asks for the new password
exit
```

From a script, `sudo cipi app artisan blog user:password demo@cipi.sh --password='…'` does the same in one line (the password then ends up in the shell history). Changing the password signs out every other session of that user.

### 7. Server settings from `cipi.yml`

[`cipi.yml`](cipi.yml) keeps this app's server settings in Git: the Node version of the frontend build, the health route, how many releases to keep, a database snapshot before each deploy and the time the first build may take.

```bash
sudo cipi yml validate blog
sudo cipi yml plan blog      # shows what would change
sudo cipi yml apply blog     # applies it, all or nothing
sudo cipi yml auto blog on   # from now on, after every successful deploy
```

To have Cipi probe `/up` every five minutes and roll back an unhealthy release by itself, uncomment the `health:` block with your domain.

---

## Deploy from GitHub Actions

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs the tests on every push and pull request, and deploys `main` to your Cipi server once they pass:

| Job | When | What |
| --- | --- | --- |
| **Rust** | every push and pull request | `cargo fmt --check`, `cargo clippy`, `cargo test` against a MariaDB service |
| **Frontend** | every push and pull request | `npm ci`, TypeScript, lint and format, `npm run build` |
| **Deploy with Cipi** | pushes to `main` (and *Run workflow*), after the tests | asks your server to deploy, checks the health URL, rolls back if the new release does not answer |

The deploy job is **skipped until you configure it**, so forks and pull requests stay green. The server still does the build: CI gives the order and waits for the result. The script it runs is [`.github/cipi-deploy.sh`](.github/cipi-deploy.sh).

### 1. Choose how CI reaches the server

| | API (recommended) | SSH |
| --- | --- | --- |
| The secret can | deploy, roll back, read the status — nothing else | run any `cipi` command as root |
| Server needs | the Cipi API installed on a domain of its own | port 22 open to GitHub's runners |
| Waits for the result | yes (polls the deploy job) | yes |

### 2a. Set it up with the API

On the server, once. The API is a separate app on its own domain: point `api.example.com` at the server first.

```bash
sudo cipi api api.example.com
```

Create a token that can only deploy:

```bash
sudo cipi api token create --name=github-blog --abilities=deploy-manage --expires=2027-12-31
```

The token is shown once. In GitHub, open the repository → **Settings → Secrets and variables → Actions**:

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `CIPI_API_URL` | `https://api.example.com` |
| Secret | `CIPI_API_TOKEN` | the token |
| Variable | `CIPI_APP` | `blog` |
| Variable | `HEALTH_URL` | `https://blog.example.com/up` |

If the API is limited by IP (`sudo cipi api ip-whitelist`), remember that GitHub's hosted runners change address at every run.

### 2b. Or set it up with SSH

On your computer, make a key used only by CI and authorize it on the server:

```bash
ssh-keygen -t ed25519 -C "github-blog" -f ./ci_deploy -N ""
ssh cipi@your-server "sudo cipi ssh add '$(cat ./ci_deploy.pub)'"
ssh-keyscan -t ed25519 your-server        # → SERVER_KNOWN_HOSTS
```

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `SERVER_HOST` | the server's IP or hostname |
| Secret | `SERVER_SSH_KEY` | the whole content of `./ci_deploy` |
| Secret | `SERVER_KNOWN_HOSTS` | the `ssh-keyscan` line (check its fingerprint against the server's) |
| Variable | `CIPI_DEPLOY_VIA` | `ssh` |
| Variable | `CIPI_APP` | `blog` |
| Variable | `HEALTH_URL` | `https://blog.example.com/up` |

Then delete `./ci_deploy` and `./ci_deploy.pub` from your computer.

### 3. Optional settings

| Variable | Default | Meaning |
| --- | --- | --- |
| `CIPI_DEPLOY_VIA` | `api` | `api` or `ssh` |
| `CIPI_DEPLOY_TIMEOUT` | `45` | Minutes to wait for the deploy over the API. The first Rust build is long. |

The job runs in the GitHub **environment** `production`: under **Settings → Environments → production** you can require a reviewer before each deploy, or keep the secrets there instead of at repository level.

### 4. One trigger per app

Cipi also deploys on `git push` through its own webhook. With the pipeline in charge, turn that off, or every push deploys twice (and the second deploy hits the lock):

```bash
sudo cipi app webhook auto blog off
```

If you turn on `rollback_on_unhealthy` in `cipi.yml`, Cipi rolls back an unhealthy release by itself: the pipeline then turns red without a second rollback being needed.

### 5. Try it

Push a commit to `main` and open the **Actions** tab: *Rust* and *Frontend* run first, then *Deploy with Cipi*. On the server:

```bash
sudo cipi deploy blog --status     # running, queued or idle
sudo cipi deploy blog --audit      # who deployed what, from where
```

If you'd rather deploy on every push **without** tests, skip this section: the Cipi webhook does it ([auto-deploy](https://cipi.sh/docs/auto-deploy)).

---

## Everyday operations

```bash
sudo cipi node status blog            # the two slots, the queue worker
sudo cipi node restart blog           # zero-downtime restart (after editing the .env)
sudo cipi node logs blog              # what the binary wrote to stderr
sudo cipi app env blog                # edit ~/shared/.env
sudo cipi deploy blog --rollback      # back to the previous release
sudo cipi app artisan blog migrate:status
sudo cipi app logs blog --type=deploy
sudo cipi rust status                 # the toolchain and the apps that use it
sudo cipi rust update                 # the latest stable Rust (the next deploy rebuilds)
```

As the app's user (`sudo su - blog`), `laravel <command>` runs the live binary: `laravel route:list`, `laravel queue:failed`.

A rollback moves the code back, not the database: migrations only go forward.

## Where things are

```text
src/
├── app.rs                         # migrations, auth, routes, middleware (trusted proxy for Nginx)
├── routes/web.rs                  # blog, login, admin routes
├── http/handlers/blog.rs          # home and post pages
├── http/handlers/sessions.rs      # sign in (rate limited), sign out
├── http/handlers/admin/posts.rs   # admin CRUD
├── http/middleware/…              # shared Inertia props: user, flash, stack
└── models/post.rs                 # Post model, scopes, unique slugs, factory
database/
├── migrations/                    # users, sessions, cache, jobs, posts
├── seeders/mod.rs                 # demo account and posts
└── data/posts.json                # the demo posts, the same in every edition
resources/js/                      # Inertia pages and shadcn/ui components
tests/                             # feature tests
cipi.yml                           # server settings
.github/workflows/deploy.yml       # CI/CD
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `502 Bad Gateway` right after `app create` | No release yet: run the first deploy |
| The deploy stops at `not a valid object name: main` | The app follows another branch: `sudo cipi app edit blog --branch=main` |
| The build is killed after a few minutes | Out of memory while linking: add swap, or build with `jobs = 1` under `[build]` in `~blog/.cargo/config.toml` |
| `requires rustc 1.99 or newer` | `sudo cipi rust update`, then deploy |
| The deploy times out during the first build | `sudo cipi app deploy-config blog --build-timeout=3600`, deploy again |
| URLs start with `http://` | `trust_proxies(["127.0.0.1"])` in `src/app.rs` — already there |
| `400 Bad Request` on another domain | Laravel answers only for the host of `APP_URL`: add `trust_hosts([...])` for aliases |
| The CI deploy job is skipped | The variable `CIPI_APP` is missing, or the push is not on `main` |
| CI: `401` from the API | The token expired or lacks `deploy-manage`: `sudo cipi api token list` |

More: [Laravel Rust on Cipi](https://cipi.sh/docs/laravel-rust) · [the step-by-step guide](https://cipi.sh/guides/deploy-laravel-rust) · [CI pipelines](https://cipi.sh/docs/ci-pipelines).

## License

MIT. Built on the [Laravel for Rust skeleton](https://github.com/laravel/rust) (MIT). [Cipi](https://cipi.sh) is free and open source under the MIT license — made in Italy by [Andrea Pollastri](https://web.ap.it).
