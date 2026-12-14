import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_SUPER_ADMIN_PASSWORD?.trim();
  const fullName =
    process.env.SEED_SUPER_ADMIN_NAME?.trim() || 'Durozen Super Admin';

  if (!email || !password) {
    console.log(
      '[seed] SEED_SUPER_ADMIN_EMAIL or SEED_SUPER_ADMIN_PASSWORD not set; skipping.',
    );
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {
      full_name: fullName,
      password_hash: passwordHash,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      password_reset_required: false,
      store_id: null,
    },
    create: {
      email,
      full_name: fullName,
      password_hash: passwordHash,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      password_reset_required: false,
      store_id: null,
    },
  });

  console.log(`[seed] Super Admin ready: ${email}`);
}

main()
  .catch((err) => {
    console.error('[seed] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
