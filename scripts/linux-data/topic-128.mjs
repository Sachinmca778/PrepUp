export const topic128 = {
  meta: {
    name: '128. Linux: Process Management, Signals & Performance Tuning',
    description: 'Program vs Process, PID 1 systemd tree, Zombie vs Orphan process, ps aux vs ps -ef, nohup, SIGTERM vs SIGKILL, Load Average math, top (%wa/%st), free -h buff/cache, OOM Killer aur Disk I/O triage.',
    color: 'rose',
    icon: 'cpu',
    order: 128,
    category: 'DevOps & Cloud',
  },
  questions: [
    {
      question: 'Program vs Process me kya difference hai aur Linux me PID 1 (systemd) Process Tree kaise kaam karta hai?',
      answer: `- **Program:** Hard disk / SSD par rakha passive executable binary ya code (\`/usr/bin/java\`, \`app.jar\`).
- **Process:** Jab woh program RAM me load hokar CPU par actively execute hota hai, use **Process** kehte hain.

Har process ko kernel do IDs deta hai: **PID** (unique Process ID) aur **PPID** (Parent Process ID jisne use \`fork()\` kiya).

\`\`\`
                         [ Linux Kernel ]
                                │
                                ▼
                         [ systemd (PID 1) ]
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
    sshd (PID 540)        nginx (PID 820)       systemd-journald (PID 400)
        │                       │
        ▼                       ▼
  bash (PID 1205)         worker (PID 821)
        │
        ▼
java -jar app.jar (PID 2490)
\`\`\`
\`systemd\` (PID 1) system ka root ancestor hai — saari system services isi ke child processes hoti hain!`,
      tags: 'process, pid, systemd, process-tree',
      difficulty: 'EASY',
    },
    {
      question: 'Linux Process States (R, S, D, T, Z) kya hain aur Zombie vs Orphan Process me kya antar hai?',
      answer: `Process lifecycle ke 5 primary state codes:

| Code | State | Meaning |
|---|---|---|
| **\`R\`** | Running / Runnable | CPU par chal rahi hai ya run queue me wait kar rahi hai |
| **\`S\`** | Interruptible Sleep | Normal sleep (network socket ya user input ka wait) |
| **\`D\`** | Uninterruptible Sleep | Hardware/Disk I/O me phansi hai. **\`kill -9\` se bhi kill nahi hoti jab tak I/O finish na ho!** |
| **\`T\`** | Stopped | \`Ctrl+Z\` se suspended |
| **\`Z\`** | **Zombie (Defunct)** | Mar chuki process jiska exit code parent ne abhi read nahi kiya |

### Zombie vs Orphan Process (Interview Favorite!):
- **Zombie Process (\`Z\`):** Child process apna kaam khatam karke exit ho gayi, lekin uske Parent ne abhi tak \`wait()\` syscall karke exit status collect nahi kiya. **RAM nahi khati, sirf PID slot occupy karti hai.** *Fix:* Parent process ko restart/kill karein.
- **Orphan Process:** Parent process crash/kill ho gayi jabki Child abhi bhi chal rahi hai! Linux immediately us child ko **PID 1 (\`systemd\`)** se adopt karwa deta hai taaki clean execution chalti rahe.`,
      tags: 'process-states, zombie-process, orphan-process',
      difficulty: 'MEDIUM',
    },
    {
      question: 'ps aux vs ps -ef me kya difference hai aur pstree, pgrep, nice/renice kaise use hote hain?',
      answer: `\`\`\`bash
# 1. ps aux (BSD style): User, CPU%, Memory%, VSZ, RSS, State dikhata hai
ps aux | grep java

# 2. ps -ef (POSIX style): PPID (Parent PID) column dekhne ke liye best!
ps -ef | grep nginx

# 3. Process hierarchy tree dekhna:
pstree -p

# 4. Direct PID search (Bina grep ke duplicate line aaye!):
pgrep -l nginx
pgrep -f "spring-boot"
\`\`\`

### Process Priority (\`nice\` & \`renice\`):
Linux process scheduling priority **\`-20\` (Highest priority)** se **\`+19\` (Lowest priority)** tak hoti hai (Default: \`0\`):
\`\`\`bash
nice -n 10 ./heavy-backup.sh     # Backup script ko low priority par chalao
sudo renice -n -5 -p 2490        # Running critical app (PID 2490) ki priority badhao
\`\`\``,
      tags: 'ps-aux, ps-ef, pgrep, nice, renice',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Background Jobs (&, bg, fg, jobs) aur nohup kaise kaam karte hain? SSH band karne par app kyun band ho jati hai?',
      answer: `Jab aap SSH terminal me \`java -jar app.jar\` chalate hain aur SSH window close kar dete hain, toh OS terminal session ke sabhi child processes ko **\`SIGHUP\` (Hangup Signal)** bhej kar terminate kar deta hai!

### Solution 1: \`nohup\` (No Hang Up):
\`nohup\` \`SIGHUP\` signal ko block/ignore kar deta hai taaki SSH disconnect hone par bhi app background me chalti rahe:
\`\`\`bash
nohup java -jar backend.jar > app.log 2>&1 &
\`\`\`

### Solution 2: Interactive Job Control:
\`\`\`bash
java -jar app.jar &     # Direct background me start ([1] 3421)
# Agar foreground me chal rahi hai: Press Ctrl+Z (Pause/Stop)
bg %1                   # Paused job ko background me resume karo
jobs -l                 # Active jobs list karo
fg %1                   # Job ko wapas foreground me lao
\`\`\`
*(Production best practice: Long-running services ke liye hamesha **\`systemd\`** ya **Docker** use karein instead of \`nohup\`.)*`,
      tags: 'nohup, sighup, background-jobs, fg-bg',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Linux Signals: SIGTERM (15) vs SIGKILL (9) vs SIGHUP (1) me kya difference hai aur kill -9 kab danger hai?',
      answer: `| Signal | Name | Meaning | App Cleanup Possible? |
|---|---|---|---|
| **\`15\`** | **\`SIGTERM\`** | **Graceful Shutdown (Default \`kill <PID>\`).** App ko open DB connections close karne, active HTTP requests complete karne aur buffers flush karne ka mauka milta hai. | ✅ Yes |
| **\`9\`** | **\`SIGKILL\`** | **Force Kill (Kernel Death Sentence).** Kernel immediately RAM se process kick kar deta hai. | ❌ No (Data corruption & partial DB writes risk!) |
| **\`1\`** | **\`SIGHUP\`** | **Hangup / Config Reload.** Zero-downtime config reload (Nginx). | ✅ Yes |
| **\`2\`** | **\`SIGINT\`** | **Interrupt (\`Ctrl + C\`).** | ✅ Yes |

\`\`\`bash
kill 2490             # Sends SIGTERM (15) — Hamesha pehle yahi try karein!
kill -9 2490          # Last resort jab process hang ho aur 15 se na mare
pkill -f "spring-app" # Name pattern se kill
\`\`\``,
      tags: 'signals, sigterm, sigkill, sighup, kill',
      difficulty: 'EASY',
    },
    {
      question: 'uptime me Load Average (1, 5, 15 min) ke numbers ko CPU Cores (nproc) ke hisaab se kaise interpret karte hain?',
      answer: `\`\`\`bash
uptime
# 16:30:15 up 45 days, 2:14, 3 users, load average: 1.25, 2.80, 4.10
\`\`\`

**Common Misconception:** Load average sirf CPU % nahi hai!
**Truth:** Load Average = **Running processes + CPU queue me waiting processes + Disk I/O wait me phanse processes.**

### How to Read It (Rule of Thumb):
Pehle CPU cores check karein: \`nproc\` (e.g. **4 Cores**).
- **Load = \`4.00\` (on 4-core CPU):** CPU 100% full capacity par smoothly utilized hai (0 queue waiting).
- **Load < \`4.00\` (e.g. \`1.25\`):** Server chill kar raha hai, plenty capacity free hai.
- **Load > \`4.00\` (e.g. \`12.00\`):** 4 processes run ho rahe hain aur **8 processes queue me wait kar rahe hain** $\\to$ **Severe Overload!**
- **Trend Analysis:** \`1.25, 2.80, 4.10\` (1m < 5m < 15m) = Load kam ho raha hai (Recovery). Agar \`8.50, 3.20, 1.10\` = Sudden traffic spike!`,
      tags: 'load-average, uptime, nproc, cpu-monitoring',
      difficulty: 'MEDIUM',
    },
    {
      question: 'top aur htop dashboard me %us, %sy, %wa (I/O Wait) aur %st (Steal Time) ka kya matlab hota hai?',
      answer: `\`\`\`text
%Cpu(s): 12.5 us,  3.2 sy,  0.0 ni, 82.1 id,  1.8 wa,  0.0 hi,  0.4 si,  0.0 st
\`\`\`

- **\`%us\` (User Space):** Aapka application code (Java, Python, Nginx) kitna CPU use kar raha hai.
- **\`%sy\` (System / Kernel):** Linux kernel system calls aur context switching me kitna busy hai.
- **\`%id\` (Idle):** CPU kitna free baitha hai.
- **\`%wa\` (I/O Wait) 🚨 CRITICAL:** CPU idle baith kar **Hard Disk / Storage** se read/write complete hone ka wait kar raha hai! High \`%wa\` ($>20\\%$) ka matlab CPU slow nahi hai, **Disk I/O bottleneck** hai (slow DB queries, heavy logging).
- **\`%st\` (Steal Time) ☁️ CLOUD:** AWS/GCP VMs me dikhta hai. High \`%st\` ka matlab cloud provider ke hypervisor ne aapke physical CPU cycles kisi doosre "noisy neighbor" VM ko de diye hain!

**\`top\` Interactive Shortcuts:** \`P\` (Sort by CPU), \`M\` (Sort by Memory), \`k\` (Kill PID), \`q\` (Quit). \`htop\` modern colorful alternative hai with mouse & per-core meters.`,
      tags: 'top, htop, io-wait, steal-time, cpu-metrics',
      difficulty: 'HARD',
    },
    {
      question: 'free -h me "Free" aur "Available" memory me kya farak hai? Linux OOM Killer kab trigger hota hai?',
      answer: `\`\`\`bash
free -h
#               total        used        free      shared  buff/cache   available
# Mem:          7.8Gi       3.2Gi       1.1Gi       250Mi       3.5Gi       4.3Gi
# Swap:         2.0Gi       200Mi       1.8Gi
\`\`\`

### ⚠️ Myth: "Free RAM sirf 1.1Gi hai, kya server crash hone wala hai?"
**NAHI!** Linux philosophy hai: *"Unused RAM is wasted RAM."* Linux unused RAM ko automatically disk read caching (**\`buff/cache\`**) me lagata hai taaki apps fast chalein.
- **Golden Metric:** Hamesha **\`available\`** column dekhein (\`4.3Gi\`)! Jab kisi app ko RAM chahiye hoti hai, toh kernel turant \`buff/cache\` khali karke app ko de deta hai. Real memory crisis tab hoti hai jab \`available\` zero ke kareeb pahuche!

### Swap & OOM (Out-Of-Memory) Killer:
- **Swappiness:** \`/proc/sys/vm/swappiness\` (0–100). Production servers par \`10\` set karte hain taaki unnecessary slow disk swapping na ho.
- **OOM Killer:** Jab RAM aur Swap dono 100% full ho jayein, toh kernel system crash rokne ke liye sabse memory-heavy process (e.g. JVM/MySQL) ko \`SIGKILL\` kar deta hai.
- **Verify OOM Kill:** \`dmesg -T | grep -i oom\``,
      tags: 'free-h, buff-cache, available-ram, oom-killer, swap',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Disk Monitoring (df -h, du -sh, iostat) aur Production 100% CPU Emergency Runbook kya hota hai?',
      answer: `### Disk & I/O Commands:
- **\`df -h\`:** Sabhi mounted partitions ki total/used/available disk space dikhata hai.
- **\`du -sh /var/log/* | sort -rh | head -n 10\`:** Sabse bade folders find karne ke liye (Disk full alert me #1 tool!).
- **\`iostat -xz 1\`:** Real-time disk read/write latency aur \`%util\` check karne ke liye.

### 🚨 100% CPU Production Triage Runbook:
1. **Trend Check:** \`uptime\` + \`nproc\` se overload severity verify karein.
2. **Identify Culprit:** \`top\` run karke \`P\` dabayein $\\to$ Highest CPU process PID note karein. Check \`%us\` vs \`%wa\`.
3. **Thread Dump (If Java/Spring Boot):** Kill karne se pehle root cause capture karne ke liye thread dump lein:
   \`jstack <PID> > /tmp/threaddump.txt\`
4. **Live Logs:** \`tail -n 100 -f /var/log/app.log\` se infinite loop ya GC thrashing check karein.
5. **Recover:** \`sudo systemctl restart myapp\` (graceful restart) aur baad me thread dump analyze karein.`,
      tags: 'df-h, du-sh, iostat, cpu-runbook, troubleshooting',
      difficulty: 'HARD',
    },
  ],
}
