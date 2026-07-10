import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('admin123', 10);
  const instructorPassword = await bcrypt.hash('instructor123', 10);
  const studentPassword = await bcrypt.hash('student123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@educast.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@educast.com',
      password: adminPassword,
      role: 'ADMIN'
    }
  });

  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@educast.com' },
    update: {},
    create: {
      name: 'John Instructor',
      email: 'instructor@educast.com',
      password: instructorPassword,
      role: 'INSTRUCTOR'
    }
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@educast.com' },
    update: {},
    create: {
      name: 'Jane Student',
      email: 'student@educast.com',
      password: studentPassword,
      role: 'STUDENT',
      uniqueId: 'STU001'
    }
  });

  console.log('Users created:', { admin: admin.id, instructor: instructor.id, student: student.id });

  const seminar = await prisma.seminar.create({
    data: {
      title: 'Introduction to JavaScript',
      courseName: 'JavaScript Basics',
      youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      date: new Date(),
      startTime: new Date(),
      endTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
      status: 'LIVE',
      instructorId: instructor.id
    }
  });

  const topics = [
    { title: 'Variables', displayOrder: 1 },
    { title: 'Data Types', displayOrder: 2 },
    { title: 'Loops', displayOrder: 3 },
    { title: 'Functions', displayOrder: 4 },
    { title: 'Classes', displayOrder: 5 }
  ];

  for (const topic of topics) {
    await prisma.topic.create({
      data: {
        ...topic,
        seminarId: seminar.id
      }
    });
  }

  console.log('Seminar and topics created:', seminar.id);

  console.log('Seeding completed!');
  console.log('\nTest Credentials:');
  console.log('Admin: admin@educast.com / admin123');
  console.log('Instructor: instructor@educast.com / instructor123');
  console.log('Student: student@educast.com / student123 (or uniqueId: STU001)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
