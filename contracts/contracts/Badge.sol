// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title Badge
 * @notice Claim achievement badges on-chain. Show off your on-chain history.
 */
contract Badge {
    event BadgeClaimed(address indexed claimer, uint256 indexed badgeId, string badgeName);

    struct BadgeType {
        uint256 id;
        string name;
        string description;
        string emoji;
        uint256 totalClaimed;
    }

    struct ClaimEntry {
        address claimer;
        uint256 badgeId;
        uint256 timestamp;
    }

    BadgeType[] public badgeTypes;
    ClaimEntry[] public claims;
    mapping(address => mapping(uint256 => bool)) public hasClaimed;
    mapping(address => uint256[]) public myBadges;
    uint256 public totalClaims;

    constructor() {
        // Pre-load some fun badges
        badgeTypes.push(BadgeType(0, "Early Adopter",   "One of the first on Arc Testnet", "star",    0));
        badgeTypes.push(BadgeType(1, "GM Champion",     "Said GM on-chain 10+ times",      "gm",      0));
        badgeTypes.push(BadgeType(2, "Arc Explorer",    "Explored the Arc ecosystem",       "explore", 0));
        badgeTypes.push(BadgeType(3, "DeFi Curious",    "Tried a DeFi app on Arc",          "defi",    0));
        badgeTypes.push(BadgeType(4, "Builder",         "Deployed a contract on Arc",       "build",   0));
        badgeTypes.push(BadgeType(5, "Community Hero",  "Supported 5+ pledges on Arc",      "hero",    0));
        badgeTypes.push(BadgeType(6, "NFT Minter",      "Minted an NFT on Arc",             "nft",     0));
        badgeTypes.push(BadgeType(7, "Voter",           "Voted in an on-chain poll",        "vote",    0));
    }

    function claimBadge(uint256 badgeId) external {
        require(badgeId < badgeTypes.length, "Badge not found");
        require(!hasClaimed[msg.sender][badgeId], "Already claimed");

        hasClaimed[msg.sender][badgeId] = true;
        badgeTypes[badgeId].totalClaimed++;
        myBadges[msg.sender].push(badgeId);
        totalClaims++;

        claims.push(ClaimEntry({
            claimer: msg.sender,
            badgeId: badgeId,
            timestamp: block.timestamp
        }));

        emit BadgeClaimed(msg.sender, badgeId, badgeTypes[badgeId].name);
    }

    function getAllBadges() external view returns (BadgeType[] memory) { return badgeTypes; }

    function getMyBadges(address user) external view returns (uint256[] memory) { return myBadges[user]; }

    function getRecentClaims(uint256 count) external view returns (ClaimEntry[] memory) {
        uint256 len = claims.length;
        uint256 start = len > count ? len - count : 0;
        ClaimEntry[] memory result = new ClaimEntry[](len - start);
        for (uint256 i = 0; i < result.length; i++) result[i] = claims[start + i];
        return result;
    }
}
