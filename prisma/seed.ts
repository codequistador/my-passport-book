import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@passportbook.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@passportbook.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 12)
  
  const user = await prisma.user.upsert({
    where: { email: 'user@passportbook.com' },
    update: {},
    create: {
      name: 'Regular User',
      email: 'user@passportbook.com',
      password: userPassword,
      role: 'USER',
    },
  })

  console.log('Created users:', { admin: admin.email, user: user.email })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
