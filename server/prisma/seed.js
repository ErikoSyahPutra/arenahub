require('dotenv').config();

const bcrypt = require('bcryptjs');
const prisma = require('../src/utils/prisma');

const main = async () => {
  const email = process.env.MEGA_ADMIN_EMAIL || 'admin@sewatempat.local';
  const password = process.env.MEGA_ADMIN_PASSWORD || 'admin123456';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Mega Admin already exists: ${email}`);
    return;
  }

  await prisma.user.create({
    data: {
      name: 'Mega Admin',
      email,
      password: await bcrypt.hash(password, 12),
      role: 'MEGA_ADMIN',
    },
  });

  console.log(`Mega Admin created: ${email}`);
  console.log(`Default password: ${password}`);
};

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
