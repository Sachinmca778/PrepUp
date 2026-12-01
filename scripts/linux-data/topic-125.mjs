export const topic125 = {
  meta: {
    name: '125. Linux: Basics, Kernel Architecture & FHS Inodes',
    description: 'Linux Kernel vs GNU/Linux OS, 4-Layer Architecture, Monolithic vs Microkernel, Boot Process, Distros (Debian/RHEL/Alpine), Everything is a File, FHS Directory Tree aur Inodes (Hard vs Soft Links).',
    color: 'sky',
    icon: 'cpu',
    order: 125,
    category: 'DevOps & Cloud',
  },
  questions: [
    {
      question: 'Linux Kernel aur Operating System me kya antar hai? Linux 4-Layer Architecture kaise kaam karta hai?',
      answer: `Technically speaking, **Linux ek Operating System nahi hai — Linux sirf ek KERNEL hai!** Jab is kernel ke sath GNU core utilities (\`ls\`, \`cat\`, Bash shell, GCC compiler) aur system libraries add kiye jaate hain, tab poora **GNU/Linux Operating System** banta hai.

\`\`\`
+-------------------------------------------------------------+
|                     User / Applications                     |
|         (Java App, Python, Nginx, MySQL, Bash Terminal)      |
+-------------------------------------------------------------+
                              |
                     [ System Calls API ]
                              |
+-------------------------------------------------------------+
|                        LINUX KERNEL                         |
|  - Process Scheduler     - Memory Manager (VMM)             |
|  - Virtual File System   - Network Stack (TCP/IP)           |
|  - Device Drivers        - Security & Access Control        |
+-------------------------------------------------------------+
                              |
+-------------------------------------------------------------+
|                          HARDWARE                           |
|               (CPU, RAM, SSD/HDD, NIC, GPU)                 |
+-------------------------------------------------------------+
\`\`\`

### 4 Layers Breakdown:
1. **Hardware Layer:** Physical CPU (cores/threads), RAM, NVMe/SSD, Network Card (NIC).
2. **Kernel (The Core Engine):** Directly hardware se baat karta hai. 5 main kaam: Process Scheduling (CFS), Memory Management (VMM & OOM), File System (ext4/XFS), Device Drivers, aur System Calls API (\`open\`, \`read\`, \`write\`, \`fork\`, \`exec\`).
3. **Shell (Command Interpreter):** User se commands lekar kernel ko execute karne bhejta hai (Bash, Zsh, Sh).
4. **User Space / Applications:** JVM (Spring Boot), Nginx, PostgreSQL, Docker, CLI tools.`,
      tags: 'linux-architecture, kernel, gnu-linux, basics',
      difficulty: 'EASY',
    },
    {
      question: 'User Space aur Kernel Space me kya difference hai? System Calls kaise kaam karte hain?',
      answer: `CPU memory ko protection rings me divide karta hai taaki koi buggy user application poore hardware ya OS ko crash na kar sake:

| Aspect | Kernel Space (**Ring 0**) | User Space (**Ring 3**) |
|---|---|---|
| **Privilege Level** | Highest privileged mode; hardware, RAM aur CPU instructions par full direct access | Restricted unprivileged mode; hardware ko directly touch nahi kar sakta |
| **Kya chalta hai?** | Linux Kernel core, Device Drivers, File System, Network Stack | Applications (Spring Boot, Node.js, Nginx, Bash, \`ls\`, \`grep\`) |
| **Crash Impact** | Bug hone par **Kernel Panic** (Poora server freeze/reboot) | Sirf wahi application crash hoti hai (Segfault / OOM); baaki OS safe rehta hai |

### System Calls (The Bridge):
Jab Java app ya \`cat\` command ko disk se file read karni hoti hai ya network socket kholna hota hai, toh woh **System Calls API** (\`open()\`, \`read()\`, \`write()\`, \`socket()\`, \`fork()\`) ke through Kernel Space se request karti hai. Context switch hokar Ring 0 me execution hota hai aur result Ring 3 ko return hota hai.`,
      tags: 'user-space, kernel-space, syscalls, ring-0',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Monolithic Kernel (Linux) vs Microkernel me kya farak hai aur Linux itna fast kyun hai?',
      answer: `| Feature | Monolithic Kernel (Linux) | Microkernel (e.g. Minix, QNX) |
|---|---|---|
| **Architecture** | Sabhi core services (VFS, IPC, Network Stack, Drivers) **single kernel address space** me run hoti hain | Sirf minimal services (IPC, basic scheduling) kernel space me hoti hain; drivers & filesystems user space me |
| **Performance** | **Super Fast** — services ke beech baar-baar context switching / IPC message passing nahi hoti | Thoda slow — user space aur kernel space ke beech baar-baar context switch hota hai |
| **Modularity & Safety** | Buggy driver kernel panic kar sakta hai (Linux **Loadable Kernel Modules - LKM** se safe handling karta hai) | Driver crash hone par system safe rehta hai, sirf driver restart hota hai |
| **Real World Use** | Linux, Android, macOS (hybrid) | Real-time embedded systems (Cars, Aerospace, Medical Devices) |`,
      tags: 'monolithic-kernel, microkernel, architecture',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Linux Boot Process ke exact 5 steps kya hote hain (Power On se systemd PID 1 tak)?',
      answer: `Jab Linux server power ON ya reboot hota hai:

1. **BIOS / UEFI:** Motherboard firmware **POST (Power-On Self-Test)** run karta hai (RAM/CPU/Disk check) aur bootable device dhoondhta hai.
2. **MBR / GPT:** Disk ka Master Boot Record ya GUID Partition Table read karke Bootloader locate karta hai.
3. **GRUB2 (Bootloader):** Linux Kernel image (\`vmlinuz\`) aur temporary root filesystem (\`initramfs\`) ko RAM me load karta hai.
4. **Linux Kernel Initialization:** Hardware drivers initialize karta hai, root filesystem (\`/\`) ko mount karta hai aur pehla user-space process spawn karta hai.
5. **\`systemd\` (PID 1):** System ka ancestor process start hota hai jo network, databases, SSH aur aapki Spring Boot services ko parallel me boot karta hai (\`multi-user.target\`).`,
      tags: 'boot-process, grub2, systemd, pid-1',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Linux Distributions: Debian/Ubuntu vs RHEL/Rocky vs Alpine Linux me kya farak hai aur Docker me Alpine kyun use hota hai?',
      answer: `Linux sirf kernel hai; uske upar package manager aur GNU tools daal kar companies **Distro** banati hain:

\`\`\`
                      +-------------------+
                      |   Linux Kernel    |
                      +-------------------+
                                |
        +-----------------------+-----------------------+
        |                                               |
  [ Debian Family ]                              [ RedHat Family ]
  - Ubuntu Server (Cloud #1)                     - RHEL (Enterprise Banks)
  - Debian Stable                                - Rocky / AlmaLinux (CentOS alt)
  - Format: .deb | Manager: apt                  - Format: .rpm | Manager: dnf/yum
\`\`\`

### 3 Major Backend Families:
1. **Debian / Ubuntu (\`.deb\`, \`apt\`):** AWS EC2, GCP, Azure par sabse popular cloud distro. Huge community & modern packages.
2. **RHEL / Rocky / AlmaLinux (\`.rpm\`, \`dnf\`/\`yum\`):** Fortune 500 banks aur strict enterprise compliance environments ka standard.
3. **Alpine Linux (\`.apk\`, \`apk\`):**
   - Extremely lightweight — base image sirf **~5 MB** ki hoti hai (vs Ubuntu ~75 MB)!
   - **Docker Superpower:** Containers me \`FROM openjdk:17-alpine\` ya \`FROM node:alpine\` use karne se image size 10x chhota, build super fast aur attack surface minimal ho jata hai.`,
      tags: 'distros, ubuntu, rhel, alpine, docker',
      difficulty: 'EASY',
    },
    {
      question: '"Everything is a File" concept kya hai aur Linux Directory Tree (FHS) ke important folders ka kya kaam hai?',
      answer: `Linux me koi \`C:\\\` ya \`D:\\\` drive letters nahi hote — sab kuch single root **\`/\`** ke andar mount hota hai. Unix rule hai: **"Everything is a file"** (text files, folders, hardware disks, network sockets, aur running processes sab files ki tarah \`open/read/write\` syscalls se treat hote hain).

### Production Essential Directories (FHS):
- **\`/etc\` (Configuration Central):** \`/etc/passwd\`, \`/etc/shadow\`, \`/etc/hosts\`, \`/etc/nginx/\`, \`/etc/systemd/system/\`.
- **\`/var\` (Variable Growing Data):**
  - \`/var/log/\`: System logs (\`syslog\`), SSH auth logs (\`auth.log\`), Nginx access/error logs.
  - \`/var/lib/docker/\` & \`/var/lib/mysql/\`: Persistent container & DB storage.
- **\`/opt\` (Optional 3rd Party Software):** Custom JDK (\`/opt/jdk-21\`), Tomcat, Prometheus agents.
- **\`/home\` vs \`/root\`:** Regular users ka personal directory \`/home/sachin\` (\`~\`); Root superuser ka home directly \`/root\`.
- **\`/tmp\`:** Temporary files (auto-cleared on reboot; sticky bit \`1777\` enabled).
- **\`/dev\` (Device Files):** Physical drives (\`/dev/sda\`, \`/dev/nvme0n1\`) aur special virtual devices.
- **\`/proc\` (Kernel Virtual Memory Filesystem):** Disk par 0 bytes leta hai! \`/proc/cpuinfo\`, \`/proc/meminfo\`, aur har process ka live folder \`/proc/<PID>/\`.`,
      tags: 'fhs, everything-is-a-file, directories, proc, var-log',
      difficulty: 'EASY',
    },
    {
      question: '/dev/null, /dev/zero aur /dev/urandom kya hote hain aur Bash scripts me kaise use hote hain?',
      answer: `Linux me \`/dev\` directory ke andar physical hardware ke sath special **Virtual Device Files** hoti hain:

| Virtual Device | Nickname / Role | Real-World DevOps Use Case |
|---|---|---|
| **\`/dev/null\`** | **The Black Hole** (Bit Bucket) | Jo bhi output isme redirect karoge woh silently discard ho jayega. Useful for hiding noisy output/errors: \`command > /dev/null 2>&1\` |
| **\`/dev/zero\`** | **Null Byte Stream** | Continuous stream of \`\\0\` (zero bytes) generate karta hai. Disk swap files ya fixed-size dummy test files banane ke kaam aata hai (\`dd if=/dev/zero of=/swapfile bs=1M count=2048\`). |
| **\`/dev/urandom\`** | **Cryptographic RNG** | Non-blocking cryptographically secure random bytes generate karta hai — JWT secrets, SSL keys aur random tokens banane me use hota hai. |`,
      tags: 'dev-null, dev-zero, dev-urandom, special-files',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Inode kya hota hai? Hard Link vs Soft Link (Symlink) me difference aur "No space left when df -h shows free" bug kaise solve karein?',
      answer: `Linux filesystem file ko naam se nahi, balki ek unique **Inode (Index Node) Number** se pehchanta hai (\`ls -i\`).

- **Inode kya store karta hai?** File size, permissions, Owner UID/GID, timestamps (\`atime\`, \`mtime\`, \`ctime\`), link count, aur disk data block pointers.
- **Important Trap:** Inode file ka **NAAM** aur **CONTENT** store nahi karta! Directory file sirf \`FileName -> Inode#\` mapping rakhti hai.

### Hard Link vs Soft Link (Symbolic Link):

\`\`\`
[ Soft Link (Symlink) ] ---> [ Original File Name ] ---> [ Inode #1234 ] ---> [ Data Blocks ]
                                                                  ^
[ Hard Link ] ----------------------------------------------------+
\`\`\`

| Feature | Soft Link (\`ln -s orig link\`) | Hard Link (\`ln orig link\`) |
|---|---|---|
| **Inode Number** | **Naya alag Inode** banta hai jo original path ko point karta hai | Original file ka **same exact Inode** share karta hai |
| **Original File Deleted?** | **Broken / Dangling link!** File open nahi hogi | **Data safe rehta hai!** Jab tak link count $> 0$ hai |
| **Across Filesystems / Dirs?** | Haan! Different partitions aur directories par ban sakta hai | Nahi! Same partition par hi aur directories par forbidden |

### 🚨 Production Bug: \`df -h\` dikhata hai 40GB Free, par error aata hai "No space left on device"!
- **Cause:** Disk blocks khali hain lekin **Inodes 100% exhaust** ho chuke hain (lakho chhoti-chhoti temp/session files create hone se)!
- **Verify:** \`df -i\` run karein (\`IUse%\` 100% dikhega).
- **Fix:** Target directory me chhoti files delete karein: \`find /tmp/sessions -type f -delete\`.`,
      tags: 'inodes, hard-link, soft-link, symlink, df-i',
      difficulty: 'HARD',
    },
  ],
}
