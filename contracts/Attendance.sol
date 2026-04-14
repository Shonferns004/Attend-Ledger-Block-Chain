// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/*
    Multi-subject blockchain attendance system

    subjectId -> sessionId -> students

    - One wallet = one student identity
    - Each subject has multiple sessions
    - Each session stores attending students
    - A student can only be marked once per session
*/

contract Attendance {
    address public immutable owner;

    mapping(uint256 => mapping(uint256 => mapping(address => bool))) public isMarked;
    mapping(uint256 => mapping(uint256 => address[])) private sessionStudents;
    mapping(uint256 => mapping(uint256 => bool)) public sessionExists;
    mapping(uint256 => uint256[]) private subjectSessions;
    uint256[] private allSubjects;
    mapping(uint256 => bool) public subjectExists;

    event SubjectCreated(uint256 subjectId);
    event SessionCreated(uint256 subjectId, uint256 sessionId);
    event AttendanceMarked(uint256 subjectId, uint256 sessionId, address student);

    error OnlyOwner();
    error InvalidAddress();

    modifier onlyOwner() {
        if (msg.sender != owner) {
            revert OnlyOwner();
        }
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function createSubject(uint256 subjectId) external onlyOwner {
        require(!subjectExists[subjectId], "Subject already exists");

        subjectExists[subjectId] = true;
        allSubjects.push(subjectId);

        emit SubjectCreated(subjectId);
    }

    function createSession(uint256 subjectId, uint256 sessionId) external onlyOwner {
        require(subjectExists[subjectId], "Subject not created");
        require(!sessionExists[subjectId][sessionId], "Session already exists");

        sessionExists[subjectId][sessionId] = true;
        subjectSessions[subjectId].push(sessionId);

        emit SessionCreated(subjectId, sessionId);
    }

    function mark(
        address student,
        uint256 subjectId,
        uint256 sessionId,
        bytes32 /* proof */
    ) external onlyOwner {
        if (student == address(0)) {
            revert InvalidAddress();
        }

        require(subjectExists[subjectId], "Invalid subject");
        require(sessionExists[subjectId][sessionId], "Session not created");
        require(!isMarked[subjectId][sessionId][student], "Already marked");

        isMarked[subjectId][sessionId][student] = true;
        sessionStudents[subjectId][sessionId].push(student);

        emit AttendanceMarked(subjectId, sessionId, student);
    }

    function getStudents(
        uint256 subjectId,
        uint256 sessionId
    ) external view returns (address[] memory) {
        return sessionStudents[subjectId][sessionId];
    }

    function hasAttended(
        uint256 subjectId,
        uint256 sessionId,
        address student
    ) external view returns (bool) {
        return isMarked[subjectId][sessionId][student];
    }

    function getSessions(uint256 subjectId) external view returns (uint256[] memory) {
        return subjectSessions[subjectId];
    }

    function getAllSubjects() external view returns (uint256[] memory) {
        return allSubjects;
    }

    function getAttendanceCount(
        uint256 subjectId,
        uint256 sessionId
    ) external view returns (uint256) {
        return sessionStudents[subjectId][sessionId].length;
    }
}
