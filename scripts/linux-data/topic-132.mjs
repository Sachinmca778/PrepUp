export const topic132 = {
  meta: {
    name: '132. Linux: Docker Internals, Mounting & Disaster Recovery',
    description: 'Docker under the hood (Namespaces & Cgroups), Environment variables & $PATH, Persistent EBS mounting (/etc/fstab & UUID), Hardening checklist aur Top Production Disaster Recovery scenarios.',
    color: 'indigo',
    icon: 'layers',
    order: 132,
    category: 'DevOps & Cloud',
  },
  questions: [
    {
      question: 'Docker under the hood kaise kaam karta hai? Linux Namespaces aur Control Groups (cgroups) ka exact role kya hai?',
      answer: `Docker koi virtual machine nahi hai — **Docker just ek isolated Linux process hai** jo host machine ka **same Linux Kernel** share karti hai!

\`\`\`
+-----------------------------------------------------------+
|                   Docker Engine / Containerd              |
+-----------------------------------------------------------+
| Container 1 (Spring App)        | Container 2 (Postgres)  |
| - Own isolated PID 1            | - Own isolated PID 1    |
| - Own isolated IP 172.17.0.2    | - Own isolated IP .3    |
| - Limited to 1GB RAM            | - Limited to 2GB RAM    |
+---------------------------------+-------------------------+
|                  HOST LINUX KERNEL                        |
|   ┌─────────────────────────────────────────────────┐     |
|   │ Namespaces (Isolation) + Cgroups (Resource Limit)│    |
|   └─────────────────────────────────────────────────┘     |
+-----------------------------------------------------------+
\`\`\`

### 1. Linux Namespaces (What a Container Can SEE 👁️):
- **PID:** Container ke andar aapki Java app **PID 1** dikhti hai, host par uska alag PID hota hai.
- **NET:** Har container ko alag virtual network card (\`eth0\`), IP aur ports milte hain.
- **MNT:** Container ko sirf apna isolated root filesystem dikhta hai.
- **IPC / UTS / USER:** Shared memory, Hostname aur UID mapping isolate karte hain.

### 2. Linux Cgroups — Control Groups (What a Container Can USE 🛑):
Ensure karte hain ki koi single container poore host ki RAM/CPU kha kar baaki apps ko crash na kar de (\`docker run --memory="1g" --cpus="1.5"\` kernel ke \`/sys/fs/cgroup/\` me limits set karta hai).`,
      tags: 'docker-internals, namespaces, cgroups, containers',
      difficulty: 'HARD',
    },
    {
      question: 'Environment Variables (~/.bashrc vs ~/.bash_profile vs /etc/environment) aur $PATH kaise kaam karte hain?',
      answer: `- **Local Shell Variable:** \`PORT=8080\` — sirf current shell me rehta hai, child process/script ko pass nahi hota.
- **Environment Variable:** \`export PORT=8080\` — current shell aur usse spawn hone wale sabhi child processes/scripts me pass hota hai.

### Configuration Files Scope:
- **\`~/.bashrc\`:** Interactive non-login shells ke liye (user aliases, personal \`$PATH\`).
- **\`~/.bash_profile\` / \`~/.profile\`:** SSH login ke waqt ek baar load hota hai.
- **\`/etc/environment\`:** System-wide static variables (sabhi users aur services ke liye).

### \`$PATH\` Variable:
Colon (\`:\`) separated directories jahan Linux executables dhundhta hai jab aap \`java\` ya \`git\` type karte hain:
\`export PATH=\$PATH:/opt/jdk-21/bin\``,
      tags: 'environment-variables, path, bashrc, export',
      difficulty: 'EASY',
    },
    {
      question: 'Cloud (AWS EBS) par naya 100GB Disk Volume format, mount aur /etc/fstab ke through reboot-persistent kaise banayein?',
      answer: `\`\`\`bash
# 1. Sabhi block devices aur partitions list karein:
lsblk                       # /dev/sdb (New 100G unformatted disk)

# 2. Filesystem format karein (ext4 ya XFS):
sudo mkfs.ext4 /dev/sdb

# 3. Mount point banakar mount karein:
sudo mkdir -p /data
sudo mount /dev/sdb /data
df -h /data
\`\`\`

### 🚨 Reboot-Persistent Banana (\`/etc/fstab\`):
Agar sirf \`mount\` kiya toh server reboot par mount gayab ho jayega! Permanent mount ke liye disk ka **UUID** use karte hain (kyunki \`/dev/sdb\` reboot par \`/dev/sdc\` ban sakta hai):
\`\`\`bash
sudo blkid /dev/sdb         # UUID="4bf7a8e2-9b21-4f11-9230-abcd"

# /etc/fstab me entry add karein:
UUID=4bf7a8e2-9b21-4f11-9230-abcd  /data  ext4  defaults  0  2

# Safe Dry-Run Verification (Reboot karne se pehle MUST RUN!):
sudo mount -a
\`\`\``,
      tags: 'lsblk, mkfs, mount, fstab, uuid, cloud-disk',
      difficulty: 'HARD',
    },
    {
      question: 'Production Linux Server Hardening Checklist me kaunse 7 mandatory security controls aate hain?',
      answer: `Naye cloud server ko production-ready banane ka security baseline:

1. **Disable Root SSH:** \`PermitRootLogin no\` in \`/etc/ssh/sshd_config\`.
2. **Disable Password SSH:** Sirf **Ed25519 SSH Keys** allow karein (\`PasswordAuthentication no\`).
3. **Firewall (UFW):** \`default deny incoming\`, sirf required ports (22, 80, 443) allow karein.
4. **Brute-Force Protection (Fail2ban):** \`sudo apt install fail2ban\` — 5 failed SSH login attempts par attacker IP auto-ban ho jata hai!
5. **Auto Security Patches:** \`unattended-upgrades\` active rakhein.
6. **Non-Root Service Users:** Har app ke liye dedicated non-root user (\`appuser\`).
7. **Regular Port Audits:** Periodic \`sudo ss -tulnp\` check.`,
      tags: 'server-hardening, fail2ban, ssh-security, production',
      difficulty: 'MEDIUM',
    },
    {
      question: 'DISASTER SCENARIO 1: Disk 100% Full alert aaya, aapne 10GB ki log file rm kar di, par df -h abhi bhi 100% full dikha raha hai! Kyun aur kaise fix karein?',
      answer: `### Cause:
Kisi running process (e.g. Spring Boot Java ya Nginx) ke paas abhi bhi us deleted log file ka **Open File Descriptor (FD)** pakda hua hai! Linux me jab tak open file descriptor close nahi hota, filesystem disk data blocks ko free nahi karta!

### Detect & Fix:
\`\`\`bash
# 1. Deleted files jo abhi bhi processes ne hold kar rakhi hain dhundhein:
sudo lsof +L1 | grep deleted
# Output: java  2490  appuser  4w  REG  252,1  10737418240  /var/log/app.log (deleted)

# 2. Culprit process (PID 2490) ko gracefully restart ya reload karein:
sudo systemctl restart backend-api
# Jaise hi FD close hoga, 10GB disk space instantly reclaim ho jayegi!
\`\`\`
*(Pro Tip: Aage se running log file delete karne ke bajaye truncate karein: \`truncate -s 0 /var/log/app.log\`.)*`,
      tags: 'disaster-recovery, lsof-deleted, disk-full, file-descriptor',
      difficulty: 'HARD',
    },
    {
      question: 'DISASTER SCENARIO 2: Java app log me "Too many open files" error aa raha hai! Root cause aur permanent fix kya hai?',
      answer: `### Cause:
Linux me **har network socket connection, DB connection aur open file ek File Descriptor (FD)** consume karti hai. Default OS limit aksar sirf \`1024\` hoti hai! High-traffic microservice me 1,024 connections cross hote hi \`java.io.IOException: Too many open files\` crash aa jata hai.

### Fix:
1. Current limit check karein: \`ulimit -n\`.
2. \`/etc/security/limits.conf\` me OS limits badhayein:
   \`\`\`text
   *    soft    nofile    65535
   *    hard    nofile    65535
   \`\`\`
3. Agar app systemd se chalti hai, toh unit file me explicitly add karein:
   \`\`\`ini
   LimitNOFILE=65535
   \`\`\``,
      tags: 'disaster-recovery, too-many-open-files, ulimit, limits-conf',
      difficulty: 'HARD',
    },
    {
      question: 'DISASTER SCENARIO 3: Docker container se Host DB connect karna, SSH timeout vs Ping, aur Zero-Downtime Nginx reload kaise karte hain?',
      answer: `### 1. Docker Container se Host Machine DB Connect Karna:
Container ke andar \`localhost\` container ke khud ke isolated network namespace ko point karta hai, host ko nahi!
- **Fix:** Linux par Docker bridge gateway IP **\`172.17.0.1\`** use karein ya container run karte waqt \`--add-host=host.docker.internal:host-gateway\` pass karein.

### 2. Server Ping ho raha hai par SSH Timeout de raha hai:
- Ping **ICMP** protocol par chalta hai, jabki SSH **TCP Port 22** par.
- **Triage:** \`nc -zv <ip> 22\` se check karein port open hai ya UFW/AWS Security Group ne block kiya hai. Cloud web console se \`systemctl status sshd\` verify karein.

### 3. Zero-Downtime Nginx Config Reload:
\`\`\`bash
sudo nginx -t                  # Pehle syntax validate karein!
sudo systemctl reload nginx    # Restart nahi, RELOAD!
\`\`\`
Reload se master process purane worker processes ko active client requests finish karne deti hai aur naye workers nayi config ke sath spawn karti hai (**0% dropped connections**).`,
      tags: 'disaster-recovery, docker-networking, zero-downtime, ssh-debug',
      difficulty: 'MEDIUM',
    },
  ],
}
