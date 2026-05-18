import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const TRAITS = [
  { type: "Background", values: ["Red", "Blue", "Green", "Purple", "Gold"] },
  { type: "Eyes", values: ["Normal", "Laser", "Sleepy", "Wink"] },
  { type: "Mouth", values: ["Smile", "Frown", "Open", "Grin"] },
  { type: "Hat", values: ["None", "Cap", "Crown", "Beanie"] },
];

function randomTrait(type: string, values: string[]) {
  return values[Math.floor(Math.random() * values.length)];
}

async function main() {
  console.log("Seeding database with 20 mock tokens...");

  await prisma.collectionStat.upsert({
    where: { id: 1 },
    create: { id: 1, totalSupply: 0 },
    update: {},
  });

  for (let i = 1; i <= 20; i++) {
    const tokenId = `TOKEN_${String(i).padStart(4, "0")}`;
    const traits = TRAITS.map((t) => ({
      traitType: t.type,
      traitValue: randomTrait(t.type, t.values),
    }));

    await prisma.token.upsert({
      where: { tokenId },
      create: {
        tokenId,
        contractId: process.env.CONTRACT_ID ?? "SEED_CONTRACT",
        owner: `G${Math.random().toString(36).slice(2, 58).toUpperCase()}`,
        mintedAt: new Date(Date.now() - i * 60_000),
        metadata: { name: `NFT #${i}`, image: `https://placeholder.com/${i}.png` },
        traits: { create: traits },
      },
      update: {},
    });
  }

  // Compute trait stats
  const allTraits = await prisma.trait.findMany();
  const totalSupply = await prisma.token.count();
  const counts: Record<string, number> = {};

  for (const t of allTraits) {
    const key = `${t.traitType}::${t.traitValue}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }

  for (const [key, count] of Object.entries(counts)) {
    const [traitType, traitValue] = key.split("::");
    await prisma.traitStat.upsert({
      where: { traitType_traitValue: { traitType, traitValue } },
      create: { traitType, traitValue, count, frequency: count / totalSupply },
      update: { count, frequency: count / totalSupply },
    });
  }

  await prisma.collectionStat.update({
    where: { id: 1 },
    data: { totalSupply, lastMintAt: new Date() },
  });

  console.log(`Seeded ${totalSupply} tokens.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
