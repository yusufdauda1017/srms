import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding subscription plans...");

  const plans = [
    {
      plan_name: "free",
      max_users: 5,
      max_students: 100,
      max_courses: 10,
      max_storage_gb: 5,
      monthly_price: 0,
      annual_price: 0,
      is_active: true,
      features: {
        basic_features: true,
        api_access: false,
        custom_domain: false,
        advanced_analytics: false,
      },
    },
    {
      plan_name: "standard",
      max_users: 50,
      max_students: 1000,
      max_courses: 50,
      max_storage_gb: 50,
      monthly_price: 99,
      annual_price: 990,
      is_active: true,
      features: {
        basic_features: true,
        api_access: true,
        custom_domain: true,
        advanced_analytics: false,
      },
    },
    {
      plan_name: "professional",
      max_users: 200,
      max_students: 5000,
      max_courses: 200,
      max_storage_gb: 200,
      monthly_price: 299,
      annual_price: 2990,
      is_active: true,
      features: {
        basic_features: true,
        api_access: true,
        custom_domain: true,
        advanced_analytics: true,
        sso: true,
      },
    },
    {
      plan_name: "enterprise",
      max_users: 1000,
      max_students: 50000,
      max_courses: 1000,
      max_storage_gb: 1000,
      monthly_price: 999,
      annual_price: 9990,
      is_active: true,
      features: {
        basic_features: true,
        api_access: true,
        custom_domain: true,
        advanced_analytics: true,
        sso: true,
        dedicated_support: true,
      },
    },
  ];

  for (const plan of plans) {
    const existing = await prisma.subscription.findFirst({
      where: { plan_name: plan.plan_name },
    });

    if (!existing) {
      await prisma.subscription.create({
        data: plan,
      });
      console.log(`✓ Created subscription plan: ${plan.plan_name}`);
    } else {
      console.log(`✓ Subscription plan already exists: ${plan.plan_name}`);
    }
  }

  console.log("✓ Subscription seeding complete!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e: Error) => {
    console.error("Error seeding subscriptions:", e.message);
    await prisma.$disconnect();
  });
