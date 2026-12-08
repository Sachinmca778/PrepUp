# 🐧 Linux: Complete Commands Reference & Production Cheat Sheet

Backend Developers, SREs aur DevOps Engineers ke liye sabhi essential Linux commands ek single reference sheet mein — category-wise tables, flags, complexities aur real-world production examples ke saath.

---

## Table of Contents

1. [Navigation, Directory & File Operations](#1-navigation-directory--file-operations)
2. [File Viewing, Inspection & Searching](#2-file-viewing-inspection--searching)
3. [Text Processing, Pipes & Redirection](#3-text-processing-pipes--redirection)
4. [Users, Groups & Sudo Management](#4-users-groups--sudo-management)
5. [File Permissions, Ownership & Special Bits](#5-file-permissions-ownership--special-bits)
6. [Process Management & Linux Signals](#6-process-management--linux-signals)
7. [CPU, RAM, Disk & Hardware Performance](#7-cpu-ram-disk--hardware-performance)
8. [Networking, Ports, DNS & Firewall](#8-networking-ports-dns--firewall)
9. [SSH, Remote Sync & Bastion Tunneling](#9-ssh-remote-sync--bastion-tunneling)
10. [Package Management & Archive Compression](#10-package-management--archive-compression)
11. [Systemd Services & Journalctl Logs](#11-systemd-services--journalctl-logs)
12. [Shell Scripting, Cron Jobs & Environment](#12-shell-scripting-cron-jobs--environment)

---

## 1. Navigation, Directory & File Operations

| Command | Syntax & Flags | Meaning & Real-World Use Case |
|---|---|---|
| `pwd` | `pwd` | Print current working directory path |
| `cd` | `cd /path`, `cd ..`, `cd ~`, `cd -` | Change directory (`cd -` switches back to previous folder) |
| `ls` | `ls -la`, `ls -lh`, `ls -ltr`, `ls -i` | `ls -ltr` = newest modified file at bottom; `-i` = Inode number |
| `tree` | `tree -L 2` | Directory hierarchy tree view up to 2 levels |
| `mkdir` | `mkdir -p a/b/c` | Create nested parent directories cleanly |
| `touch` | `touch file.txt` | Create empty file or update modification timestamp |
| `cp` | `cp -r src/ dst/`, `cp -rp a b` | `-r` recursive folder copy; `-p` preserve permissions & timestamps |
| `mv` | `mv old new` | Move or rename files/folders |
| `rm` | `rm -f file`, `rm -rf dir/` | Force/recursive delete (Danger in production!) |
| `ln` | `ln -s orig link`, `ln orig hard` | Create Soft link (Symlink) or Hard link (same Inode) |
| `stat` | `stat file.txt` | Complete inode metadata (`atime`, `mtime`, `ctime`, size, blocks) |

---

## 2. File Viewing, Inspection & Searching

| Command | Syntax & Flags | Meaning & Real-World Use Case |
|---|---|---|
| `cat` | `cat -n config.yml` | Print small files with line numbers (Never run on GB logs!) |
| `less` | `less /var/log/app.log` | Paginated viewer for huge logs (`/search`, `G` end, `g` top, `q` quit) |
| `head` / `tail` | `head -n 20`, `tail -n 50` | View top/bottom lines of file |
| `tail -f` / `-F` | `tail -F /var/log/app.log` | Live log stream (`-F` survives logrotate file recreation!) |
| `find` | `find /var/log -type f -size +100M -mtime +30` | Real-time search by name, type, size, modification time + `-exec` / `-delete` |
| `which` / `whereis` | `which java`, `whereis nginx` | Find executable binary path in `$PATH` |
| `diff` | `diff -u old.conf new.conf` | Line-by-line unified diff between two files |
| `truncate` | `truncate -s 0 /var/log/app.log` | Empty a running log file safely to 0 bytes without breaking open FD! |

---

## 3. Text Processing, Pipes & Redirection

| Command / Operator | Example | Meaning & Real-World Use Case |
|---|---|---|
| `>`, `>>` | `cmd > out.log`, `cmd >> out.log` | Overwrite / Append STDOUT (`1`) |
| `2>`, `2>&1`, `&>` | `cmd > app.log 2>&1` / `cmd &> app.log` | Redirect STDERR (`2`) or merge STDOUT + STDERR |
| `\|` (Pipe) | `cat app.log \| grep ERROR \| wc -l` | Pass STDOUT of left command as STDIN of right command |
| `grep` | `grep -rn -i -E "(500\|502)" ./logs/` | `-i` ignore case, `-v` invert, `-c` count, `-B 3 -A 10` context |
| `awk` | `awk -F':' '{print $1, $6}' /etc/passwd` | Extract columns, filter (`$9 >= 500`), math sums |
| `sed` | `sed -i 's/DEBUG/INFO/g' app.yml` | In-place search & replace (`-i`), delete lines (`sed -i '/^#/d'`) |
| `sort` & `uniq` | `sort ips.txt \| uniq -c \| sort -nr` | Sort & count unique occurrences (`uniq` needs sorted input!) |
| `wc` / `cut` / `tr` | `wc -l`, `cut -d',' -f1,3`, `tr -d '%'` | Line count, CSV column slicing, char delete/translate |
| `tee` | `./deploy.sh \| tee -a deploy.log` | Show output on screen AND write to file simultaneously |
| `xargs` | `lsof -ti :8080 \| xargs kill -9` | Convert piped input into command arguments |

---

## 4. Users, Groups & Sudo Management

| Command | Example | Meaning & Real-World Use Case |
|---|---|---|
| `whoami` / `id` | `id sachin` | Current user or specific user's UID, GID & groups |
| `who` / `w` / `last` | `last -n 10` | Currently logged-in users & SSH login history |
| `useradd` | `sudo useradd -m -s /bin/bash appuser` | Create user with home dir (`-r -s /sbin/nologin` for service user) |
| `usermod` | `sudo usermod -aG docker sachin` | Add user to secondary group (`-aG` append is critical!) |
| `userdel` | `sudo userdel -r appuser` | Delete user along with home folder |
| `passwd` | `sudo passwd appuser` | Set or change user password (stored hashed in `/etc/shadow`) |
| `groupadd` | `sudo groupadd backend-team` | Create new user group |
| `su` vs `su -` | `su - appuser` | `su -` loads target user's clean environment & `$PATH` |
| `sudo` / `sudo -i` | `sudo cmd`, `sudo -i` | Execute single cmd as root (audited) / open root login shell |
| `visudo` | `sudo visudo` | Safe syntax-validated editor for `/etc/sudoers` |

---

## 5. File Permissions, Ownership & Special Bits

| Command | Example | Meaning & Real-World Use Case |
|---|---|---|
| `chmod` (Octal) | `chmod 755 run.sh`, `chmod 600 .env`, `chmod 400 key.pem` | `4=r, 2=w, 1=x` for User/Group/Others (`-R` recursive) |
| `chmod` (Symbolic) | `chmod +x script.sh`, `chmod g-w file` | Add/remove `rwx` for `u`, `g`, `o`, `a` |
| `chown` / `chgrp` | `sudo chown -R appuser:appgroup /opt/app` | Change file/directory owner and group |
| **Special Bits** | `chmod 4755` (SUID), `2775` (SGID), `1777` (Sticky) | SUID runs as owner; SGID inherits folder group; Sticky protects `/tmp` |
| `umask` | `umask` (`0022`), `umask 077` | Default permission mask (`666-022=644` files, `777-022=755` dirs) |
| `chattr` / `lsattr` | `sudo chattr +i /etc/resolv.conf` | Lock file immutable so even root cannot accidentally delete/edit |

---

## 6. Process Management & Linux Signals

| Command | Example | Meaning & Real-World Use Case |
|---|---|---|
| `ps` | `ps aux`, `ps -ef`, `ps aux --sort=-%mem` | Snapshot of running processes (`-ef` shows PPID) |
| `pstree` / `pgrep` | `pstree -p`, `pgrep -f "spring-boot"` | Process parent-child tree & quick PID search |
| `top` / `htop` | `top` (`P` CPU, `M` RAM, `k` kill) | Real-time CPU/RAM monitor (`%wa` I/O wait, `%st` cloud steal) |
| `jobs` / `bg` / `fg` | `cmd &`, `Ctrl+Z`, `bg %1`, `fg %1` | Background/foreground job control |
| `nohup` | `nohup java -jar app.jar > app.log 2>&1 &` | Ignore `SIGHUP` so process keeps running after SSH close |
| `nice` / `renice` | `nice -n 10 ./job.sh`, `renice -n -5 -p PID` | Adjust CPU scheduling priority (`-20` highest to `+19` lowest) |
| `kill` / `pkill` | `kill -15 PID` (`SIGTERM`), `kill -9 PID` (`SIGKILL`) | Always try `SIGTERM (15)` graceful shutdown before `SIGKILL (9)`! |

---

## 7. CPU, RAM, Disk & Hardware Performance

| Command | Example | Meaning & Real-World Use Case |
|---|---|---|
| `uptime` / `nproc` | `uptime`, `nproc` | Load average (1, 5, 15 min) vs total CPU core count |
| `lscpu` / `uname -a` | `lscpu` | CPU architecture & Linux kernel version |
| `free -h` | `free -h` | Check **`available`** RAM (Linux uses free RAM in `buff/cache`) |
| `vmstat` / `iostat` | `vmstat 1 5`, `iostat -xz 1` | Monitor swap thrashing & disk I/O `%util` bottleneck |
| `dmesg` | `dmesg -T \| grep -i oom` | Check kernel logs for OOM Killer terminations |
| `df -h` / `df -i` | `df -h`, `df -i` | Partition free disk space & Inode exhaustion check |
| `du -sh` | `du -sh /var/log/* \| sort -rh` | Folder sizes sorted largest first |
| `ulimit -n` | `ulimit -n` | Open File Descriptors limit (Fix "Too many open files" in `limits.conf`) |
| `lsblk` / `blkid` / `mount` | `lsblk`, `sudo blkid /dev/sdb`, `sudo mount -a` | Inspect disks, UUID for `/etc/fstab` & test mount safely |

---

## 8. Networking, Ports, DNS & Firewall

| Command | Example | Meaning & Real-World Use Case |
|---|---|---|
| `ip a` / `ip route` | `ip a`, `ip route` | Network interfaces (`lo`, `eth0`, `docker0`) & default gateway |
| `ss` | `sudo ss -tulnp` | Listening TCP/UDP ports + holding PID (fast `netstat` replacement) |
| `lsof` | `sudo lsof -i :8080`, `sudo lsof +L1 \| grep deleted` | Port conflict PID & deleted-but-open log files holding disk |
| `ping` / `traceroute` | `ping -c 4 8.8.8.8` | ICMP reachability & hop trace |
| `dig` / `nslookup` | `dig api.stripe.com +short` | DNS troubleshooting (`/etc/hosts` checked before `/etc/resolv.conf`) |
| `nc` (Netcat) | `nc -zv 10.0.0.15 5432` | Zero-I/O TCP port connectivity check |
| `curl` / `wget` | `curl -v http://localhost:8080/health` | HTTP API testing (`-I` headers, `-X POST -d ...`) |
| `tcpdump` | `sudo tcpdump -i eth0 port 8080 -n` | Live packet capture debugging |
| `ufw` | `sudo ufw allow 22/tcp && sudo ufw enable` | Ubuntu firewall (Always allow SSH port 22 before enabling!) |

---

## 9. SSH, Remote Sync & Bastion Tunneling

| Command | Example | Meaning & Real-World Use Case |
|---|---|---|
| `ssh-keygen` | `ssh-keygen -t ed25519 -C "email"` | Generate modern Ed25519 SSH key pair |
| `ssh-copy-id` | `ssh-copy-id -i ~/.ssh/id_ed25519.pub user@ip` | Copy public key to remote `authorized_keys` (`700`/`600` perms!) |
| `ssh` | `ssh prod` (via `~/.ssh/config`) | Connect securely to remote server |
| `scp` vs `rsync` | `rsync -avzP ./build/ prod:/var/www/app/` | `rsync` uses delta transfer, preserves permissions, supports resume (`-P`) |
| `ssh -L` | `ssh -L 5433:10.0.1.20:5432 user@bastion -N` | Local Port Forwarding to private subnet DB via Bastion host |
| `fail2ban-client` | `sudo fail2ban-client status sshd` | Check auto-banned brute-force attacker IPs |

---

## 10. Package Management & Archive Compression

| Command | Example | Meaning & Real-World Use Case |
|---|---|---|
| `apt` (Ubuntu/Debian) | `sudo apt update && sudo apt install -y nginx` | `purge` removes configs too; `autoremove` cleans orphan packages |
| `dpkg` | `sudo dpkg -i pkg.deb`, `dpkg -l \| grep java` | Low-level `.deb` inspection/installation |
| `dnf` / `yum` (RHEL) | `sudo dnf install -y nginx` | RedHat / Rocky / CentOS package management |
| `apk` (Alpine) | `apk add --no-cache curl openjdk17-jre` | Ultra-slim Docker container builds |
| `tar` | `tar -czvf bak.tar.gz /dir`, `tar -xzvf f.tar.gz -C /opt/` | Compress (`-c`) / Extract (`-x`) gzip tarballs |
| `gzip` / `zip` / `unzip` | `unzip app.zip -d /opt/app/` | File & zip archive compression/extraction |

---

## 11. Systemd Services & Journalctl Logs

| Command | Example | Meaning & Real-World Use Case |
|---|---|---|
| `systemctl` | `sudo systemctl status\|start\|stop\|restart\|reload app` | `reload` applies config with zero downtime; `enable --now` boots on startup |
| `daemon-reload` | `sudo systemctl daemon-reload` | Mandatory after creating/editing `/etc/systemd/system/*.service` |
| `is-active` | `systemctl is-active --quiet nginx` | Script-friendly service health check (exit code 0/1) |
| `journalctl` | `sudo journalctl -u backend-api -f` | Live stream logs (`--since "1 hour ago"`, `-p err`, `-k -b -1` prev crash) |
| `vacuum-time` | `sudo journalctl --vacuum-time=7d` | Reclaim disk space by pruning journal logs older than 7 days |

---

## 12. Shell Scripting, Cron Jobs & Environment

| Command | Example | Meaning & Real-World Use Case |
|---|---|---|
| `set -euo pipefail` | Top of every bash script after `#!/bin/bash` | **Strict Mode:** Fail fast on errors, unset vars & pipe failures |
| `bash -x` | `bash -x deploy.sh` | Debug mode: prints every command line before executing |
| `echo $?` | `echo $?` | Check exit code of last executed command (`0` = Success) |
| `source` | `source ~/.bashrc` (or `. script.sh`) | Run script in current shell so exported vars persist |
| `env` / `export` | `export SPRING_PROFILES_ACTIVE=prod` | View / export environment variables to child processes |
| `crontab` | `crontab -e`, `crontab -l` | Schedule recurring jobs (`0 2 * * *` = daily 2 AM; use full paths!) |
| `watch` | `watch -n 2 "ss -s"` | Refresh command output every 2 seconds interactively |
