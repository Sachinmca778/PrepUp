/* Verify all SQL Lab solutions run and produce results (node + sql.js) */
const initSqlJs = require('sql.js')
const fs = require('fs')

// sqlLab.ts is TS; extract the template literals crudely
const src = fs.readFileSync('/home/z/my-project/src/lib/sqlLab.ts', 'utf8')

function extractArraySection(src) {
  // parse problems via a tiny TS-free eval: transform to JS object literal
  const start = src.indexOf('export const SQL_PROBLEMS')
  const body = src.slice(start)
  const objStart = body.indexOf('[')
  // find matching closing bracket
  let depth = 0, end = -1
  for (let i = objStart; i < body.length; i++) {
    if (body[i] === '[') depth++
    else if (body[i] === ']') { depth--; if (depth === 0) { end = i; break } }
  }
  return body.slice(objStart, end + 1)
}

function extractTemplate(name, src) {
  const re = new RegExp(`export const ${name} = \`([\\s\\S]*?)\``)
  const m = src.match(re)
  if (!m) throw new Error(`template ${name} not found`)
  return m[1]
}

function parseProblems(arrText) {
  // collect objects at array depth (depth 1 = directly inside the array)
  const objs = []
  let depth = 0, cur = null, inStr = false, strCh = ''
  for (let i = 0; i < arrText.length; i++) {
    const c = arrText[i]
    if (inStr) {
      if (cur !== null) cur += c
      if (c === '\\') { if (cur !== null) cur += arrText[++i]; continue }
      if (c === strCh) inStr = false
      continue
    }
    if (c === "'" || c === '"' || c === '`') { inStr = true; strCh = c; if (cur !== null) cur += c; continue }
    if (c === '{' || c === '[' || c === '(') {
      depth++
      if (c === '{' && depth === 2 && cur === null) { cur = '{'; continue } // object inside the array
    }
    if (c === '}' || c === ']' || c === ')') depth--
    if (cur !== null) {
      cur += c
      if (c === '}' && depth === 1) { objs.push(cur); cur = null; continue }
    }
  }
  return objs.map((o) => eval(`(${o.trim().replace(/,$/, '')})`))
}

async function main() {
  const SQL = await initSqlJs({ locateFile: () => '/home/z/my-project/node_modules/sql.js/dist/sql-wasm.wasm' })
  const schema = extractTemplate('SQL_LAB_SCHEMA', src)
  const seed = extractTemplate('SQL_LAB_SEED', src)
  const problems = parseProblems(extractArraySection(src))
  console.log('problems parsed:', problems.length)

  let pass = 0, fail = 0
  for (const p of problems) {
    const db = new SQL.Database()
    try {
      db.run(schema)
      db.run(seed)
      const res = db.exec(p.solution)
      const last = res[res.length - 1]
      if (!last || !last.columns || last.columns.length === 0) {
        console.log(`FAIL (no result) [${p.id}] ${p.title}`)
        fail++
      } else {
        pass++
        if (process.argv.includes('-v')) console.log(`ok [${p.id}] ${p.title} -> ${last.values.length} rows, cols: ${last.columns.join(',')}`)
      }
    } catch (e) {
      console.log(`ERROR [${p.id}] ${p.title}: ${e.message}`)
      fail++
    } finally {
      db.close()
    }
  }
  console.log(`\n${pass} passed, ${fail} failed of ${problems.length}`)

  // sanity check a few known answers
  const db = new SQL.Database()
  db.run(schema); db.run(seed)
  const q = (sql) => { const r = db.exec(sql); return r.length ? r[0].values : [] }
  console.log('\nsecond highest salary:', q('SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees)'))
  console.log('depts with no employees:', q('SELECT d.name FROM departments d LEFT JOIN employees e ON e.department_id = d.id WHERE e.id IS NULL'))
  console.log('employees without projects:', q('SELECT COUNT(*) FROM employees e LEFT JOIN employee_projects ep ON ep.employee_id = e.id WHERE ep.employee_id IS NULL').flat())
  console.log('emp counts per dept (incl 0):', q('SELECT d.name, COUNT(e.id) FROM departments d LEFT JOIN employees e ON e.department_id = d.id GROUP BY d.id'))
  console.log('distinct cities:', q('SELECT COUNT(DISTINCT city) FROM employees').flat())
}
main().catch((e) => { console.error(e); process.exit(1) })
