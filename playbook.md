# Playbook – NIS2-Panik-Übersetzer

## Environment Recovery
Problem: System restart, local services down.
Kontext: Startet Next.js und den Cloudflare Tunnel.

Lösung:
```powershell
# Terminal 1: Next.js
npm run dev

# Terminal 2: Cloudflare Tunnel
.\cloudflared.exe tunnel --config config.yml run
```
- Getestet: Ja, 31.03.2026

## Deployment & Tunnel Configuration
Kontext: Einstellen des Cloudflare Tunnels für die Domäne.
Lösung:
```yaml
# config.yml
tunnel: [UUID]
credentials-file: [PATH]
ingress:
  - hostname: nis2uebersetzer.dc-infosec.de
    service: http://localhost:3000
  - service: http_status:404
```
- Getestet: Ja, 31.03.2026
