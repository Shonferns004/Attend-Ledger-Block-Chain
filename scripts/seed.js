import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.connect();
  const contractAddress = process.env.CONTRACT_ADDRESS;

  if (!contractAddress) {
    throw new Error("Missing CONTRACT_ADDRESS in environment for seeding subjects");
  }

  const contract = await ethers.getContractAt("Attendance", contractAddress);
  const subjects = [1, 2, 3, 4];

  for (const subjectId of subjects) {
    try {
      const tx = await contract.createSubject(subjectId);
      await tx.wait();
      console.log(`Created subject ${subjectId}`);
    } catch (error) {
      const message = error?.shortMessage || error?.message || "";

      if (String(message).toLowerCase().includes("subject already exists")) {
        console.log(`Subject ${subjectId} already exists, skipping`);
        continue;
      }

      throw error;
    }
  }

  console.log("Subjects seeded");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
