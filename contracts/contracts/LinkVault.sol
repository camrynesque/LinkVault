// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract LinkVault {
    struct Link {
        address saver;
        string url;
        string title;
        string note;
        string tag;
        bool isPublic;
        uint256 savedAt;
    }

    Link[] public links;
    mapping(address => uint256[]) private myLinks;

    function save(string calldata url, string calldata title, string calldata note, string calldata tag, bool isPublic) external returns (uint256) {
        uint256 id = links.length;
        links.push(Link(msg.sender, url, title, note, tag, isPublic, block.timestamp));
        myLinks[msg.sender].push(id);
        return id;
    }

    function getMyLinks() external view returns (uint256[] memory) { return myLinks[msg.sender]; }
    function getLink(uint256 id) external view returns (Link memory) { return links[id]; }

    function getPublicRecent(uint256 count) external view returns (Link[] memory) {
        uint256 total = links.length;
        uint256 found = 0;
        for (uint256 i = 0; i < total; i++) if (links[i].isPublic) found++;
        uint256 n = found < count ? found : count;
        Link[] memory result = new Link[](n);
        uint256 idx = 0;
        for (uint256 i = total; i > 0 && idx < n; i--) {
            if (links[i-1].isPublic) result[idx++] = links[i-1];
        }
        return result;
    }

    function totalLinks() external view returns (uint256) { return links.length; }
}
