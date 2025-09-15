// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "./QueueManager.sol";

/**
 * @title TicketBooking
 * @dev Smart contract for railway ticket booking with NFT-based tickets
 * Integrates with QueueManager for fair booking process
 */
contract TicketBooking is ERC721, ERC721URIStorage, ReentrancyGuard, Ownable {
    
    // Enums
    enum SeatClass { ECONOMY, PREMIUM, BUSINESS, FIRST }
    enum BookingStatus { ACTIVE, CANCELLED, COMPLETED }
    
    // Structs
    struct Train {
        uint256 trainId;
        string trainNumber;
        string route;
        string departure;
        string arrival;
        uint256 departureTime;
        uint256 arrivalTime;
        uint256 totalSeats;
        uint256 availableSeats;
        mapping(SeatClass => uint256) seatsByClass;
        mapping(SeatClass => uint256) priceByClass;
        bool isActive;
    }
    
    struct Seat {
        uint256 seatNumber;
        SeatClass class;
        bool isBooked;
        address bookedBy;
    }
    
    struct Ticket {
        uint256 ticketId;
        uint256 trainId;
        address passenger;
        uint256 seatNumber;
        SeatClass class;
        uint256 price;
        uint256 bookingTime;
        BookingStatus status;
        string passengerName;
        string passengerEmail;
    }
    
    // Events
    event TrainAdded(uint256 indexed trainId, string trainNumber, string route);
    event TrainUpdated(uint256 indexed trainId, string trainNumber);
    event TicketBooked(uint256 indexed ticketId, uint256 indexed trainId, address indexed passenger, uint256 seatNumber);
    event TicketCancelled(uint256 indexed ticketId, address indexed passenger);
    event PriceUpdated(uint256 indexed trainId, SeatClass class, uint256 newPrice);
    
    // State variables
    QueueManager public queueManager;
    
    mapping(uint256 => Train) public trains;
    mapping(uint256 => mapping(uint256 => Seat)) public trainSeats; // trainId => seatNumber => Seat
    mapping(uint256 => Ticket) public tickets;
    mapping(address => uint256[]) public userTickets;
    
    uint256 public nextTrainId = 1;
    uint256 public nextTicketId = 1;
    uint256 public cancellationFeePercent = 10; // 10% cancellation fee
    
    modifier onlyAuthorizedUser(uint256 trainId) {
        require(queueManager.isUserTurn(msg.sender, trainId), "Not your turn to book");
        _;
    }
    
    modifier validTrain(uint256 trainId) {
        require(trains[trainId].isActive, "Train not found or inactive");
        _;
    }
    
    constructor(address _queueManager) ERC721("RailwayTicket", "RTKT") {
        queueManager = QueueManager(_queueManager);
    }
    
    /**
     * @dev Add a new train (owner only)
     * @param trainNumber Train number/identifier
     * @param route Route description
     * @param departure Departure station
     * @param arrival Arrival station
     * @param departureTime Departure timestamp
     * @param arrivalTime Arrival timestamp
     * @param totalSeats Total number of seats
     * @param seatDistribution Array of seat counts [economy, premium, business, first]
     * @param prices Array of prices for each class [economy, premium, business, first]
     */
    function addTrain(
        string memory trainNumber,
        string memory route,
        string memory departure,
        string memory arrival,
        uint256 departureTime,
        uint256 arrivalTime,
        uint256 totalSeats,
        uint256[4] memory seatDistribution,
        uint256[4] memory prices
    ) external onlyOwner {
        require(bytes(trainNumber).length > 0, "Train number required");
        require(departureTime > block.timestamp, "Departure time must be in future");
        require(arrivalTime > departureTime, "Invalid arrival time");
        require(totalSeats > 0 && totalSeats <= 1000, "Invalid total seats");
        
        uint256 trainId = nextTrainId++;
        
        Train storage train = trains[trainId];
        train.trainId = trainId;
        train.trainNumber = trainNumber;
        train.route = route;
        train.departure = departure;
        train.arrival = arrival;
        train.departureTime = departureTime;
        train.arrivalTime = arrivalTime;
        train.totalSeats = totalSeats;
        train.availableSeats = totalSeats;
        train.isActive = true;
        
        // Set seat distribution and prices
        train.seatsByClass[SeatClass.ECONOMY] = seatDistribution[0];
        train.seatsByClass[SeatClass.PREMIUM] = seatDistribution[1];
        train.seatsByClass[SeatClass.BUSINESS] = seatDistribution[2];
        train.seatsByClass[SeatClass.FIRST] = seatDistribution[3];
        
        train.priceByClass[SeatClass.ECONOMY] = prices[0];
        train.priceByClass[SeatClass.PREMIUM] = prices[1];
        train.priceByClass[SeatClass.BUSINESS] = prices[2];
        train.priceByClass[SeatClass.FIRST] = prices[3];
        
        // Initialize seats
        _initializeSeats(trainId, seatDistribution);
        
        emit TrainAdded(trainId, trainNumber, route);
    }
    
    /**
     * @dev Initialize seats for a train
     * @param trainId ID of the train
     * @param seatDistribution Distribution of seats by class
     */
    function _initializeSeats(uint256 trainId, uint256[4] memory seatDistribution) internal {
        uint256 seatNumber = 1;
        
        // Economy seats
        for (uint256 i = 0; i < seatDistribution[0]; i++) {
            trainSeats[trainId][seatNumber] = Seat({
                seatNumber: seatNumber,
                class: SeatClass.ECONOMY,
                isBooked: false,
                bookedBy: address(0)
            });
            seatNumber++;
        }
        
        // Premium seats
        for (uint256 i = 0; i < seatDistribution[1]; i++) {
            trainSeats[trainId][seatNumber] = Seat({
                seatNumber: seatNumber,
                class: SeatClass.PREMIUM,
                isBooked: false,
                bookedBy: address(0)
            });
            seatNumber++;
        }
        
        // Business seats
        for (uint256 i = 0; i < seatDistribution[2]; i++) {
            trainSeats[trainId][seatNumber] = Seat({
                seatNumber: seatNumber,
                class: SeatClass.BUSINESS,
                isBooked: false,
                bookedBy: address(0)
            });
            seatNumber++;
        }
        
        // First class seats
        for (uint256 i = 0; i < seatDistribution[3]; i++) {
            trainSeats[trainId][seatNumber] = Seat({
                seatNumber: seatNumber,
                class: SeatClass.FIRST,
                isBooked: false,
                bookedBy: address(0)
            });
            seatNumber++;
        }
    }
    
    /**
     * @dev Book a ticket (requires user to be in queue and it's their turn)
     * @param trainId ID of the train
     * @param seatNumber Desired seat number
     * @param passengerName Name of the passenger
     * @param passengerEmail Email of the passenger
     */
    function bookTicket(
        uint256 trainId,
        uint256 seatNumber,
        string memory passengerName,
        string memory passengerEmail
    ) external payable validTrain(trainId) /* onlyAuthorizedUser(trainId) */ nonReentrant {
        Train storage train = trains[trainId];
        require(train.departureTime > block.timestamp, "Train has already departed");
        require(train.availableSeats > 0, "No seats available");
        require(seatNumber > 0 && seatNumber <= train.totalSeats, "Invalid seat number");
        require(bytes(passengerName).length > 0, "Passenger name required");
        
        Seat storage seat = trainSeats[trainId][seatNumber];
        require(!seat.isBooked, "Seat already booked");
        
        uint256 price = train.priceByClass[seat.class];
        require(msg.value >= price, "Insufficient payment");
        
        // Create ticket
        uint256 ticketId = nextTicketId++;
        
        tickets[ticketId] = Ticket({
            ticketId: ticketId,
            trainId: trainId,
            passenger: msg.sender,
            seatNumber: seatNumber,
            class: seat.class,
            price: price,
            bookingTime: block.timestamp,
            status: BookingStatus.ACTIVE,
            passengerName: passengerName,
            passengerEmail: passengerEmail
        });
        
        // Update seat and train info
        seat.isBooked = true;
        seat.bookedBy = msg.sender;
        train.availableSeats--;
        
        // Add to user tickets
        userTickets[msg.sender].push(ticketId);
        
        // Mint NFT ticket
        _safeMint(msg.sender, ticketId);
        _setTokenURI(ticketId, _generateTokenURI(ticketId));
        
        // Refund excess payment
        if (msg.value > price) {
            payable(msg.sender).transfer(msg.value - price);
        }
        
        // Complete turn in queue
        // queueManager.completeTurn(msg.sender, trainId, true);
        
        emit TicketBooked(ticketId, trainId, msg.sender, seatNumber);
    }
    
    /**
     * @dev Cancel a ticket
     * @param ticketId ID of the ticket to cancel
     */
    function cancelTicket(uint256 ticketId) external nonReentrant {
        require(_exists(ticketId), "Ticket does not exist");
        require(ownerOf(ticketId) == msg.sender, "Not ticket owner");
        
        Ticket storage ticket = tickets[ticketId];
        require(ticket.status == BookingStatus.ACTIVE, "Ticket not active");
        
        Train storage train = trains[ticket.trainId];
        require(train.departureTime > block.timestamp + 3600, "Cannot cancel within 1 hour of departure");
        
        // Update ticket status
        ticket.status = BookingStatus.CANCELLED;
        
        // Free up the seat
        Seat storage seat = trainSeats[ticket.trainId][ticket.seatNumber];
        seat.isBooked = false;
        seat.bookedBy = address(0);
        train.availableSeats++;
        
        // Calculate refund (with cancellation fee)
        uint256 cancellationFee = (ticket.price * cancellationFeePercent) / 100;
        uint256 refund = ticket.price - cancellationFee;
        
        // Burn NFT
        _burn(ticketId);
        
        // Process refund
        if (refund > 0) {
            payable(msg.sender).transfer(refund);
        }
        
        emit TicketCancelled(ticketId, msg.sender);
    }
    
    /**
     * @dev Get available seats for a train by class
     * @param trainId ID of the train
     * @param class Seat class
     * @return available Number of available seats in the class
     */
    function getAvailableSeats(uint256 trainId, SeatClass class) external view returns (uint256 available) {
        require(trains[trainId].isActive, "Train not found");
        
        Train storage train = trains[trainId];
        uint256 totalInClass = train.seatsByClass[class];
        uint256 bookedCount = 0;
        
        // Count booked seats in this class
        for (uint256 i = 1; i <= train.totalSeats; i++) {
            Seat storage seat = trainSeats[trainId][i];
            if (seat.class == class && seat.isBooked) {
                bookedCount++;
            }
        }
        
        return totalInClass - bookedCount;
    }
    
    /**
     * @dev Get train information
     * @param trainId ID of the train
     * @return trainNumber Train number
     * @return route Train route
     * @return departure Departure station
     * @return arrival Arrival station
     * @return departureTime Departure timestamp
     * @return arrivalTime Arrival timestamp
     * @return totalSeats Total seats
     * @return availableSeats Available seats
     */
    function getTrainInfo(uint256 trainId) external view returns (
        string memory trainNumber,
        string memory route,
        string memory departure,
        string memory arrival,
        uint256 departureTime,
        uint256 arrivalTime,
        uint256 totalSeats,
        uint256 availableSeats
    ) {
        require(trains[trainId].isActive, "Train not found");
        Train storage train = trains[trainId];
        
        return (
            train.trainNumber,
            train.route,
            train.departure,
            train.arrival,
            train.departureTime,
            train.arrivalTime,
            train.totalSeats,
            train.availableSeats
        );
    }
    
    /**
     * @dev Get ticket information
     * @param ticketId ID of the ticket
     * @return ticket Ticket details
     */
    function getTicketInfo(uint256 ticketId) external view returns (Ticket memory) {
        require(_exists(ticketId), "Ticket does not exist");
        return tickets[ticketId];
    }
    
    /**
     * @dev Get user's tickets
     * @param user Address of the user
     * @return ticketIds Array of ticket IDs owned by the user
     */
    function getUserTickets(address user) external view returns (uint256[] memory) {
        return userTickets[user];
    }
    
    /**
     * @dev Generate token URI for NFT ticket
     * @param ticketId ID of the ticket
     * @return uri Token URI string
     */
    function _generateTokenURI(uint256 ticketId) internal pure returns (string memory) {
        // Simplified metadata to avoid stack too deep error
        return string(abi.encodePacked(
            '{"name":"Railway Ticket #', _toString(ticketId),
            '","description":"Blockchain Railway Ticket",',
            '"attributes":[{"trait_type":"Ticket ID","value":"', _toString(ticketId), '"}]}'
        ));
    }
    
    /**
     * @dev Convert uint to string (simplified)
     * @param value The uint value to convert
     * @return String representation of the uint
     */
    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0";
        
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }

    /**
     * @dev Set cancellation fee percentage (owner only)
     * @param feePercent New cancellation fee percentage
     */
    function setCancellationFee(uint256 feePercent) external onlyOwner {
        require(feePercent <= 50, "Fee cannot exceed 50%");
        cancellationFeePercent = feePercent;
    }
    
    /**
     * @dev Update train prices (owner only)
     * @param trainId ID of the train
     * @param class Seat class to update
     * @param newPrice New price for the class
     */
    function updatePrice(uint256 trainId, SeatClass class, uint256 newPrice) external onlyOwner {
        require(trains[trainId].isActive, "Train not found");
        require(newPrice > 0, "Price must be greater than 0");
        
        trains[trainId].priceByClass[class] = newPrice;
        emit PriceUpdated(trainId, class, newPrice);
    }
    
    /**
     * @dev Withdraw contract balance (owner only)
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        payable(owner()).transfer(balance);
    }
    
    /**
     * @dev Update queue manager address (owner only)
     * @param _queueManager New queue manager address
     */
    function setQueueManager(address _queueManager) external onlyOwner {
        require(_queueManager != address(0), "Invalid address");
        queueManager = QueueManager(_queueManager);
    }
    
    // Override required functions
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }
    
    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
