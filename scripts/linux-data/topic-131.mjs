export const topic131 = {
  meta: {
    name: '131. Linux: Bash Scripting, Cron & Production Automation',
    description: 'Shebang, Variables, source vs ./script.sh, Command Substitution $(), Exit Codes $?, Bash Strict Mode (set -euo pipefail), Arguments/Conditionals, Crontab 5-star syntax, 3 Cron Gotchas aur Real Production Scripts.',
    color: 'emerald',
    icon: 'file',
    order: 131,
    category: 'DevOps & Cloud',
  },
  questions: [
    {
      question: 'Bash Script me Shebang (#!/bin/bash), Variables, source vs ./script.sh aur Command Substitution $() kaise kaam karte hain?',
      answer: `### 1. Shebang (\`#!/bin/bash\`):
Script ki pehli line jo kernel ke \`execve()\` system call ko batati hai ki is file ko run karne ke liye \`/bin/bash\` interpreter use karein.

### 2. Variables Rule:
Equal sign \`=\` ke dono taraf **KABHI space mat lagayein!**
\`\`\`bash
APP_NAME="PaymentService"    # ✅ Correct
# APP_NAME = "Payment"       # ❌ Syntax Error!
echo "Starting \${APP_NAME}"
\`\`\`

### 3. Command Substitution \`$(...)\`:
Command ka output variable me capture karne ke liye:
\`\`\`bash
CURRENT_DATE=$(date +"%Y-%m-%d_%H-%M-%S")
TOTAL_RAM=$(free -m | awk '/Mem:/ {print $2}')
\`\`\`

### 4. \`source script.sh\` vs \`./script.sh\` (Interview Question!):
- **\`./script.sh\`:** Ek **naya child subshell** spawn karta hai. Script ke variables/exports script khatam hote hi destroy ho jaate hain.
- **\`source script.sh\`** (ya \`. script.sh\`): **Current shell** me execute hota hai — saare variables aur \`export\` current terminal session me apply hote hain!`,
      tags: 'bash-scripting, shebang, source-vs-exec, variables',
      difficulty: 'EASY',
    },
    {
      question: 'Exit Status Codes ($?) kya hain aur Bash Strict Mode (set -euo pipefail) production disaster ko kaise rokta hai?',
      answer: `Har Linux command complete hone par ek **Exit Code** return karti hai:
- \`0\` = **Success**
- \`1 - 255\` = **Error / Failure**
- \`\\$?\` variable previous command ka exit code store karta hai.

### 🚨 The Silent Failure Disaster in Default Bash:
Default Bash me agar beech me \`cd /opt/build-folder\` fail ho jaye, toh script rukti nahi hai — woh next line \`rm -rf *\` current directory par chala degi aur sab delete ho jayega!

### 🌟 Solution: Bash Strict Mode (Har script ke top par lagayein!)
\`\`\`bash
#!/bin/bash
set -euo pipefail
\`\`\`
- **\`-e\` (Exit on error):** Kisi bhi command ka exit code non-zero aate hi script wahi abort ho jayegi!
- **\`-u\` (Unset variable check):** Undefined variable (e.g. typo \`\\$BAK_DIR\`) use karne par error throw karke exit kar degi!
- **\`-o pipefail\`:** Pipeline \`cmd1 | cmd2\` me agar \`cmd1\` fail hua, toh poora pipe fail maana jayega (default bash me sirf last command ka exit code dekha jata hai)!`,
      tags: 'bash-strict-mode, pipefail, exit-codes, devops',
      difficulty: 'HARD',
    },
    {
      question: 'Bash Arguments ($0, $1, $#, $@), Conditionals [[ ... ]] aur File/Directory Tests kaise likhte hain?',
      answer: `Jab script execute hoti hai: \`./deploy.sh api v2.1 prod\`
- \`\\$0\` = \`./deploy.sh\` (Script name)
- \`\\$1\`, \`\\$2\`, \`\\$3\` = \`api\`, \`v2.1\`, \`prod\`
- \`\\$#\` = \`3\` (Total arguments count)
- \`\\$@\` = Saare arguments ki list
- \`\\$\\$\` = Current script ka PID

### Modern Conditionals \`[[ ... ]]\` & Tests:
\`\`\`bash
# 1. Arguments count check:
if [[ "$#" -lt 2 ]]; then
    echo "Usage: $0 <app_name> <env>"
    exit 1
fi

# 2. String & Numeric checks (-eq, -ne, -lt, -gt, -ge):
if [[ "$ENV" == "prod" && "$HTTP_CODE" -ge 500 ]]; then
    echo "Prod 5xx Alert!"
fi

# 3. File & Directory Tests:
# -f (File exists), -d (Directory exists), -x (Executable), -z (Empty string)
if [[ ! -d "/var/log/myapp" ]]; then
    mkdir -p "/var/log/myapp"
fi
\`\`\``,
      tags: 'bash-conditionals, arguments, file-tests',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Cron Jobs & 5-Star Crontab Syntax kaise kaam karta hai aur 3 Deadly Cron Gotchas kaunse hain?',
      answer: `Cron Linux ka background scheduler hai (\`crontab -e\` edit, \`crontab -l\` list, \`crontab -r\` delete all).

\`\`\`text
┌───────────── Minute (0 - 59)
│ ┌─────────── Hour (0 - 23)
│ │ ┌───────── Day of Month (1 - 31)
│ │ │ ┌─────── Month (1 - 12)
│ │ │ │ ┌───── Day of Week (0 - 6, 0 = Sunday)
│ │ │ │ │
* * * * *  /path/to/script.sh
\`\`\`

- \`*/5 * * * *\`: Har 5 minute me (Health check)
- \`0 2 * * *\`: Roz raat 2:00 AM (Daily DB Backup)
- \`0 3 * * 0\`: Har Sunday 3:00 AM (Weekly cleanup)

### 🚨 3 Deadly Cron Gotchas (Terminal me chalta hai, Cron me FAIL kyun hota hai?):
1. **Minimal \`$PATH\` Issue:** Cron aapka \`.bashrc\` load nahi karta! Iske paas sirf \`/usr/bin:/bin\` hota hai. Script me commands ke **full absolute paths** dein (\`/usr/bin/curl\`, \`/usr/bin/pg_dump\`).
2. **Unhandled Output / Silent Failure:** Output redirect nahi karne par OS local mail (\`/var/mail/user\`) me bhejta hai. Hamesha log redirect karein: \`>> /var/log/cron.log 2>&1\`.
3. **Missing Execute Permission:** Ensure \`chmod +x /opt/scripts/backup.sh\`.`,
      tags: 'cron, crontab, scheduling, troubleshooting',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Real Production Automation Script 1: Automated PostgreSQL Backup, Gzip Compress, S3 Upload aur 7-Day Retention Cleanup kaise likhein?',
      answer: `File: \`/opt/scripts/db_backup.sh\`

\`\`\`bash
#!/bin/bash
set -euo pipefail

BACKUP_DIR="/var/backups/postgres"
DATE=$(date +"%Y-%m-%d_%H-%M-%S")
DB_NAME="production_db"
BACKUP_FILE="\${BACKUP_DIR}/\${DB_NAME}_\${DATE}.sql.gz"
S3_BUCKET="s3://mycompany-db-backups"
RETENTION_DAYS=7

mkdir -p "\${BACKUP_DIR}"
echo "[\$(date)] Starting backup for \${DB_NAME}..."

# 1. Stream pg_dump directly through gzip compression:
pg_dump -U postgres "\${DB_NAME}" | gzip > "\${BACKUP_FILE}"

# 2. Upload to AWS S3 if CLI available:
if command -v aws &> /dev/null; then
    aws s3 cp "\${BACKUP_FILE}" "\${S3_BUCKET}/" --quiet
fi

# 3. Auto-cleanup local backups older than 7 days:
find "\${BACKUP_DIR}" -type f -name "\${DB_NAME}_*.sql.gz" -mtime +"\${RETENTION_DAYS}" -delete
echo "[\$(date)] Backup & retention cleanup completed!"
\`\`\`

**Crontab Entry (2:00 AM Daily):**
\`0 2 * * * /opt/scripts/db_backup.sh >> /var/log/db_backup.log 2>&1\``,
      tags: 'bash-automation, db-backup, s3, production-script',
      difficulty: 'HARD',
    },
    {
      question: 'Real Production Automation Script 2: Disk Space Watchdog (>85% Alert) aur API Health Check Auto-Restart Watchdog kaise likhein?',
      answer: `### 1. Disk Space Watchdog (\`/opt/scripts/disk_cleanup.sh\`):
\`\`\`bash
#!/bin/bash
set -euo pipefail

THRESHOLD=85
USAGE=$(df / | awk 'NR==2 {print $5}' | tr -d '%')

if [[ "\${USAGE}" -gt "\${THRESHOLD}" ]]; then
    echo "⚠️ Disk at \${USAGE}%! Cleaning logs older than 14 days..."
    find /var/log/spring-boot -type f -name "*.log.gz" -mtime +14 -delete
    apt-get clean
fi
\`\`\`

---

### 2. API Health Check & Auto-Restart Watchdog:
\`\`\`bash
#!/bin/bash
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "http://127.0.0.1:8080/actuator/health")

if [[ "\${HTTP_CODE}" -ne 200 ]]; then
    echo "[\$(date)] API unhealthy (HTTP \${HTTP_CODE})! Restarting service..."
    sudo systemctl restart backend-api.service
fi
\`\`\``,
      tags: 'watchdog, health-check, disk-cleanup, automation',
      difficulty: 'MEDIUM',
    },
  ],
}
