import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Attendance", function () {
  it("tracks the deployer as the owner", async function () {
    const attendance: any = await ethers.deployContract("Attendance");
    const [owner] = await ethers.getSigners();

    expect(await attendance.owner()).to.equal(owner.address);
  });

  it("creates a subject and session", async function () {
    const attendance: any = await ethers.deployContract("Attendance");

    await (await attendance.createSubject(3n)).wait();
    await (await attendance.createSession(3n, 1001n)).wait();

    expect(await attendance.subjectExists(3n)).to.equal(true);
    expect(await attendance.sessionExists(3n, 1001n)).to.equal(true);

    const sessions = await attendance.getSessions(3n);
    expect(sessions.map((item: bigint) => item.toString())).to.deep.equal(["1001"]);
  });

  it("marks attendance once per student", async function () {
    const attendance: any = await ethers.deployContract("Attendance");
    const [student] = await ethers.getSigners();

    await (await attendance.createSubject(3n)).wait();
    await (await attendance.createSession(3n, 1002n)).wait();
    await (await attendance.mark(student.address, 3n, 1002n, ethers.ZeroHash)).wait();

    expect(await attendance.hasAttended(3n, 1002n, student.address)).to.equal(true);
    expect(await attendance.getAttendanceCount(3n, 1002n)).to.equal(1n);
  });

  it("rejects non-owner writes", async function () {
    const attendance: any = await ethers.deployContract("Attendance");
    const [, other] = await ethers.getSigners();

    try {
      await attendance.connect(other).createSubject(5n);
      expect.fail("Expected transaction to revert");
    } catch (error: any) {
      expect(error.message).to.include("OnlyOwner");
    }
  });
});
