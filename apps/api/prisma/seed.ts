import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

const BCRYPT_ROUNDS = 12;

const OPERATOR_ADMIN_EMAIL = 'admin@filnurse.com';
const OPERATOR_ADMIN_PASSWORD = 'FilNurse2024!';

// Demo-Datensätze, damit der Operator-Admin nach dem Seed sofort etwas
// sieht (Schritt 0) — rein illustrativ, kein produktiver Datenbestand
// (siehe CLAUDE.md "keine produktiven Nutzerdaten in dieser Umgebung").
const DEMO_AGENCIES = [
  {
    name: 'Manila Care Partners',
    country: 'Philippines',
    adminEmail: 'demo-agency1@filnurse.com',
    adminPassword: 'DemoAgency123!',
    candidates: [
      { firstName: 'Maria', lastName: 'Reyes', qualification: 'RN', yearsExperience: 6, languageLevel: 'B2' as const },
      { firstName: 'Joshua', lastName: 'Cruz', qualification: 'RN', yearsExperience: 3, languageLevel: 'B1' as const },
      { firstName: 'Angelica', lastName: 'Santos', qualification: 'RN', yearsExperience: 8, languageLevel: 'C1' as const },
    ],
  },
  {
    name: 'Cebu Nurses Network',
    country: 'Philippines',
    adminEmail: 'demo-agency2@filnurse.com',
    adminPassword: 'DemoAgency123!',
    candidates: [
      { firstName: 'Ramon', lastName: 'Villanueva', qualification: 'RN', yearsExperience: 4, languageLevel: 'B1' as const },
      { firstName: 'Carmela', lastName: 'Dizon', qualification: 'RN', yearsExperience: 5, languageLevel: 'B2' as const },
      { firstName: 'Patricia', lastName: 'Aquino', qualification: 'RN', yearsExperience: 2, languageLevel: 'A2' as const },
    ],
  },
];

const DEMO_HOSPITALS = [
  {
    name: 'Universitätsklinikum Berlin Mitte',
    adminEmail: 'demo-hospital1@filnurse.com',
    adminPassword: 'DemoHospital123!',
    city: 'Berlin',
    federalState: 'BERLIN' as const,
    contactName: 'Dr. Anna Hoffmann',
    contactPhone: '030 1234567',
  },
  {
    name: 'Klinikum München Süd',
    adminEmail: 'demo-hospital2@filnurse.com',
    adminPassword: 'DemoHospital123!',
    city: 'München',
    federalState: 'BAYERN' as const,
    contactName: 'Dr. Markus Bauer',
    contactPhone: '089 7654321',
  },
];

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  const operatorPasswordHash = await bcrypt.hash(
    OPERATOR_ADMIN_PASSWORD,
    BCRYPT_ROUNDS,
  );
  await prisma.user.upsert({
    where: { email: OPERATOR_ADMIN_EMAIL },
    update: {},
    create: {
      email: OPERATOR_ADMIN_EMAIL,
      passwordHash: operatorPasswordHash,
      role: 'OPERATOR',
      emailVerified: true,
    },
  });
  console.log(`Seeded Operator-Admin: ${OPERATOR_ADMIN_EMAIL}`);

  for (const demoAgency of DEMO_AGENCIES) {
    const existing = await prisma.user.findUnique({
      where: { email: demoAgency.adminEmail },
    });
    if (existing) {
      console.log(`Agentur bereits vorhanden, übersprungen: ${demoAgency.name}`);
      continue;
    }

    const passwordHash = await bcrypt.hash(
      demoAgency.adminPassword,
      BCRYPT_ROUNDS,
    );
    const agency = await prisma.agency.create({
      data: {
        name: demoAgency.name,
        country: demoAgency.country,
        status: 'active',
        specializations: ['Intensivpflege', 'Altenpflege'],
        teamSize: 8,
        users: {
          create: {
            email: demoAgency.adminEmail,
            passwordHash,
            role: 'AGENCY_ADMIN',
            emailVerified: true,
          },
        },
      },
    });

    for (const candidate of demoAgency.candidates) {
      const nurseProfile = await prisma.nurseProfile.create({
        data: { agencyId: agency.id, ...candidate },
      });
      // Genau ein Case pro Agentur reicht für die Demo-Übersicht.
      if (candidate === demoAgency.candidates[0]) {
        await prisma.case.create({
          data: { nurseProfileId: nurseProfile.id, agencyId: agency.id },
        });
      }
    }

    console.log(
      `Seeded Demo-Agentur: ${demoAgency.name} (${demoAgency.adminEmail} / ${demoAgency.adminPassword})`,
    );
  }

  const hospitalProfiles: { id: string; name: string }[] = [];
  for (const demoHospital of DEMO_HOSPITALS) {
    const existing = await prisma.user.findUnique({
      where: { email: demoHospital.adminEmail },
    });
    if (existing) {
      const profile = await prisma.hospitalProfile.findUnique({
        where: { userId: existing.id },
      });
      if (profile) hospitalProfiles.push(profile);
      console.log(`Klinik bereits vorhanden, übersprungen: ${demoHospital.name}`);
      continue;
    }

    const passwordHash = await bcrypt.hash(
      demoHospital.adminPassword,
      BCRYPT_ROUNDS,
    );
    const user = await prisma.user.create({
      data: {
        email: demoHospital.adminEmail,
        passwordHash,
        role: 'HOSPITAL_ADMIN',
        emailVerified: true,
      },
    });
    const profile = await prisma.hospitalProfile.create({
      data: {
        userId: user.id,
        name: demoHospital.name,
        city: demoHospital.city,
        federalState: demoHospital.federalState,
        contactName: demoHospital.contactName,
        contactPhone: demoHospital.contactPhone,
        departmentTypes: ['Intensivstation'],
      },
    });
    hospitalProfiles.push(profile);
    console.log(
      `Seeded Demo-Klinik: ${demoHospital.name} (${demoHospital.adminEmail} / ${demoHospital.adminPassword})`,
    );
  }

  if (hospitalProfiles[0]) {
    const existingInquiry = await prisma.hospitalInquiry.findFirst({
      where: { hospitalProfileId: hospitalProfiles[0].id },
    });
    if (!existingInquiry) {
      const firstAgency = await prisma.agency.findFirst({
        orderBy: { createdAt: 'asc' },
      });
      if (firstAgency) {
        await prisma.hospitalInquiry.create({
          data: {
            hospitalProfileId: hospitalProfiles[0].id,
            agencyId: firstAgency.id,
            message:
              'Wir suchen kurzfristig zwei examinierte Pflegekräfte für unsere Intensivstation.',
            specialty: 'Intensivpflege',
            urgency: 'high',
          },
        });
        console.log('Seeded Demo-Anfrage: Klinik → Agentur');
      }
    }
  }

  console.log(`\nAdmin-Login: ${OPERATOR_ADMIN_EMAIL} / ${OPERATOR_ADMIN_PASSWORD}`);
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
