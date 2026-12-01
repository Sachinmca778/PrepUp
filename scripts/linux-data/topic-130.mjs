export const topic130 = {
  meta: {
    name: '130. Linux: Package Management, Systemd & Journalctl',
    description: 'APT (.deb) vs DNF (.rpm) vs Alpine APK (--no-cache), GPG keyrings, tar -czvf/-xzvf, systemd vs SysVinit, systemctl reload vs restart, Production Unit File aur journalctl centralized logs.',
    color: 'teal',
    icon: 'wrench',
    order: 130,
    category: 'DevOps & Cloud',
  },
  questions: [
    {
      question: 'Linux Package Managers (APT, DNF/YUM, APK) aur Low-Level tools (dpkg, rpm) me kya difference hai?',
      answer: `Linux software installations cryptographically-signed repositories use karti hain:

| Distro Family | Package Format | Low-Level Tool | High-Level Manager (Auto Dependency Resolver) |
|---|---|---|---|
| **Debian / Ubuntu** | \`.deb\` | \`dpkg\` | \`apt\` / \`apt-get\` |
| **RHEL / Rocky / CentOS** | \`.rpm\` | \`rpm\` | \`dnf\` / \`yum\` |
| **Alpine Linux (Docker)** | \`.apk\` | \`apk\` | \`apk\` |

### APT Daily Commands:
- \`sudo apt update\`: Package index refresh karta hai (install nahi karta).
- \`sudo apt upgrade -y\`: Installed packages upgrade karta hai.
- \`sudo apt remove nginx\` vs **\`sudo apt purge nginx\`**: \`remove\` config files chhod deta hai, \`purge\` binaries + configs sab clean karta hai!
- \`sudo apt autoremove -y && sudo apt clean\`: Unused dependencies aur \`.deb\` cache clean karta hai.`,
      tags: 'package-managers, apt, dnf, dpkg, purge',
      difficulty: 'EASY',
    },
    {
      question: 'Docker me Alpine Linux ka apk --no-cache kyun use karte hain aur tar archives (-czvf / -xzvf) kaise kaam karte hain?',
      answer: `### 1. Alpine \`apk --no-cache\` (Slim Docker Images):
\`\`\`dockerfile
FROM alpine:3.19
RUN apk add --no-cache curl openjdk17-jre-headless
\`\`\`
\`--no-cache\` package repository index ko container layer disk par save nahi hone deta, jisse Docker image size **20MB+ chhota** rehta hai!

### 2. \`tar\` Archiving & Compression:
- \`.tar\` = Tape Archive (sirf bundle, no compression).
- \`.tar.gz\` = Gzip compressed tarball (~80% size reduction).
- **Flags:** \`-c\` (Create), \`-x\` (Extract), \`-z\` (Gzip), \`-v\` (Verbose), \`-f\` (Filename).

\`\`\`bash
tar -czvf app-backup.tar.gz /var/www/app/     # Backup / Compress
sudo tar -xzvf tomcat.tar.gz -C /opt/         # Extract to target directory (-C)
\`\`\``,
      tags: 'alpine, apk, tar, compression, docker',
      difficulty: 'EASY',
    },
    {
      question: 'Systemd (PID 1) kya hai aur SysVinit se kaise superior hai? systemctl ke essential commands kaunse hain?',
      answer: `\`systemd\` modern Linux (Ubuntu 16+, RHEL 7+) ka default init aur service manager hai (PID 1).

### Systemd Advantages over SysVinit:
- **Parallel Boot:** Independent services ek sath start hoti hain (fast server boot).
- **Auto-Restart:** App crash hone par automatically restart kar deta hai (\`Restart=always\`).
- **Dependency Ordering:** \`After=network.target postgresql.service\`.
- **Cgroups Limits:** Per-service RAM, CPU aur File Descriptor (\`LimitNOFILE\`) limits.

### \`systemctl\` Essential Commands:
\`\`\`bash
sudo systemctl status nginx
sudo systemctl start | stop | restart nginx
sudo systemctl reload nginx       # 🌟 Zero-downtime config reload (Nginx connections nahi tutenge!)
sudo systemctl enable nginx       # Server reboot par auto-start ON
systemctl is-active --quiet nginx # Bash health check scripts me exit code 0/1 check
\`\`\``,
      tags: 'systemd, systemctl, sysvinit, reload-vs-restart',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Spring Boot / Backend App ke liye Production-Grade Systemd Unit File kaise likhte aur activate karte hain?',
      answer: `File path: \`/etc/systemd/system/backend-api.service\`

\`\`\`ini
[Unit]
Description=Backend REST API Spring Boot Service
After=network.target postgresql.service
Requires=postgresql.service

[Service]
Type=simple
User=appuser
Group=appuser
WorkingDirectory=/opt/backend
EnvironmentFile=/opt/backend/.env
ExecStart=/usr/bin/java -Xms512m -Xmx2048m -jar /opt/backend/app.jar

# Auto Crash Recovery:
Restart=always
RestartSec=5s

# File Descriptor limit & Security Hardening:
LimitNOFILE=65535
NoNewPrivileges=true
ProtectSystem=full

[Install]
WantedBy=multi-user.target
\`\`\`

### Activation Steps:
\`\`\`bash
sudo systemctl daemon-reload                # Nayi unit file reload karein
sudo systemctl enable --now backend-api     # Auto-start enable + immediately start
sudo systemctl status backend-api
\`\`\``,
      tags: 'systemd-unit, service-file, spring-boot, production',
      difficulty: 'HARD',
    },
    {
      question: 'Centralized Logging me journalctl kaise use karte hain? Live logs, error filtering aur disk cleanup kaise karein?',
      answer: `Systemd sabhi services ka STDOUT/STDERR binary format me **\`journald\`** me store karta hai, jise \`journalctl\` se query karte hain:

\`\`\`bash
# 1. Live Stream Logs (Like tail -f):
sudo journalctl -u backend-api.service -f

# 2. Last 100 lines / Without paging:
sudo journalctl -u backend-api.service -n 100 --no-pager

# 3. Time-based Filtering:
sudo journalctl -u backend-api.service --since "1 hour ago"
sudo journalctl -u backend-api.service --since "2026-12-01 02:00:00" --until "03:00:00"

# 4. Sirf Error & Critical logs filter karna (-p = priority):
sudo journalctl -u backend-api.service -p err

# 5. Kernel / Boot crashes check karna:
sudo journalctl -k -b -1    # Previous boot ke kernel logs!

# 6. Journal logs ki disk space check & clean karna:
journalctl --disk-usage
sudo journalctl --vacuum-time=7d   # 7 din se purane logs delete
\`\`\``,
      tags: 'journalctl, logging, systemd, debugging',
      difficulty: 'MEDIUM',
    },
  ],
}
