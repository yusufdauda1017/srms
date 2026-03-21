import "dotenv/config";
import { prisma } from "./src/config/database";
import fs from "fs";
import path from "path";

async function checkLogos() {
  console.log("=".repeat(60));
  console.log("CHECKING DATABASE vs FILESYSTEM LOGOS");
  console.log("=".repeat(60));

  // Get all institutions from database
  const institutions = await prisma.institution.findMany({
    select: {
      id: true,
      name: true,
      subdomain: true,
      logo_url: true,
    },
  });

  console.log("\n📊 INSTITUTIONS IN DATABASE:");
  console.log("-".repeat(60));
  institutions.forEach((inst, idx) => {
    console.log(`${idx + 1}. ${inst.name} (${inst.subdomain})`);
    console.log(`   Logo URL: ${inst.logo_url || "❌ NOT SET"}`);
  });

  // Get actual files in uploads folder
  const uploadsDir = path.join(process.cwd(), "public", "uploads", "logos");
  const files = fs.existsSync(uploadsDir) ? fs.readdirSync(uploadsDir) : [];

  console.log("\n📁 FILES IN UPLOADS FOLDER:");
  console.log("-".repeat(60));
  files.forEach((file, idx) => {
    const size = fs.statSync(path.join(uploadsDir, file)).size;
    console.log(`${idx + 1}. ${file} (${(size / 1024).toFixed(2)} KB)`);
  });

  // Check for mismatches
  console.log("\n🔍 VERIFICATION:");
  console.log("-".repeat(60));

  let hasIssues = false;

  // Check database references to files that don't exist
  institutions.forEach((inst) => {
    if (inst.logo_url) {
      const filename = path.basename(inst.logo_url);
      if (!files.includes(filename)) {
        console.log(`❌ DATABASE REFERENCES MISSING FILE: ${inst.name}`);
        console.log(`   Referenced: ${inst.logo_url}`);
        console.log(`   File exists: NO`);
        hasIssues = true;
      } else {
        console.log(`✅ ${inst.name} - Logo file exists: ${filename}`);
      }
    } else {
      console.log(`⚠️  ${inst.name} - No logo URL set in database`);
    }
  });

  if (!hasIssues && institutions.some((i) => i.logo_url)) {
    console.log("\n✅ All database references point to existing files!");
  }

  console.log("\n" + "=".repeat(60));
  await prisma.$disconnect();
  process.exit(0);
}

checkLogos().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
