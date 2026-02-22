// SPDX-License-Identifier: MIT
pragma solidity >=0.8.2 <0.9.0;

contract Forum {

    struct Post {
        string message;
        address author;
        uint timestamp;
        uint likes;
    }

    Post[] public posts;

    // Лайки храним отдельно
    mapping(uint => mapping(address => bool)) public postLikedBy;

    address public owner;

    event PostCreated(uint indexed idx, address indexed author, uint timestamp);
    event PostDeleted(uint indexed idx, address indexed author);
    event PostLiked(uint indexed idx, address indexed liker, bool liked);

    constructor() {
        owner = msg.sender;
    }

    modifier only_owner() {
        require(owner == msg.sender, "Not owner");
        _;
    }

    modifier only_author(uint idx) {
        require(idx < posts.length, "Post not found");
        require(posts[idx].author == msg.sender, "Not author");
        _;
    }

    function create_post(string memory message) external {
        posts.push(Post({
            message: message,
            author: msg.sender,
            timestamp: block.timestamp,
            likes: 0
        }));

        emit PostCreated(posts.length - 1, msg.sender, block.timestamp);
    }

    function delete_post(uint idx) external only_author(idx) {
        Post memory deletedPost = posts[idx];

        // Сдвигаем последний элемент на место удаляемого
        posts[idx] = posts[posts.length - 1];
        posts.pop();

        emit PostDeleted(idx, deletedPost.author);
    }

    function like_post(uint idx) external {
        require(idx < posts.length, "Post not found");

        if (postLikedBy[idx][msg.sender]) {
            postLikedBy[idx][msg.sender] = false;
            posts[idx].likes--;
            emit PostLiked(idx, msg.sender, false);
        } else {
            postLikedBy[idx][msg.sender] = true;
            posts[idx].likes++;
            emit PostLiked(idx, msg.sender, true);
        }
    }

    function get_post(uint idx) external view returns (string memory, address, uint, uint) {
        require(idx < posts.length, "Post not found");
        Post storage p = posts[idx];
        return (p.message, p.author, p.timestamp, p.likes);
    }

    function get_posts() external view returns (string[] memory, address[] memory, uint[] memory, uint[] memory) {
        uint len = posts.length;
        string[] memory messages = new string[](len);
        address[] memory authors = new address[](len);
        uint[] memory timestamps = new uint[](len);
        uint[] memory likes = new uint[](len);

        for (uint i = 0; i < len; i++) {
            messages[i] = posts[i].message;
            authors[i] = posts[i].author;
            timestamps[i] = posts[i].timestamp;
            likes[i] = posts[i].likes;
        }

        return (messages, authors, timestamps, likes);
    }

    function clear_posts() external only_owner {
        delete posts;
    }
}