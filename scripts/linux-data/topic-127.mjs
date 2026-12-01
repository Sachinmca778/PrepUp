export const topic127 = {
  meta: {
    name: '127. Linux: Users, Groups, Sudo & File Permissions',
    description: 'Root vs Service vs Regular users, /etc/passwd & /etc/shadow, useradd/usermod -aG, su vs sudo -i, visudo, File vs Directory permissions, chmod Octal (755/644/600), chown, SUID/SGID/Sticky Bit aur umask.',
    color: 'orange',
    icon: 'shield',
    order: 127,
    category: 'DevOps & Cloud',
  },
  questions: [
    {
      question: 'Linux me 3 types ke Users kaunse hote hain aur Backend Apps ko Root user se kyun run nahi karna chahiye?',
      answer: `Linux me 3 categories ke users hote hain:

1. **Root User (\`UID 0\`):** Superuser / God mode. Har file, process aur kernel parameter par unrestricted control.
2. **System / Service Users (\`UID 1 - 999\`):** Background daemons ke liye (\`nginx\`, \`postgres\`, \`www-data\`, \`appuser\`). Inke paas interactive shell nahi hota (\`/usr/sbin/nologin\` ya \`/bin/false\`) taaki koi inse SSH login na kar sake.
3. **Regular Users (\`UID 1000+\`):** Humans jo SSH login karte hain (e.g. \`sachin\`). Sirf apni \`/home/sachin\` directory aur explicitly permitted resources ka access hota hai.

### 🚨 Production Security Rule:
**Kabhi bhi Spring Boot, Node.js ya Docker container ko Root user se run mat karein!**
Agar aapki app me koi Remote Code Execution (RCE) ya Log4Shell jaisi vulnerability aayi, toh hacker ko **poore server ka Root access** mil jayega. Dedicated non-root service user (\`appuser\`) use karne se blast radius sirf us app folder tak limited rehta hai!`,
      tags: 'users, root, service-user, security',
      difficulty: 'EASY',
    },
    {
      question: '/etc/passwd, /etc/shadow aur /etc/group files ka format aur role kya hota hai?',
      answer: `1. **\`/etc/passwd\` (Public User Database — All users can read):**
   \`\`\`bash
   cat /etc/passwd | grep sachin
   # sachin:x:1001:1001:Sachin Dev:/home/sachin:/bin/bash
   \`\`\`
   7 colon-separated fields: \`username : x (password in shadow) : UID : Primary GID : Comment : Home Dir : Default Shell\`.

2. **\`/etc/shadow\` (Encrypted Password Vault — Root read-only \`-rw-r-----\`):**
   Isme actual hashed passwords (e.g., \`\\$6\\$\` = SHA-512 + salt), password expiry aur aging policies store hoti hain.

3. **\`/etc/group\` (Group Database):**
   \`\`\`bash
   cat /etc/group | grep developers
   # developers:x:1002:sachin,rahul,priya
   \`\`\``,
      tags: 'etc-passwd, etc-shadow, etc-group, authentication',
      difficulty: 'MEDIUM',
    },
    {
      question: 'User management commands (useradd, usermod -aG, userdel -r) me -aG flag ka kya importance hai?',
      answer: `\`\`\`bash
# 1. Naya user create karna (-m = home directory banao, -s = login shell set karo):
sudo useradd -m -s /bin/bash appuser
sudo passwd appuser

# 2. User ko secondary group (e.g. docker ya sudo) me add karna:
sudo usermod -aG docker sachin
sudo usermod -aG sudo sachin

# 3. Account lock / unlock (Security incident me):
sudo usermod -L baduser
sudo usermod -U baduser

# 4. User aur uski home directory delete karna:
sudo userdel -r appuser
\`\`\`

### 🚨 Deadly Trap with \`usermod -G\` (Without \`-a\`):
Agar aapne \`sudo usermod -G docker sachin\` chalaya (\`-a\` append flag bhool gaye), toh **\`sachin\` apne baaki sabhi purane groups (including \`sudo\`) se remove ho jayega!** Hamesha **\`-aG\`** (Append + Group) use karein. Verify with \`id sachin\` or \`groups sachin\`.`,
      tags: 'useradd, usermod, userdel, groups',
      difficulty: 'MEDIUM',
    },
    {
      question: 'su vs su - vs sudo vs sudo -i me kya difference hai aur /etc/sudoers ko visudo se hi kyun edit karte hain?',
      answer: `| Command | Meaning | Environment State | Best Practice |
|---|---|---|---|
| **\`sudo <cmd>\`** | SuperUser DO | Sirf ek command root privilege se chalti hai; turant baad normal user | **Best & Safest.** Audit log \`/var/log/auth.log\` me save hota hai. |
| **\`su <user>\`** | Switch User | User switch hota hai, lekin **purane user ka \`$PATH\` aur \`$HOME\` rehta hai** | Messy, path conflicts create karta hai. |
| **\`su - <user>\`** | Switch User (Login Shell) | Target user ka poora environment, \`$PATH\` aur \`.bashrc\` fresh load hota hai | Full environment switch ke liye standard. |
| **\`sudo -i\`** | Sudo Interactive Shell | Root user ka clean login shell open hota hai (\`$HOME=/root\`) using your own sudo password | Admin tasks ke liye quick root shell. |

### Why \`sudo visudo\` (Never \`nano /etc/sudoers\`)?
Agar aapne \`/etc/sudoers\` me ek chhoti si syntax error chhod di aur save kar diya, toh **poore server par \`sudo\` permanently break ho jayega** aur aap khud ko root access se lock out kar lenge!
\`visudo\` save karne se pehle strict **syntax validation** karta hai aur error hone par invalid config write nahi hone deta.`,
      tags: 'su, sudo, visudo, sudoers',
      difficulty: 'MEDIUM',
    },
    {
      question: 'File vs Directory par r, w, x permissions ka kya matlab hota hai? Bina Execute (x) permission ke Directory me kya problem aati hai?',
      answer: `Permissions ka behavior **Regular Files** aur **Directories** ke liye bilkul alag hota hai:

| Permission | File par Meaning | Directory (Folder) par Meaning |
|---|---|---|
| **\`r\` (Read - 4)** | File ka content dekh sakte hain (\`cat\`, \`less\`) | Folder ke andar ki files ki list dekh sakte hain (\`ls\`) |
| **\`w\` (Write - 2)** | File ka content modify ya overwrite kar sakte hain | Folder ke andar **nayi files create, rename ya delete kar sakte hain!** |
| **\`x\` (Execute - 1)** | File ko program/script ki tarah run kar sakte hain (\`./run.sh\`) | Folder ke andar **enter (\`cd\`)** kar sakte hain aur file metadata access kar sakte hain! |

### ⚠️ Classic Interview Trap:
*Agar kisi directory par \`r--\` (Read) permission hai lekin \`x\` (Execute) nahi hai, toh kya user andar \`cd\` kar payega?*
**NAHI!** User \`ls\` se sirf filenames dekh payega, lekin na us directory me \`cd\` kar payega aur na hi andar ki kisi file ko open kar payega!`,
      tags: 'permissions, file-vs-directory, rwx',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Octal Permissions (755, 644, 600, 400), chmod aur chown -R production me kaise use hote hain?',
      answer: `Har permission group (**User / Group / Others**) 3 bits se banta hai: **Read (4) + Write (2) + Execute (1)**.

\`\`\`
-  rwx  r-x  r--
│  │    │    └── Others = 4 (r--)
│  │    └─────── Group  = 5 (r-x)
│  └──────────── Owner  = 7 (rwx)   ===> chmod 754
\`\`\`

### Production Standard Permissions:
- **\`755\` (\`rwxr-xr-x\`):** Directories aur executable shell scripts (\`chmod 755 deploy.sh\`).
- **\`644\` (\`rw-r--r--\`):** Normal source code, HTML/CSS, config files (\`chmod 644 application.yml\`).
- **\`600\` (\`rw-------\`):** **Secrets & SSH Private Keys!** Sirf owner read/write kar sakta hai (\`chmod 600 .env ~/.ssh/id_ed25519\`).
- **\`400\` (\`r--------\`):** AWS EC2 \`.pem\` key pair (\`chmod 400 prod-key.pem\`).

### Ownership Commands (\`chown\` & \`chgrp\`):
\`\`\`bash
sudo chown appuser:appgroup app.jar          # Owner aur Group dono change
sudo chown -R www-data:www-data /var/www/    # Recursive folder ownership
chmod +x startup.sh                          # Symbolic mode: add execute
\`\`\``,
      tags: 'chmod, chown, octal-permissions, 755, 600',
      difficulty: 'EASY',
    },
    {
      question: 'Special Permissions: SUID (4xxx), SGID (2xxx) aur Sticky Bit (1xxx) kya hote hain aur real-world me kahan use hote hain?',
      answer: `Normal 3 digits ke aage ek 4th special digit lagta hai:

### 1. SUID (Set User ID — \`4xxx\`):
Jab koi user yeh executable run karta hai, toh process **file ke owner ke privileges** se chalti hai, caller ke nahi!
- **Real Example:** \`/usr/bin/passwd\` (\`-rwsr-xr-x root root\`). Normal user apna password change karte waqt temporarily root privilege lekar \`/etc/shadow\` update kar pata hai!

### 2. SGID (Set Group ID — \`2xxx\`):
- **Directories par (DevOps Favorite):** \`chmod 2775 /var/shared/\` (\`drwxrwsr-x\`). Is folder ke andar koi bhi team member nayi file banayega, toh file automatically **parent folder ka group inherit karegi**, personal group nahi!

### 3. Sticky Bit (\`1xxx\`):
Shared writable directories (jaise \`/tmp\` par \`1777\`, \`drwxrwxrwt\`) me lagaya jata hai.
- **Role:** Bhale hi folder par sabko write (\`777\`) permission ho, **sirf file ka actual owner (ya root) hi apni file delete ya rename kar sakta hai**, kisi doosre user ki file delete nahi kar sakta!`,
      tags: 'suid, sgid, sticky-bit, special-permissions',
      difficulty: 'HARD',
    },
    {
      question: 'umask default permissions kaise calculate karta hai? File 644 aur Directory 755 kyun banti hai?',
      answer: `Jab aap \`touch file.txt\` ya \`mkdir folder\` chalate hain, toh OS base permissions me se system ka **\`umask\`** mask-out (subtract) kar deta hai:

- **Base Permission:**
  - Nayi Files: **\`666\`** (\`rw-rw-rw-\` — security ke liye new files kabhi default executable nahi banti!)
  - Naye Directories: **\`777\`** (\`rwxrwxrwx\`)
- **Default System \`umask\`:** **\`022\`**

### The Math (\`Base - Umask = Default Permission\`):
- **New File:** \`666 - 022 = 644\` (\`rw-r--r--\`)
- **New Directory:** \`777 - 022 = 755\` (\`rwxr-xr-x\`)

\`\`\`bash
umask         # Output: 0022
umask 077     # Private mode: Ab nayi files strictly 600 (rw-------) banengi!
\`\`\``,
      tags: 'umask, default-permissions, security',
      difficulty: 'MEDIUM',
    },
  ],
}
