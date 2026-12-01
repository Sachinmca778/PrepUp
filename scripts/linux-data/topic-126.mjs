export const topic126 = {
  meta: {
    name: '126. Linux: File Operations, Text Processing & Piping',
    description: 'Navigation shortcuts, ls -ltr, less vs cat, tail -F, find, STDIN/STDOUT/STDERR redirection, Pipes, grep context flags, awk columns/math, sed in-place, sort/uniq/tee/xargs aur Nginx log analysis.',
    color: 'amber',
    icon: 'wrench',
    order: 126,
    category: 'DevOps & Cloud',
  },
  questions: [
    {
      question: 'Daily Navigation & File Operations me DevOps pro flags (cd -, ls -ltr, mkdir -p, cp -rp, rm -rf) kaise kaam karte hain?',
      answer: `Production servers par tezi aur safety se kaam karne ke liye essential file commands:

- **\`cd -\`**: Pichhle visited directory me turant switch karta hai (terminal ka \`Alt+Tab\`).
- **\`ls -ltr\` (DevOps Favorite):** Long listing (\`-l\`), sorted by modification time (\`-t\`), reversed (\`-r\`) taaki **sabse latest log file terminal me sabse neeche** dikhe!
- **\`ls -la\` & \`ls -lh\`:** Hidden files (\`.env\`, \`.bashrc\`) aur human-readable sizes (KB/MB/GB) dekhne ke liye.
- **\`mkdir -p backend/src/main/java\`**: Nested subdirectories ek sath bina error ke create karta hai.
- **\`cp -rp src.conf backup.conf\`**: Original permissions, ownership aur timestamps (\`-p\`) preserve karke copy karta hai.
- **\`mv old new\`**: Move aur Rename dono karta hai.
- **\`rm -rf\` Danger Zone:** Recursive force delete. Production me kabhi blind wildcard na chalayein; pehle \`ls /path/*\` se verify karein!`,
      tags: 'navigation, ls-ltr, mkdir-p, file-operations',
      difficulty: 'EASY',
    },
    {
      question: 'Badi Log Files inspect karne ke liye cat, less, head, tail -f aur tail -F me kab kaunsa use karein?',
      answer: `Backend developer ke life ka bada hissa production logs debug karne me jata hai:

1. **\`cat file.yml\` (\`cat -n\`):** Chhoti config files print karne ke liye. **Warning:** 2GB ki log file par \`cat\` chalane se terminal hang ho sakta hai!
2. **\`less /var/log/app.log\` (Gold Standard for Big Files):** File ko ek sath RAM me load nahi karta, page-by-page stream karta hai.
   - Shortcuts: \`G\` (bottom), \`g\` (top), \`/ERROR\` (search forward), \`?Exception\` (search backward), \`n\` (next match), \`q\` (quit).
3. **\`head -n 25 file\` & \`tail -n 50 file\`:** Top ya bottom lines dekhne ke liye.
4. **\`tail -f\` vs \`tail -F\` (Interview Favorite!):**
   - \`tail -f app.log\`: Live streaming logs follow karta hai, lekin agar **logrotate** file ko rename karke nayi \`app.log\` bana de, toh \`-f\` purane inode par atka rehta hai!
   - **\`tail -F app.log\`**: Filename ko follow karta hai — logrotate hone par automatically nayi file par switch ho jata hai!`,
      tags: 'log-inspection, less, tail-f, cat',
      difficulty: 'EASY',
    },
    {
      question: 'find command se size, modification time aur extension ke basis par files search karke automated action (-exec) kaise lein?',
      answer: `\`find\` disk ko real-time traverse karke powerful conditions ke sath files locate aur process karta hai (\`which\` / \`whereis\` sirf installed binaries ki location batate hain).

\`\`\`bash
# 1. Name / Case-insensitive pattern:
find /var/log -name "*.log"
find . -iname "*spring*"

# 2. Type filter (-type f = file, -type d = directory):
find /etc -type d -name "*nginx*"

# 3. Size filter (Disk Full 100% emergency me savior!):
find / -type f -size +1G              # 1GB se badi files
find /var/log -type f -size +100M     # 100MB se badi logs

# 4. Modification Time (-mtime = days, -mmin = minutes):
find /var/log/app -name "*.log" -mtime +30   # 30 din se purani files
find . -type f -mmin -10                     # Pichhle 10 min me modify hui files

# 5. Automated Cleanup (-exec or -delete):
find /var/log/myapp -name "*.log" -mtime +30 -exec rm -f {} \\;
\`\`\``,
      tags: 'find, disk-cleanup, which, search',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Linux Standard Streams (0, 1, 2) aur Redirection Operators (>, >>, 2>, 2>&1, &>) kaise kaam karte hain?',
      answer: `Har Linux process ke start hone par OS 3 File Descriptors (FDs) open karta hai:

\`\`\`
                  +---------------------------+
  [ Keyboard ] ─> | 0: STDIN (Standard Input) | ─> [ Linux Process ]
                  +---------------------------+             │
                                                            ├──> [ 1: STDOUT ] ─> [ Terminal ]
                                                            │
                                                            └──> [ 2: STDERR ] ─> [ Terminal Error ]
\`\`\`

### Redirection Mastery:
\`\`\`bash
# 1. Overwrite STDOUT (>):
echo "Started" > status.txt

# 2. Append STDOUT (>>):
echo "Healthy" >> status.txt

# 3. Only Redirect STDERR (2>) ya discard errors:
find / -name "*.conf" 2> errors.log
find / -name "*.conf" 2> /dev/null

# 4. STDOUT aur STDERR dono ko SAME file me merge karna:
java -jar app.jar > app.log 2>&1    # Classic POSIX (Order matters: > file first, then 2>&1!)
java -jar app.jar &> app.log        # Modern Bash shortcut

# 5. Input Redirection (<):
mysql -u root -p mydb < backup.sql
\`\`\``,
      tags: 'stdin, stdout, stderr, redirection, file-descriptors',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Pipes (|) aur grep ke powerful production flags (-i, -v, -c, -n, -r, -E, -B/-A/-C) kaise use karein?',
      answer: `**Pipe (\`|\`)** pehle command ke \`STDOUT\` ko agle command ka \`STDIN\` bana deta hai.

### \`grep\` (Global Regular Expression Print) Power Flags:
\`\`\`bash
grep -i "error" app.log                # Case-insensitive (ERROR, Error, error)
grep -v "DEBUG" app.log                # Invert match: DEBUG lines chhod kar baaki sab dikhao
grep -c "Exception" app.log            # Total matching lines count
grep -n "OutOfMemory" app.log          # Line numbers ke sath print
grep -r "TODO" ./src/                  # Subdirectories me recursive search
grep -E "(404|500|502)" access.log     # Extended Regex (Multiple OR conditions)
\`\`\`

### 🎯 Production Context Flags (Stack Trace Debugging):
Exception line ke aas-paas ki lines dekhne ke liye:
\`\`\`bash
grep -B 3 -A 10 "NullPointerException" app.log
# -B 3  : Match se pehle ki 3 lines (Before)
# -A 10 : Match ke baad ki 10 lines (After — full Java stack trace!)
# -C 5  : 5 lines before aur 5 lines after (Context)
\`\`\``,
      tags: 'grep, pipes, regex, log-analysis',
      difficulty: 'EASY',
    },
    {
      question: 'awk command se structured logs me columns extract, delimiter split (-F), filter aur math sum kaise karein?',
      answer: `\`awk\` space/tab ya custom-delimited structured logs aur CSVs ko parse karne ka powerhouse hai.

### Built-in Variables:
- \`\\$0\` = Poori current line
- \`\\$1\`, \`\\$2\` = 1st, 2nd column
- \`\\$NF\` = Last column (Number of Fields)
- \`NR\` = Current line number (Number of Records)

\`\`\`bash
# 1. Nginx access log se Client IP ($1), URL ($7) aur HTTP Status ($9) nikalna:
awk '{print $1, $7, $9}' access.log

# 2. Custom Delimiter (-F flag) — e.g. /etc/passwd me colon ':' split:
awk -F':' '{print $1, $6}' /etc/passwd

# 3. Conditional Filtering (Sirf HTTP 5xx server errors):
awk '$9 >= 500 {print $1, $7, $9}' access.log

# 4. Math Calculation (Total Nginx bandwidth in MB from column 10 bytes):
awk '{sum += $10} END {print "Total MB:", sum/(1024*1024)}' access.log
\`\`\``,
      tags: 'awk, text-processing, column-extraction',
      difficulty: 'MEDIUM',
    },
    {
      question: 'sed (Stream Editor) se file open kiye bina in-place search-replace (-i) aur lines delete kaise karte hain?',
      answer: `\`sed\` non-interactive stream editor hai jo CI/CD pipelines aur config automation me environment placeholders replace karne ke liye use hota hai.

\`\`\`bash
# 1. Sirf preview (Original file untouched):
sed 's/localhost/192.168.1.50/g' config.env
# 's' = substitute, 'g' = global (line ke sabhi occurrences)

# 2. In-Place Edit (-i flag — Original file ko direct modify karega!):
sed -i 's/DEBUG/INFO/g' application.properties
# Note: macOS BSD sed me backup extension lagta hai: sed -i '' 's/a/b/g' file

# 3. Different delimiter jab URL/paths me '/' ho:
sed -i 's|http://localhost:8080|https://api.prod.com|g' .env

# 4. Specific lines ya comments delete karna:
sed -i '5d' myfile.txt          # Line 5 delete
sed -i '/^#/d' config.conf      # '#' se start hone wale comments delete
sed -i '/^$/d' config.conf      # Blank empty lines delete
\`\`\``,
      tags: 'sed, search-replace, automation',
      difficulty: 'MEDIUM',
    },
    {
      question: 'sort, uniq -c, wc, cut, tee aur xargs tools data wrangling me kaise ek sath kaam karte hain?',
      answer: `- **\`sort\`:** Lines sort karta hai (\`-n\` numeric, \`-r\` reverse descending, \`-u\` unique).
- **\`uniq -c\`:** Adjacent duplicate lines ko count karke merge karta hai. **Rule:** \`uniq\` chalane se pehle hamesha \`sort\` chalana zaroori hai kyunki \`uniq\` sirf lagataar duplicates dekhta hai!
- **\`wc\`:** Line/word/byte count (\`wc -l\` total lines).
- **\`cut\`:** Delimiter se specific column slice karna: \`cut -d',' -f1,3 data.csv\`.
- **\`tee\` (T-splitter):** Output ko **Terminal par bhi live dikhata hai aur File me bhi save karta hai**:
  \`./deploy.sh | tee -a deploy.log\`
- **\`xargs\`:** Piped text output ko agle command ke command-line arguments me convert karta hai:
  \`find . -name "*.tmp" | xargs rm -f\``,
      tags: 'sort, uniq, tee, xargs, cut, wc',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Production One-Liner Challenge: Nginx access log se Top 10 Heavy IP addresses aur Top 5 500-Error URLs kaise nikalenge?',
      answer: `### 1. Top 10 Most Active / Attacking IP Addresses (DDoS Detection):
\`\`\`bash
awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -nr | head -n 10
\`\`\`
**Step-by-Step Breakdown:**
1. \`awk '{print $1}'\`: Har request ka client IP nikala.
2. \`sort\`: Sabhi same IPs ko ek sath group kiya.
3. \`uniq -c\`: Har IP ka exact hit count nikala (e.g. \`4520 192.168.1.5\`).
4. \`sort -nr\`: Count ke basis par numeric descending sort kiya.
5. \`head -n 10\`: Top 10 heavy hitters print kar diye!

### 2. Top 5 Error-Producing Endpoints (4xx / 5xx):
\`\`\`bash
awk '$9 >= 400 {print $7}' /var/log/nginx/access.log | sort | uniq -c | sort -nr | head -n 5
\`\`\`

### 3. Port 8080 Holder Process ko One-Liner me Kill Karna:
\`\`\`bash
lsof -ti :8080 | xargs kill -9
\`\`\``,
      tags: 'nginx-logs, one-liners, production-debugging',
      difficulty: 'HARD',
    },
  ],
}
