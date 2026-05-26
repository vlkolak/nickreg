// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract NickReg {
    struct Entry { address owner; string name; string data; uint256 createdAt; }
    mapping(uint256 => Entry) public entries;
    mapping(address => uint256[]) private myEntries;
    uint256 public totalEntries;
    event Registered(uint256 indexed id, address indexed owner, string name);
    function register(string calldata name, string calldata data) external returns (uint256 id) {
        id = totalEntries++;
        entries[id] = Entry(msg.sender, name, data, block.timestamp);
        myEntries[msg.sender].push(id);
        emit Registered(id, msg.sender, name);
    }
    function getEntry(uint256 id) external view returns (address owner, string memory name, string memory data, uint256 createdAt) {
        Entry storage e = entries[id];
        return (e.owner, e.name, e.data, e.createdAt);
    }
    function getMyEntries() external view returns (uint256[] memory) { return myEntries[msg.sender]; }
}
