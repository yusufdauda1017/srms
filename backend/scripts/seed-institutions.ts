import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Check existing institutions
  const existing = await prisma.institution.findMany();
  console.log(`Found ${existing.length} existing institutions:`, existing.map(i => i.subdomain));

  // Add missing institutions
  const institutions = [
    {
      name: "GOMBE STATE UNIVERSITY",
      subdomain: "gsu",
      slug: "gsu",
      email: "UG20SCCS1017@GSU.EDU.NG",
      is_active: true,
    },
    {
      name: "FEDERAL UNIVERSITY KASHERE",
      subdomain: "fuk",
      slug: "fuk",
      email: "admin@fuk.edu.ng",
      is_active: true,
    },
    {
      name: "ABUBAKAR TAFAWA BALEWA UNIVERSITY",
      subdomain: "atbu",
      slug: "atbu",
      email: "admin@atbu.edu.ng",
      is_active: true,
    },
  ];

  for (const inst of institutions) {
    const exists = await prisma.institution.findUnique({
      where: { subdomain: inst.subdomain },
    });

    if (!exists) {
      await prisma.institution.create({
        data: {
          ...inst,
          website_url: null,
        },
      });
      console.log(`✓ Created: ${inst.name}`);
    } else {
      console.log(`✓ Already exists: ${inst.name}`);
    }
  }

  console.log("\nAll institutions synced!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
