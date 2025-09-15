// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title QueueManager
 * @dev Smart contract to manage booking queues for railway tickets
 * Users join queues and wait their turn to book tickets in a fair manner
 */
contract QueueManager is ReentrancyGuard, Ownable {
    
    // Struct to represent a queue entry
    struct QueueEntry {
        address user;
        uint256 timestamp;
        uint256 trainId;
        bool isActive;
        uint256 position;
    }
    
    // Struct to represent queue information for a specific train
    struct TrainQueue {
        uint256 trainId;
        uint256 currentTurn;
        uint256 totalInQueue;
        uint256 bookingTimeWindow; // Time window in seconds for booking
        mapping(uint256 => QueueEntry) entries; // position => QueueEntry
        mapping(address => uint256) userToPosition; // user => position
    }
    
    // Events
    event JoinedQueue(address indexed user, uint256 indexed trainId, uint256 position, uint256 timestamp);
    event LeftQueue(address indexed user, uint256 indexed trainId, uint256 position);
    event TurnStarted(address indexed user, uint256 indexed trainId, uint256 position, uint256 expiry);
    event TurnCompleted(address indexed user, uint256 indexed trainId, uint256 position, bool successful);
    event BookingWindowUpdated(uint256 indexed trainId, uint256 newWindow);
    
    // State variables
    mapping(uint256 => TrainQueue) public trainQueues;
    mapping(address => mapping(uint256 => bool)) public userInQueue;
    mapping(address => uint256) public userCurrentTurn; // For tracking if user has active turn
    
    uint256 public defaultBookingWindow = 60; // 1 minute default
    uint256 public maxQueueSize = 1000; // Maximum queue size per train
    
    modifier onlyActiveUser(uint256 trainId) {
        require(userInQueue[msg.sender][trainId], "User not in queue");
        require(userCurrentTurn[msg.sender] == trainId, "Not your turn");
        _;
    }
    
    modifier validTrainId(uint256 trainId) {
        require(trainId > 0, "Invalid train ID");
        _;
    }
    
    /**
     * @dev Join the queue for a specific train
     * @param trainId ID of the train to book ticket for
     */
    function joinQueue(uint256 trainId) external validTrainId(trainId) nonReentrant {
        require(!userInQueue[msg.sender][trainId], "User already in queue for this train");
        require(userCurrentTurn[msg.sender] == 0, "User has active turn for another train");
        
        TrainQueue storage queue = trainQueues[trainId];
        
        // Initialize train queue if it doesn't exist
        if (queue.trainId == 0) {
            queue.trainId = trainId;
            queue.currentTurn = 1;
            queue.bookingTimeWindow = defaultBookingWindow;
        }
        
        require(queue.totalInQueue < maxQueueSize, "Queue is full");
        
        uint256 position = queue.totalInQueue + 1;
        
        // Create queue entry
        QueueEntry memory entry = QueueEntry({
            user: msg.sender,
            timestamp: block.timestamp,
            trainId: trainId,
            isActive: true,
            position: position
        });
        
        // Add to queue
        queue.entries[position] = entry;
        queue.userToPosition[msg.sender] = position;
        queue.totalInQueue = position;
        
        // Mark user as in queue
        userInQueue[msg.sender][trainId] = true;
        
        emit JoinedQueue(msg.sender, trainId, position, block.timestamp);
    }
    
    /**
     * @dev Leave the queue for a specific train
     * @param trainId ID of the train queue to leave
     */
    function leaveQueue(uint256 trainId) external validTrainId(trainId) nonReentrant {
        require(userInQueue[msg.sender][trainId], "User not in queue");
        require(userCurrentTurn[msg.sender] != trainId, "Cannot leave during your turn");
        
        TrainQueue storage queue = trainQueues[trainId];
        uint256 position = queue.userToPosition[msg.sender];
        
        require(queue.entries[position].isActive, "Entry not active");
        
        // Deactivate entry
        queue.entries[position].isActive = false;
        
        // Remove user mappings
        delete queue.userToPosition[msg.sender];
        userInQueue[msg.sender][trainId] = false;
        
        emit LeftQueue(msg.sender, trainId, position);
    }
    
    /**
     * @dev Start booking turn for the next user in queue
     * @param trainId ID of the train
     */
    function startNextTurn(uint256 trainId) external validTrainId(trainId) {
        TrainQueue storage queue = trainQueues[trainId];
        require(queue.totalInQueue > 0, "Queue is empty");
        
        // Find next active user in queue
        uint256 currentPosition = queue.currentTurn;
        address nextUser = address(0);
        
        while (currentPosition <= queue.totalInQueue && nextUser == address(0)) {
            QueueEntry storage entry = queue.entries[currentPosition];
            if (entry.isActive) {
                nextUser = entry.user;
                break;
            }
            currentPosition++;
        }
        
        require(nextUser != address(0), "No active users in queue");
        
        // Update current turn
        queue.currentTurn = currentPosition;
        userCurrentTurn[nextUser] = trainId;
        
        uint256 expiryTime = block.timestamp + queue.bookingTimeWindow;
        
        emit TurnStarted(nextUser, trainId, currentPosition, expiryTime);
    }
    
    /**
     * @dev Complete booking turn (called by booking contract)
     * @param user Address of the user completing booking
     * @param trainId ID of the train
     * @param successful Whether booking was successful
     */
    function completeTurn(address user, uint256 trainId, bool successful) external {
        // In production, this should be restricted to the booking contract
        require(userCurrentTurn[user] == trainId, "User doesn't have active turn");
        
        TrainQueue storage queue = trainQueues[trainId];
        uint256 position = queue.userToPosition[user];
        
        // Remove user from queue
        queue.entries[position].isActive = false;
        delete queue.userToPosition[user];
        userInQueue[user][trainId] = false;
        userCurrentTurn[user] = 0;
        
        emit TurnCompleted(user, trainId, position, successful);
    }
    
    /**
     * @dev Get queue position for a user
     * @param user Address of the user
     * @param trainId ID of the train
     * @return position Position in queue (0 if not in queue)
     */
    function getQueuePosition(address user, uint256 trainId) external view returns (uint256) {
        if (!userInQueue[user][trainId]) {
            return 0;
        }
        return trainQueues[trainId].userToPosition[user];
    }
    
    /**
     * @dev Get queue information for a train
     * @param trainId ID of the train
     * @return currentTurn Current turn position
     * @return totalInQueue Total number in queue
     * @return bookingWindow Booking time window in seconds
     */
    function getQueueInfo(uint256 trainId) external view returns (
        uint256 currentTurn,
        uint256 totalInQueue,
        uint256 bookingWindow
    ) {
        TrainQueue storage queue = trainQueues[trainId];
        return (queue.currentTurn, queue.totalInQueue, queue.bookingTimeWindow);
    }
    
    /**
     * @dev Get number of people ahead in queue
     * @param user Address of the user
     * @param trainId ID of the train
     * @return count Number of active users ahead in queue
     */
    function getPeopleAhead(address user, uint256 trainId) external view returns (uint256 count) {
        if (!userInQueue[user][trainId]) {
            return 0;
        }
        
        TrainQueue storage queue = trainQueues[trainId];
        uint256 userPosition = queue.userToPosition[user];
        uint256 currentTurn = queue.currentTurn;
        
        for (uint256 i = currentTurn; i < userPosition; i++) {
            if (queue.entries[i].isActive) {
                count++;
            }
        }
        
        return count;
    }
    
    /**
     * @dev Check if it's user's turn to book
     * @param user Address of the user
     * @param trainId ID of the train
     * @return isYourTurn Whether it's the user's turn
     */
    function isUserTurn(address user, uint256 trainId) external view returns (bool) {
        if (!userInQueue[user][trainId]) {
            return false;
        }
        
        TrainQueue storage queue = trainQueues[trainId];
        uint256 userPosition = queue.userToPosition[user];
        
        // Auto-advance to user's turn if they're next in line
        if (queue.currentTurn == userPosition && queue.entries[userPosition].isActive) {
            return true;
        }
        
        return userCurrentTurn[user] == trainId;
    }
    
    /**
     * @dev Set booking time window for a train (owner only)
     * @param trainId ID of the train
     * @param windowSeconds Booking window in seconds
     */
    function setBookingWindow(uint256 trainId, uint256 windowSeconds) external onlyOwner {
        require(windowSeconds >= 60 && windowSeconds <= 3600, "Window must be between 1-60 minutes");
        trainQueues[trainId].bookingTimeWindow = windowSeconds;
        emit BookingWindowUpdated(trainId, windowSeconds);
    }
    
    /**
     * @dev Set default booking window (owner only)
     * @param windowSeconds Default booking window in seconds
     */
    function setDefaultBookingWindow(uint256 windowSeconds) external onlyOwner {
        require(windowSeconds >= 60 && windowSeconds <= 3600, "Window must be between 1-60 minutes");
        defaultBookingWindow = windowSeconds;
    }
    
    /**
     * @dev Set maximum queue size (owner only)
     * @param newMaxSize New maximum queue size
     */
    function setMaxQueueSize(uint256 newMaxSize) external onlyOwner {
        require(newMaxSize >= 10 && newMaxSize <= 10000, "Invalid queue size");
        maxQueueSize = newMaxSize;
    }
}
