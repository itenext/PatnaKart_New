
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing from backend .env");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const categories = [
  {
    name: "GI TAG BIHAR",
    slug: "gi-tag-bihar",
    description: "Explore authentic GI-tagged products originating from Bihar.",
    sortOrder: 1,
  },
  {
    name: "TASTE OF BIHAR",
    slug: "taste-of-bihar",
    description: "Discover traditional foods, flavours and culinary products of Bihar.",
    sortOrder: 2,
  },
  {
    name: "ART OF BIHAR",
    slug: "art-of-bihar",
    description: "Discover Bihar's traditional handicrafts, art and cultural creations.",
    sortOrder: 3,
  },
  {
    name: "ORGANIC BIHAR",
    slug: "organic-bihar",
    description: "Explore organic and naturally produced products from Bihar.",
    sortOrder: 4,
  },
  {
    name: "ODOP BIHAR",
    slug: "odop-bihar",
    description: "Discover products representing Bihar's One District One Product initiative.",
    sortOrder: 5,
  },
  {
    name: "NAVISHA NATURALS",
    slug: "navisha-naturals",
    description: "Explore natural products from the Navisha Naturals collection.",
    sortOrder: 6,
  },
];

async function main() {
  console.log("Starting PatnaKart category seeding...");

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        sortOrder: category.sortOrder,
        isActive: true,
      },
      create: {
        ...category,
        isActive: true,
      },
    });

    console.log(`Category ready: ${category.name}`);
  }

  console.log("All six PatnaKart categories are ready.");
}

main()
  .catch((error) => {
    console.error("Category seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
