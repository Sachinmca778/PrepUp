// Reset QA Browser test-user password for browser reproduction test
const { PrismaClient } = require('@prisma/client')
const crypto = require('crypto')

const p = new PrismaClient()

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

;(async () => {
  await p.user.update({
    where: { email: 'qa.browser@prepup.dev' },
    data: { passwordHash: hashPassword('QaTest#2026') },
  })
  console.log('QA Browser password reset to QaTest#2026')
  await p.$disconnect()
})()
