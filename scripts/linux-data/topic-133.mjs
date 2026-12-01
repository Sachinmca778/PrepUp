export const topic133 = {
  meta: {
    name: '133. Linux: Complete Commands Reference & Cheat Sheet',
    description: 'Linux ke sabhi essential commands ek hi jagah — Navigation, Files, Text Processing (grep/awk/sed), Users, Permissions, Processes, CPU/RAM/Disk, Networking/SSH, Packages, Systemd, Journalctl aur Cron/Bash.',
    color: 'cyan',
    icon: 'code',
    order: 133,
    category: 'DevOps & Cloud',
  },
  questions: [
    {
      question: 'Navigation, Directory & File Operations Commands Reference: pwd, cd, ls, mkdir, touch, cp, mv, rm, ln aur tree kaise use karein?',
      answer: `Daily filesystem navigation, creation, copying, linking aur deletion ke sabhi commands:

\`\`\`bash
# 1. Navigation
pwd                                # Current working directory print karta hai
cd /var/log                        # Absolute path par jana
cd ..                              # Ek level parent directory me jana
cd ~                               # Home directory (/home/username) me jana
cd -                               # Last visited directory me wapas switch (Alt+Tab!)

# 2. Directory Listing
ls -l                              # Long listing (Permissions, Owner, Size, Time)
ls -la                             # Hidden files (.env, .bashrc) bhi dikhao
ls -lh                             # Human-readable file sizes (KB, MB, GB)
ls -lS                             # Largest file sabse upar
ls -ltr                            # Latest modified file sabse NEECHE (DevOps favorite!)
ls -i file.txt                     # File ka Inode number check karna
tree -L 2                          # 2 levels tak folder hierarchy tree view

# 3. Create, Copy, Move & Delete
mkdir -p a/b/c                     # Nested parent directories ek sath banana
touch app.log                      # Empty file banana ya timestamp update karna
cp file1.txt file2.txt             # File copy
cp -r src/ backup/                 # Directory recursively copy karna
cp -rp /etc/nginx.conf /etc/bak    # Permissions aur timestamps preserve karke copy
mv old.txt new.txt                 # Rename ya move karna
rm -f temp.log                     # Force delete without confirmation
rm -rf build/                      # Directory recursively force delete (Danger!)

# 4. Links & Metadata
ln -s /var/log/app.log app.link    # Soft (Symbolic) link banana
ln original.txt hardlink.txt       # Hard link (Same Inode share karta hai)
stat app.log                       # Detailed inode, atime, mtime, ctime metadata
basename /opt/app/run.sh           # Output: run.sh
dirname /opt/app/run.sh            # Output: /opt/app
\`\`\``,
      tags: 'linux-commands, navigation, file-operations, cheat-sheet',
      difficulty: 'EASY',
    },
    {
      question: 'File Viewing & Searching Commands Reference: cat, less, head, tail, find, which, whereis aur truncate kaise chalate hain?',
      answer: `Logs inspect karne aur pure filesystem me files/binaries search karne ke sabhi commands:

\`\`\`bash
# 1. Viewing Files & Live Logs
cat config.yml                     # Chhoti file terminal par print karna
cat -n config.yml                  # Line numbers ke sath print
less /var/log/huge.log             # Large GB files page-by-page open karna (RAM safe!)
                                   # Shortcuts: /search, n (next), G (end), g (top), q (quit)
head -n 20 app.log                 # Top 20 lines
tail -n 50 app.log                 # Last 50 lines
tail -f /var/log/nginx/access.log  # Live stream updates
tail -F /var/log/app.log           # Follow across logrotate (file recreate hone par bhi)

# 2. Powerful File Search (find)
find /var/log -name "*.log"        # Exact name match (-iname for case-insensitive)
find /etc -type d -name "*nginx*"  # Sirf directories (-type f for files)
find / -type f -size +1G           # 1GB se badi files dhundhna (Disk Full debug)
find /var/log -mtime +30           # 30 din se purani modified files
find . -type f -mmin -10           # Pichhle 10 min me modified files
find /tmp -name "*.tmp" -mtime +7 -delete     # Direct delete
find /logs -name "*.log" -exec gzip {} \\;    # Match par command execute

# 3. Binary & Utility Locators
which java                         # $PATH me executable path (/usr/bin/java)
whereis nginx                      # Binary, source aur manual locations
file mystery.bin                   # Actual file type detect (ELF, ASCII, gzip)
diff -u old.conf new.conf          # Do files ka line-by-line difference
truncate -s 0 /var/log/app.log     # Running log file ko safely 0 bytes karna (bina delete kiye!)
\`\`\``,
      tags: 'linux-commands, find, less, tail, log-viewing',
      difficulty: 'EASY',
    },
    {
      question: 'Text Processing, Pipes & Redirection Commands Reference: grep, awk, sed, sort, uniq, wc, cut, tr, tee aur xargs kya hain?',
      answer: `Logs aur text data parse karne wale sabhi DevOps power commands:

\`\`\`bash
# 1. Stream Redirection & Pipes
cmd > out.txt                      # Overwrite STDOUT to file
cmd >> out.txt                     # Append STDOUT to file
cmd 2> err.txt                     # Redirect STDERR only
cmd 2> /dev/null                   # Discard errors
cmd > all.log 2>&1                 # STDOUT + STDERR same file (ya modern: cmd &> all.log)
cmd1 | cmd2                        # Pipe: cmd1 ka STDOUT -> cmd2 ka STDIN

# 2. grep (Pattern Search)
grep -i "error" app.log            # Case-insensitive
grep -v "DEBUG" app.log            # Exclude DEBUG lines
grep -c "Timeout" app.log          # Match count
grep -rn "TODO" ./src/             # Recursive search with line numbers
grep -E "(500|502|504)" access.log # Extended regex OR
grep -B 3 -A 10 "Exception" app.log # 3 lines Before + 10 lines After (Stack trace!)

# 3. awk (Columns & Math)
awk '{print $1, $7, $9}' access.log          # Print columns 1, 7, 9
awk -F':' '{print $1, $6}' /etc/passwd       # Custom delimiter ':'
awk '$9 >= 500 {print $0}' access.log        # Conditional filter
awk '{sum += $10} END {print sum}' access.log # Column sum

# 4. sed (Stream Search & Replace)
sed 's/old/new/g' file.txt                   # Print replaced output
sed -i 's/DEBUG/INFO/g' application.yml      # In-place file update
sed -i '/^#/d' config.conf                   # Delete comment lines
sed -i '/^$/d' config.conf                   # Delete blank lines

# 5. Data Wrangling & One-Liners
sort -nr numbers.txt               # Numeric reverse descending sort
sort ips.txt | uniq -c             # Unique count (sort pehle zaroori!)
wc -l app.log                      # Total line count
cut -d',' -f1,3 data.csv           # CSV columns 1 & 3 extract
tr -d '%'                          # Remove '%' character
./deploy.sh | tee -a deploy.log    # Terminal print + file save ek sath
find . -name "*.tmp" | xargs rm -f # Output ko arguments bana kar pass karna
\`\`\``,
      tags: 'linux-commands, grep, awk, sed, redirection, text-processing',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Users, Groups & Sudo Commands Reference: id, useradd, usermod -aG, userdel, passwd, su, sudo aur visudo kaise use karein?',
      answer: `Linux multi-user administration aur privilege management ke sabhi commands:

\`\`\`bash
# 1. Identity & Session Inspection
whoami                             # Current username
id                                 # UID, GID aur sabhi groups
id sachin                          # Specific user ka UID/GID
groups sachin                      # User ke groups
who                                # Currently logged-in users
w                                  # Logged-in users + unke running tasks
last -n 10                         # Recent SSH logins history

# 2. User Lifecycle Management
sudo useradd -m -s /bin/bash appuser   # Create user with home dir & shell
sudo useradd -r -s /sbin/nologin svc   # System/service user without login shell
sudo passwd appuser                    # Set/change password
sudo usermod -aG docker sachin         # Append (-a) user to secondary group (-G)
sudo usermod -L baduser                # Lock user account
sudo usermod -U baduser                # Unlock user account
sudo userdel -r appuser                # Delete user + home directory

# 3. Group Lifecycle
sudo groupadd devops
sudo groupdel devops

# 4. Privilege Switching & Sudo
sudo <command>                     # Single command run as root (Audited!)
su <user>                          # Switch user (purana environment rehta hai)
su - <user>                        # Switch user with full fresh login shell
sudo -i                            # Root interactive login shell
sudo visudo                        # Safe syntax-checked editing of /etc/sudoers
\`\`\``,
      tags: 'linux-commands, users, groups, sudo, visudo',
      difficulty: 'EASY',
    },
    {
      question: 'File Permissions, Ownership & Special Bits Commands Reference: chmod, chown, chgrp, umask, SUID, SGID, Sticky Bit aur chattr kya hain?',
      answer: `File security, permissions, ownership aur immutable protection commands:

\`\`\`bash
# 1. Permissions (chmod: 4=r, 2=w, 1=x)
chmod 755 deploy.sh                # rwxr-xr-x (Scripts / Directories)
chmod 644 application.yml          # rw-r--r-- (Config / Code files)
chmod 600 ~/.ssh/id_ed25519        # rw------- (Private keys / .env secrets)
chmod 400 aws-key.pem              # r-------- (Read-only key)
chmod -R 755 /var/www/html         # Recursive folder permissions

# Symbolic chmod
chmod +x script.sh                 # Add execute for all
chmod u+x,g-w,o=r file.txt         # Custom symbolic flags

# 2. Ownership (chown & chgrp)
sudo chown appuser app.jar         # Change owner user
sudo chown appuser:devops app.jar  # Change owner & group
sudo chown -R www-data:www-data /var/www/
sudo chgrp developers /opt/shared/ # Change only group

# 3. Special Permission Bits
chmod 4755 /usr/local/bin/tool     # SUID (4xxx): Runs with file owner's privilege
chmod 2775 /var/shared-project/    # SGID (2xxx): New files inherit parent dir group
chmod 1777 /shared-uploads/        # Sticky Bit (1xxx): Only file owner can delete (like /tmp)

# 4. Default Mask & Immutable Attributes
umask                              # Check default mask (usually 0022 -> files 644, dirs 755)
umask 077                          # Strict private default (new files 600)
sudo chattr +i /etc/resolv.conf    # Make file immutable (even root cannot delete/edit!)
lsattr /etc/resolv.conf            # Check special attributes
\`\`\``,
      tags: 'linux-commands, chmod, chown, umask, suid, sticky-bit',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Process Management & Signals Commands Reference: ps, pstree, pgrep, top, htop, nohup, nice, renice aur kill kaise chalate hain?',
      answer: `Running processes track, prioritize, background aur terminate karne ke sabhi commands:

\`\`\`bash
# 1. Process Inspection
ps aux                             # All processes (CPU%, RAM%, User, Command)
ps -ef                             # Full format with Parent PID (PPID)
ps aux --sort=-%mem | head -n 10   # Top 10 memory-eating processes
ps aux --sort=-%cpu | head -n 10   # Top 10 CPU-eating processes
pstree -p                          # Visual parent-child process hierarchy
pgrep -l nginx                     # Search PIDs by name
pgrep -f "spring-boot"             # Search PIDs by full command line
pidof java                         # Exact PID(s) of binary

# 2. Interactive Monitoring
top                                # Real-time CPU/RAM dashboard (P: CPU sort, M: Mem sort, k: kill)
htop                               # Modern interactive colorful monitor

# 3. Background & Job Control
java -jar app.jar &                # Start in background
jobs -l                            # List current shell jobs
bg %1                              # Resume paused (Ctrl+Z) job in background
fg %1                              # Bring background job to foreground
nohup java -jar app.jar > app.log 2>&1 &  # Survive SSH disconnect (Ignores SIGHUP)

# 4. CPU Scheduling Priority (-20 highest to +19 lowest)
nice -n 10 ./backup.sh             # Run with lower CPU priority
sudo renice -n -5 -p 2490          # Boost priority of running PID 2490

# 5. Linux Signals & Termination
kill 2490                          # Sends SIGTERM (15) - Graceful shutdown
kill -15 2490                      # Explicit SIGTERM
kill -9 2490                       # Sends SIGKILL (9) - Force kill (No cleanup!)
kill -HUP $(pgrep -f "nginx: master") # SIGHUP (1) - Zero-downtime config reload
pkill -f "my-app"                  # Kill processes matching pattern
killall nginx                      # Kill all processes by exact name
\`\`\``,
      tags: 'linux-commands, process-management, signals, ps, kill, nohup',
      difficulty: 'MEDIUM',
    },
    {
      question: 'System Performance, CPU, RAM & Disk Monitoring Commands Reference: uptime, free -h, vmstat, iostat, df, du, dmesg, lsblk, mount kya hain?',
      answer: `Server bottleneck (CPU, RAM, Disk I/O, Inodes, File Descriptors) diagnose karne ke sabhi commands:

\`\`\`bash
# 1. CPU & System Overview
uptime                             # Uptime + Load Average (1m, 5m, 15m)
nproc                              # Total CPU cores count
lscpu                              # Detailed CPU architecture, cores, cache
uname -a                           # Kernel version & OS architecture

# 2. Memory & OOM Diagnosis
free -h                            # Total, used, buff/cache & AVAILABLE RAM + Swap
vmstat 1 5                         # Virtual memory, swap-in/out & CPU interrupts every 1s
dmesg -T | grep -i oom             # Check if Linux OOM Killer killed a process!
cat /proc/sys/vm/swappiness        # Check current swap aggressiveness (Prod ideal: 10)

# 3. Disk Space, Inodes & I/O
df -h                              # Mounted filesystem disk space usage
df -i                              # Inode usage % (Check if small files exhausted inodes!)
du -sh /var/log/* | sort -rh       # Folder-wise disk size sorted largest first
iostat -xz 1                       # Real-time Disk I/O latency & %util

# 4. Disks, Mounting & Limits
lsblk                              # Block devices & partitions tree
sudo blkid /dev/sdb                # Disk UUID fetch (for persistent /etc/fstab)
sudo mkfs.ext4 /dev/sdb            # Format volume with ext4
sudo mount /dev/sdb /data          # Mount drive
sudo mount -a                      # Dry-run test /etc/fstab entries safely
sudo umount /data                  # Unmount drive
ulimit -n                          # Current Open File Descriptors limit
\`\`\``,
      tags: 'linux-commands, performance, monitoring, df, free, iostat, lsblk',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Networking, Ports, DNS & Firewall Commands Reference: ip, ss, lsof, ping, curl, dig, nc, tcpdump aur ufw kaise use karein?',
      answer: `Network troubleshooting, ports check, DNS tracing, API testing aur firewall commands:

\`\`\`bash
# 1. Interfaces & Routing
ip a                               # Show all network interfaces & IPs (modern ifconfig)
ip route                           # Routing table & default gateway

# 2. Listening Ports & Active Sockets
sudo ss -tulnp                     # Modern fast netstat: TCP/UDP listening ports + PID
sudo ss -s                         # Socket summary statistics
sudo lsof -i :8080                 # Find which process is holding port 8080
sudo lsof +L1 | grep deleted       # Find deleted files still held open by processes!

# 3. Connectivity & DNS Testing
ping -c 4 8.8.8.8                  # ICMP reachability & latency (4 packets)
traceroute api.stripe.com          # Network hop-by-hop path trace
dig api.stripe.com +short          # Fast DNS IP resolution
dig @8.8.8.8 api.stripe.com        # Query specific DNS server
nslookup api.stripe.com            # Quick DNS lookup
nc -zv 10.0.0.15 5432              # Test if TCP port 5432 is reachable (Zero-I/O)

# 4. HTTP Testing & Packet Capture
curl -I https://google.com         # Fetch only HTTP headers
curl -v http://localhost:8080/health  # Verbose TLS/Headers/Body trace
curl -X POST url -H "Content-Type: application/json" -d '{"k":"v"}'
wget https://example.com/file.tar.gz  # File download
sudo tcpdump -i eth0 port 8080 -n  # Live network packet capture

# 5. UFW Firewall (Ubuntu)
sudo ufw status verbose
sudo ufw default deny incoming
sudo ufw allow 22/tcp              # Always allow SSH before enabling!
sudo ufw allow from 10.0.0.50 to any port 5432 proto tcp
sudo ufw enable
\`\`\``,
      tags: 'linux-commands, networking, ss, lsof, curl, dig, ufw',
      difficulty: 'MEDIUM',
    },
    {
      question: 'SSH, Remote Sync & Bastion Tunneling Commands Reference: ssh, ssh-keygen, ssh-copy-id, scp, rsync aur ssh -L kaise use karein?',
      answer: `Secure remote server access, key deployment, fast delta transfer aur private subnet tunneling:

\`\`\`bash
# 1. SSH Key Generation & Deployment
ssh-keygen -t ed25519 -C "user@host"              # Modern fast & secure SSH key
ssh-copy-id -i ~/.ssh/id_ed25519.pub user@ip      # Deploy public key to server
chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys ~/.ssh/id_ed25519

# 2. Connecting via SSH
ssh user@65.1.2.3                                 # Standard login
ssh -i ~/.ssh/aws.pem -p 2222 ubuntu@65.1.2.3     # Custom port & PEM key
ssh prod                                          # Using ~/.ssh/config Host alias!

# 3. File Transfer (scp vs rsync)
scp target/app.jar prod:/opt/app/                 # Copy single file to remote
scp prod:/var/log/err.log ~/Desktop/              # Download file from remote
rsync -avzP ./build/ prod:/var/www/app/           # Delta sync + progress + resume!
rsync -avzP --delete ./dist/ prod:/var/www/html/  # Mirror folder cleanly

# 4. SSH Tunneling / Port Forwarding (-L)
# Access Private RDS (10.0.1.20:5432) locally on port 5433 via Bastion:
ssh -L 5433:10.0.1.20:5432 ubuntu@bastion-ip -N

# 5. Brute-force Intrusion Check
sudo fail2ban-client status sshd                  # Check banned attacking IPs
\`\`\``,
      tags: 'linux-commands, ssh, rsync, scp, port-forwarding',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Package Management & Archive Compression Commands Reference: apt, dpkg, dnf, apk, tar, gzip aur unzip kaise chalate hain?',
      answer: `Software installation, removal aur compressed backup archiving commands:

\`\`\`bash
# 1. Debian / Ubuntu (APT & dpkg)
sudo apt update                    # Refresh package list from repos
sudo apt upgrade -y                # Upgrade installed packages
sudo apt install -y nginx git      # Install packages
sudo apt remove nginx              # Remove binary (keeps configs)
sudo apt purge nginx               # Remove binary + configs completely
sudo apt autoremove -y && sudo apt clean  # Clean unused deps & .deb cache
apt search postgresql              # Search available packages
sudo dpkg -i package.deb           # Install local .deb file
sudo dpkg -l | grep java           # List installed .deb packages

# 2. RHEL / Rocky / CentOS (DNF / YUM)
sudo dnf check-update
sudo dnf install -y nginx
sudo dnf update -y
sudo dnf remove -y nginx
sudo dnf clean all

# 3. Alpine Linux (Docker Slim Containers)
apk update && apk add --no-cache curl bash openjdk17-jre

# 4. Archiving & Compression (tar, gzip, zip)
tar -czvf backup.tar.gz /var/www/  # Compress folder into .tar.gz (-c create, -z gzip)
tar -xzvf backup.tar.gz            # Extract .tar.gz in current directory
sudo tar -xzvf tomcat.tar.gz -C /opt/  # Extract into specific folder (-C)
tar -ztvf backup.tar.gz            # List archive contents without extracting
gzip large.log                     # Compress single file -> large.log.gz
gunzip large.log.gz                # Decompress
zip -r archive.zip myfolder/       # Create .zip
unzip archive.zip -d /opt/target/  # Extract .zip
\`\`\``,
      tags: 'linux-commands, apt, dnf, apk, tar, compression',
      difficulty: 'EASY',
    },
    {
      question: 'Systemd Service Control & Journalctl Centralized Log Commands Reference: systemctl aur journalctl ke sabhi flags kya hain?',
      answer: `Background services lifecycle aur unified systemd logs inspect karne ke sabhi commands:

\`\`\`bash
# 1. Systemd Service Control (systemctl)
sudo systemctl status backend-api        # Detailed status, PID, memory & last logs
sudo systemctl start backend-api         # Start service
sudo systemctl stop backend-api          # Stop service
sudo systemctl restart backend-api       # Hard restart
sudo systemctl reload nginx              # Zero-downtime config reload!
sudo systemctl enable backend-api        # Enable auto-start on boot
sudo systemctl enable --now backend-api  # Enable + Start simultaneously
sudo systemctl disable backend-api       # Disable boot auto-start
sudo systemctl daemon-reload             # MUST run after editing any .service file!
systemctl is-active --quiet nginx        # Exit code 0 if running (for scripts)
systemctl list-units --type=service --state=running  # List all active services

# 2. Centralized Logs (journalctl)
sudo journalctl -u backend-api -f        # Live stream logs (like tail -f)
sudo journalctl -u backend-api -n 100 --no-pager  # Last 100 lines
sudo journalctl -u backend-api --since "1 hour ago"
sudo journalctl -u backend-api --since "2026-12-01 00:00:00" --until "02:00:00"
sudo journalctl -u backend-api -p err    # Filter only error & critical priority
sudo journalctl -k -b -1                 # Kernel logs from previous crash/boot!
journalctl --disk-usage                  # Total disk consumed by journal logs
sudo journalctl --vacuum-time=7d         # Delete journal logs older than 7 days
\`\`\``,
      tags: 'linux-commands, systemctl, systemd, journalctl, logs',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Shell Scripting, Cron Jobs & Environment Commands Reference: Strict Mode, Crontab, export, env, source, date aur watch kaise use karein?',
      answer: `Bash automation scripts, scheduled tasks aur shell environment manage karne ke commands:

\`\`\`bash
# 1. Script Header & Safety
#!/bin/bash
set -euo pipefail                  # Exit on error (-e), unset vars (-u), pipe fail (-o pipefail)

# 2. Variables & Environment
env                                # Print all exported environment variables
printenv PATH                      # Print specific env variable
export SPRING_PROFILES_ACTIVE=prod # Export variable to child processes
source ~/.bashrc                   # Reload shell config in current session (or: . ~/.bashrc)
alias ll='ls -alF'                 # Create command shortcut

# 3. Script Execution & Debugging
chmod +x script.sh && ./script.sh  # Run in subshell
bash -x script.sh                  # Debug mode: prints every executed command step-by-step!
echo $?                            # Check exit status code of last command (0 = Success)

# 4. Cron Scheduler
crontab -e                         # Edit current user's cron jobs
crontab -l                         # List active cron schedules
crontab -r                         # Remove all cron jobs (Careful!)
sudo crontab -u appuser -e         # Edit specific user's crontab

# 5. Useful Utility Commands
date +"%Y-%m-%d_%H-%M-%S"          # Formatted timestamp for backups/logs
hostname -I                        # Server local IP addresses
watch -n 2 "ss -s"                 # Re-run command every 2 seconds (Live monitoring!)
history | grep docker              # Search command history
Ctrl + R                           # Interactive reverse search in bash history
\`\`\``,
      tags: 'linux-commands, bash, crontab, env, debug',
      difficulty: 'EASY',
    },
  ],
}
