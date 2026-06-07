# Deployment Layout

Recommended host layout:

- `/srv/platform/apps/hologram-co-creation`: this app source, compose file, and runtime data.
- `/srv/platform/apps/hologram-co-creation/data`: local JSON data for the MVP.
- `/srv/platform/shared/nginx/sites-available`: optional future shared Nginx config archive.
- `/srv/platform/backups/hologram-co-creation`: future backups.

Runtime isolation:

- Each future project gets its own `/srv/platform/apps/<app-id>` directory.
- Each project gets its own Docker Compose project and local app port.
- Nginx owns public ports 80/443 and proxies domains to local ports.
- Avoid placing app data inside image layers; use per-app data volumes or directories.

Current hologram app:

- Local app port: `127.0.0.1:3101`
- Container port: `3000`
- Data directory: `./data`
- Nginx entry: `deploy/nginx-hologram.conf`

## Current Server Deployment

Server:

- IP: `<server-ip>`
- OS: Ubuntu 24.04.1 LTS
- Public ports: `22`, `80`, `443`
- Edge proxy: Nginx
- Runtime: Docker + Docker Compose

Installed host components:

- Docker Engine
- Docker Compose plugin
- Nginx
- UFW

Active app:

- App id: `hologram-co-creation`
- App root: `/srv/platform/apps/hologram-co-creation`
- Compose project: `hologram`
- Container: `hologram-web`
- Image: `platform/hologram-co-creation:latest`
- Local upstream: `127.0.0.1:3101`
- Public URL: `https://holostarcreator.qzz.io`
- IP fallback URL: `http://<server-ip>`
- Runtime data: `/srv/platform/apps/hologram-co-creation/data`

Session cookie mode:

- `COOKIE_SECURE=true` after HTTPS is enabled.
- Use `COOKIE_SECURE=false` only for temporary plain HTTP/IP deployments.

TLS:

- Certificate provider: Let's Encrypt via Certbot Nginx plugin.
- Certificate domain: `holostarcreator.qzz.io`.
- Current certificate expiry observed during deployment: `2026-09-03`.
- Certbot renewal timer is installed by the Ubuntu package.

## Operations

SSH into the server, then:

```bash
cd /srv/platform/apps/hologram-co-creation
docker compose -p hologram ps
docker compose -p hologram logs --tail=120
docker compose -p hologram restart hologram-web
```

Rebuild after uploading source changes:

```bash
cd /srv/platform/apps/hologram-co-creation
cp deploy/docker-compose.hologram.yml docker-compose.yml
docker compose -p hologram build
docker compose -p hologram up -d
```

Validate:

```bash
curl -fsS http://127.0.0.1:3101/ | head
curl -fsS http://127.0.0.1/ | head
curl -I https://holostarcreator.qzz.io/
certbot certificates
```

Backup MVP JSON data:

```bash
mkdir -p /srv/platform/backups/hologram-co-creation
tar -czf /srv/platform/backups/hologram-co-creation/data-$(date +%F-%H%M%S).tar.gz \
  -C /srv/platform/apps/hologram-co-creation data
```

## Future Project Onboarding Rules

For each new platform:

- Use a new app id, for example `/srv/platform/apps/<app-id>`.
- Allocate a new localhost port, for example `3102`, `3103`, `3104`.
- Use a separate Docker Compose project name.
- Use separate data directories or named volumes.
- Add a new Nginx `server_name` block for that domain.
- Do not reuse another project's container name, local port, data directory, or compose project.

Suggested port allocation:

- `3101`: hologram co-creation platform
- `3102`: next app
- `3103`: next app
- `3201+`: API-only services
- `3301+`: admin/internal tools

After domain binding:

1. Point the domain `A` record to the target server IP.
2. Create a dedicated Nginx server block with `server_name your-domain.com`.
3. Install Certbot or another ACME client.
4. Issue HTTPS certificate.
5. Change the app environment to `COOKIE_SECURE=true`.
6. Recreate the app container.
