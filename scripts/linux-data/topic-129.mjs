export const topic129 = {
  meta: {
    name: '129. Linux: Networking, Firewalls & SSH Mastery',
    description: 'ip addr & route, 0.0.0.0 vs 127.0.0.1, ss -tulnp vs netstat, lsof port conflict fix, curl/dig/nc, UFW firewall, Ed25519 SSH keys, ~/.ssh/config, scp vs rsync aur SSH Port Forwarding (-L).',
    color: 'violet',
    icon: 'globe',
    order: 129,
    category: 'DevOps & Cloud',
  },
  questions: [
    {
      question: 'ip addr aur ip route kya dikhate hain? Server binding me 0.0.0.0 vs 127.0.0.1 me kya security difference hai?',
      answer: `Modern Linux me \`ifconfig\` deprecated hai — standard tool **\`ip\`** hai:
\`\`\`bash
ip a        # Network interfaces: lo (127.0.0.1), eth0/ens33 (LAN/Public IP), docker0 (172.17.0.1)
ip route    # Routing table aur default gateway IP dikhata hai
\`\`\`

### 🧠 \`127.0.0.1\` vs \`0.0.0.0\` Binding (Crucial Security Concept):
| Binding Address | Access Scope | Production Use Case |
|---|---|---|
| **\`127.0.0.1:3306\`** | **Localhost Only.** Sirf usi server ke andar chalne wali apps connect kar sakti hain; bahar se completely blocked. | **Very Secure!** MySQL, Redis, Internal admin panels |
| **\`0.0.0.0:8080\`** | **All Interfaces.** Localhost, Private VPC LAN, aur Public Internet sabhi network cards par listen karta hai. | Public Web Servers (Nginx \`80/443\`) ya Docker exposed ports |`,
      tags: 'ip-addr, networking, localhost-vs-0.0.0.0, security',
      difficulty: 'EASY',
    },
    {
      question: 'ss -tulnp vs netstat me kaunsa faster hai aur flags (-t, -u, -l, -n, -p) ka kya matlab hai?',
      answer: `### Why \`ss\` (Socket Statistics) replaced \`netstat\`?
Purana \`netstat\` \`/proc/net\` files parse karta tha jo high-traffic servers par bohot slow tha. \`ss\` Linux kernel ke **netlink interface** se directly socket details nikalta hai aur instant output deta hai!

\`\`\`bash
sudo ss -tulnp
\`\`\`

### Flags Breakdown:
- **\`-t\`**: TCP sockets
- **\`-u\`**: UDP sockets
- **\`-l\`**: Sirf **Listening** ports (established connections skip karo)
- **\`-n\`**: Numeric ports dikhao (e.g. \`8080\` instead of \`http-alt\`)
- **\`-p\`**: Process name aur exact PID dikhao (e.g. \`users:(("java",pid=2490,fd=14))\`)`,
      tags: 'ss, netstat, listening-ports, sockets',
      difficulty: 'MEDIUM',
    },
    {
      question: '"Port 8080 was already in use" error aane par lsof se culprit process kaise dhundh kar kill karenge?',
      answer: `Jab Spring Boot ya Node.js start karte waqt \`Address already in use\` error aaye:

\`\`\`bash
# Step 1: Port 8080 hold karne wale process ka PID check karein:
sudo lsof -i :8080
# COMMAND  PID   USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
# java    2490 sachin  14u  IPv6  34509      0t0  TCP *:http-alt (LISTEN)

# Step 2: Gracefully kill karein:
kill -15 2490

# Step 3: Instant One-Liner (Force kill port holder):
sudo kill -9 $(sudo lsof -t -i :8080)
\`\`\``,
      tags: 'lsof, port-conflict, troubleshooting',
      difficulty: 'EASY',
    },
    {
      question: 'API, DNS aur Port Connectivity check karne ke liye curl, ping, dig, /etc/hosts aur nc (Netcat) kaise use karte hain?',
      answer: `1. **\`curl\` (HTTP API Tester):**
   - \`curl -I https://google.com\`: Sirf HTTP response headers.
   - \`curl -v https://api.app.com/health\`: Verbose mode (TLS handshake, headers, body).
   - \`curl -X POST url -H "Content-Type: application/json" -d '{"id":1}'\`: JSON POST call.
2. **\`ping -c 4 8.8.8.8\`:** ICMP packet latency aur reachability check (4 packets ke baad stop).
3. **DNS Lookup (\`dig\` vs \`nslookup\`):**
   - \`dig api.stripe.com +short\` ya \`dig @8.8.8.8 api.stripe.com\`.
   - **DNS Priority (\`/etc/nsswitch.conf\`):** \`hosts: files dns\` ka matlab pehle **\`/etc/hosts\`** check hota hai, phir **\`/etc/resolv.conf\`** ke DNS servers!
4. **\`nc\` (Netcat — Port Reachability Swiss Knife):**
   \`\`\`bash
   nc -zv 10.0.0.15 5432
   # Connection to 10.0.0.15 5432 port [tcp/postgresql] succeeded!
   \`\`\``,
      tags: 'curl, dig, netcat, dns, etc-hosts',
      difficulty: 'MEDIUM',
    },
    {
      question: 'UFW Firewall configure karte waqt kaunsa rule sabse pehle lagana zaroori hai aur specific IP ko DB access kaise dete hain?',
      answer: `UFW (Uncomplicated Firewall) Ubuntu ka \`iptables\` wrapper hai.

### 🚨 Critical Rule (Prevent Self-Lockout!):
\`ufw enable\` chalane se **PEHLE** Port 22 (SSH) allow karna mandatory hai, warna enable hote hi aapka SSH session disconnect ho jayega!

\`\`\`bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp            # 🌟 MUST DO FIRST: Allow SSH!
sudo ufw allow 80/tcp            # HTTP
sudo ufw allow 443/tcp           # HTTPS

# Specific Backend Server IP ko hi Database Port 5432 allow karna:
sudo ufw allow from 10.0.0.50 to any port 5432 proto tcp

sudo ufw enable
sudo ufw status verbose
\`\`\``,
      tags: 'ufw, firewall, iptables, security',
      difficulty: 'MEDIUM',
    },
    {
      question: 'SSH Public-Key Authentication kaise kaam karta hai? RSA vs Ed25519 aur Strict Permissions (700/600) kya hain?',
      answer: `SSH asymmetric cryptography par chalta hai: **Private Key** (\`~/.ssh/id_ed25519\`) aapke laptop par secret rehti hai aur **Public Key** (\`.pub\`) remote server ke \`~/.ssh/authorized_keys\` me copy hoti hai.

### Why \`Ed25519\` over \`RSA\`?
\`Ed25519\` modern Elliptic Curve Cryptography use karti hai — RSA 4096-bit se zyada secure, chhoti key length aur blazing fast handshake!

\`\`\`bash
# 1. Generate key on local machine:
ssh-keygen -t ed25519 -C "sachin@backend"

# 2. Deploy public key to server:
ssh-copy-id -i ~/.ssh/id_ed25519.pub sachin@65.2.140.22
\`\`\`

### 🚨 Strict Permissions Requirement (Warna SSH silently reject karega!):
- \`chmod 700 ~/.ssh\` (\`drwx------\`)
- \`chmod 600 ~/.ssh/authorized_keys\` (\`-rw-------\`)
- \`chmod 600 ~/.ssh/id_ed25519\` (Local private key)`,
      tags: 'ssh, ed25519, ssh-keygen, permissions',
      difficulty: 'MEDIUM',
    },
    {
      question: '~/.ssh/config shortcut kaise banate hain aur scp vs rsync -avzP me rsync kyun superior hai?',
      answer: `### 1. \`~/.ssh/config\` Pro Shortcut:
Lamba command (\`ssh -i ~/.ssh/aws.pem -p 2222 ubuntu@65.1.2.3\`) yaad rakhne ke bajaye \`~/.ssh/config\` me add karein:
\`\`\`ssh-config
Host prod
    HostName 65.1.2.3
    User ubuntu
    Port 2222
    IdentityFile ~/.ssh/aws.pem
\`\`\`
Ab sirf **\`ssh prod\`** likhne se instant connect ho jayega!

### 2. \`scp\` vs \`rsync\`:
- **\`scp\`:** Har baar poori file shuru se transfer karta hai.
- **\`rsync -avzP ./build/ prod:/var/www/app/\` (DevOps Gold Standard):**
  - **Delta Transfer:** Sirf modified chunks transfer karta hai (10x faster!).
  - \`-a\` (Archive): Permissions, ownership, symlinks preserve karta hai.
  - \`-z\`: Network par compress karke bhejta hai.
  - \`-P\`: Progress bar + **Resume** support agar internet cut ho jaye!`,
      tags: 'ssh-config, scp, rsync, file-transfer',
      difficulty: 'EASY',
    },
    {
      question: 'SSH Local Port Forwarding (-L) kya hai aur Private Subnet Database ko Bastion Host se kaise connect karein?',
      answer: `Cloud (AWS VPC) me Production RDS/PostgreSQL Private Subnet me hota hai jiska koi Public IP nahi hota. Bahar sirf ek **Bastion / Jump Server** hota hai.

\`\`\`
[ Laptop: DBeaver GUI ] ───> [ Bastion Server (Public) ] ───> [ Private RDS Postgres ]
  (localhost:5433)                    (Port 22)                    (10.0.1.20:5432)
\`\`\`

### Local Port Forwarding Command:
\`\`\`bash
ssh -L 5433:10.0.1.20:5432 ubuntu@bastion.mycompany.com -N
\`\`\`
- \`5433\`: Aapke local laptop ka port.
- \`10.0.1.20:5432\`: Private DB ka IP aur port (Bastion ke perspective se).
- \`-N\`: Sirf tunnel open rakho, remote shell execute mat karo.
Ab aap apne DBeaver / IntelliJ me \`localhost:5433\` connect karenge aur traffic encrypted SSH tunnel se private RDS tak jayega!`,
      tags: 'ssh-tunnel, port-forwarding, bastion-host, aws',
      difficulty: 'HARD',
    },
  ],
}
