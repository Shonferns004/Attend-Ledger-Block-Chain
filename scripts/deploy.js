import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import hre from "hardhat";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const { ethers } = await hre.network.connect();

  const Attendance = await ethers.getContractFactory("Attendance");
  const attendance = await Attendance.deploy();

  await attendance.waitForDeployment();

  const address = await attendance.getAddress();

  console.log("====================================");
  console.log("Network:", hre.network.name);
  console.log("Contract deployed at:", address);
  console.log("====================================");

  const outputPath = path.join(__dirname, "..", "deployment.json");
  fs.writeFileSync(
    outputPath,
    JSON.stringify(
      {
        network: hre.network.name,
        contract: "Attendance",
        address,
      },
      null,
      2,
    ),
  );

  console.log("Saved deployment details to:", outputPath);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
