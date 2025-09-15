import { ethers } from 'ethers';
import { CONTRACT_ADDRESSES, NETWORK_CONFIG, TX_SETTINGS, ERROR_MESSAGES } from './constants';

// Contract ABIs (simplified versions - in production, import from artifacts)
const QUEUE_MANAGER_ABI = [
  "function joinQueue(uint256 trainId) external",
  "function leaveQueue(uint256 trainId) external",
  "function getQueuePosition(address user, uint256 trainId) external view returns (uint256)",
  "function getQueueInfo(uint256 trainId) external view returns (uint256 currentTurn, uint256 totalInQueue, uint256 bookingWindow)",
  "function getPeopleAhead(address user, uint256 trainId) external view returns (uint256)",
  "function isUserTurn(address user, uint256 trainId) external view returns (bool)",
  "event JoinedQueue(address indexed user, uint256 indexed trainId, uint256 position, uint256 timestamp)",
  "event TurnStarted(address indexed user, uint256 indexed trainId, uint256 position, uint256 expiry)",
];

const TICKET_BOOKING_ABI = [
  "function bookTicket(uint256 trainId, uint256 seatNumber, string memory passengerName, string memory passengerEmail) external payable",
  "function cancelTicket(uint256 ticketId) external",
  "function getTrainInfo(uint256 trainId) external view returns (string memory trainNumber, string memory route, string memory departure, string memory arrival, uint256 departureTime, uint256 arrivalTime, uint256 totalSeats, uint256 availableSeats)",
  "function getAvailableSeats(uint256 trainId, uint8 class) external view returns (uint256)",
  "function getTicketInfo(uint256 ticketId) external view returns (tuple(uint256 ticketId, uint256 trainId, address passenger, uint256 seatNumber, uint8 class, uint256 price, uint256 bookingTime, uint8 status, string passengerName, string passengerEmail))",
  "function getUserTickets(address user) external view returns (uint256[] memory)",
  "event TicketBooked(uint256 indexed ticketId, uint256 indexed trainId, address indexed passenger, uint256 seatNumber)",
  "event TicketCancelled(uint256 indexed ticketId, address indexed passenger)",
];

/**
 * Get connected provider and signer
 */
export const getProvider = () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    return new ethers.providers.Web3Provider(window.ethereum);
  }
  throw new Error('No Web3 provider found');
};

/**
 * Get contract instance
 */
export const getContract = (contractName, signerOrProvider) => {
  const addresses = CONTRACT_ADDRESSES;
  const abis = {
    QUEUE_MANAGER: QUEUE_MANAGER_ABI,
    TICKET_BOOKING: TICKET_BOOKING_ABI,
  };

  if (!addresses[contractName]) {
    throw new Error(`Contract address not found for ${contractName}`);
  }

  return new ethers.Contract(
    addresses[contractName],
    abis[contractName],
    signerOrProvider
  );
};

/**
 * Queue Management Functions
 */
export const queueService = {
  /**
   * Join queue for a train
   */
  async joinQueue(trainId, signer) {
    try {
      const contract = getContract('QUEUE_MANAGER', signer);
      const tx = await contract.joinQueue(trainId, {
        gasLimit: TX_SETTINGS.GAS_LIMIT,
      });
      return await tx.wait();
    } catch (error) {
      console.error('Error joining queue:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Leave queue for a train
   */
  async leaveQueue(trainId, signer) {
    try {
      const contract = getContract('QUEUE_MANAGER', signer);
      const tx = await contract.leaveQueue(trainId, {
        gasLimit: TX_SETTINGS.GAS_LIMIT,
      });
      return await tx.wait();
    } catch (error) {
      console.error('Error leaving queue:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Get user's position in queue
   */
  async getQueuePosition(userAddress, trainId, provider) {
    try {
      const contract = getContract('QUEUE_MANAGER', provider);
      const position = await contract.getQueuePosition(userAddress, trainId);
      return position.toNumber();
    } catch (error) {
      console.error('Error getting queue position:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Get queue information for a train
   */
  async getQueueInfo(trainId, provider) {
    try {
      const contract = getContract('QUEUE_MANAGER', provider);
      const info = await contract.getQueueInfo(trainId);
      return {
        currentTurn: info.currentTurn.toNumber(),
        totalInQueue: info.totalInQueue.toNumber(),
        bookingWindow: info.bookingWindow.toNumber(),
      };
    } catch (error) {
      console.error('Error getting queue info:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Get number of people ahead in queue
   */
  async getPeopleAhead(userAddress, trainId, provider) {
    try {
      const contract = getContract('QUEUE_MANAGER', provider);
      const count = await contract.getPeopleAhead(userAddress, trainId);
      return count.toNumber();
    } catch (error) {
      console.error('Error getting people ahead:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Check if it's user's turn
   */
  async isUserTurn(userAddress, trainId, provider) {
    try {
      const contract = getContract('QUEUE_MANAGER', provider);
      return await contract.isUserTurn(userAddress, trainId);
    } catch (error) {
      console.error('Error checking user turn:', error);
      throw new Error(parseContractError(error));
    }
  },
};

/**
 * Booking Management Functions
 */
export const bookingService = {
  /**
   * Book a ticket
   */
  async bookTicket(trainId, seatNumber, passengerName, passengerEmail, price, signer) {
    try {
      const contract = getContract('TICKET_BOOKING', signer);
      const tx = await contract.bookTicket(
        trainId,
        seatNumber,
        passengerName,
        passengerEmail,
        {
          value: ethers.utils.parseEther(price.toString()),
          gasLimit: TX_SETTINGS.GAS_LIMIT,
        }
      );
      return await tx.wait();
    } catch (error) {
      console.error('Error booking ticket:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Cancel a ticket
   */
  async cancelTicket(ticketId, signer) {
    try {
      const contract = getContract('TICKET_BOOKING', signer);
      const tx = await contract.cancelTicket(ticketId, {
        gasLimit: TX_SETTINGS.GAS_LIMIT,
      });
      return await tx.wait();
    } catch (error) {
      console.error('Error cancelling ticket:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Get train information
   */
  async getTrainInfo(trainId, provider) {
    try {
      const contract = getContract('TICKET_BOOKING', provider);
      const info = await contract.getTrainInfo(trainId);
      return {
        trainNumber: info[0],
        route: info[1],
        departure: info[2],
        arrival: info[3],
        departureTime: info[4].toNumber(),
        arrivalTime: info[5].toNumber(),
        totalSeats: info[6].toNumber(),
        availableSeats: info[7].toNumber(),
      };
    } catch (error) {
      console.error('Error getting train info:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Get available seats for a class
   */
  async getAvailableSeats(trainId, seatClass, provider) {
    try {
      const contract = getContract('TICKET_BOOKING', provider);
      const available = await contract.getAvailableSeats(trainId, seatClass);
      return available.toNumber();
    } catch (error) {
      console.error('Error getting available seats:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Get ticket information
   */
  async getTicketInfo(ticketId, provider) {
    try {
      const contract = getContract('TICKET_BOOKING', provider);
      const ticket = await contract.getTicketInfo(ticketId);
      return {
        ticketId: ticket.ticketId.toNumber(),
        trainId: ticket.trainId.toNumber(),
        passenger: ticket.passenger,
        seatNumber: ticket.seatNumber.toNumber(),
        class: ticket.class,
        price: ethers.utils.formatEther(ticket.price),
        bookingTime: ticket.bookingTime.toNumber(),
        status: ticket.status,
        passengerName: ticket.passengerName,
        passengerEmail: ticket.passengerEmail,
      };
    } catch (error) {
      console.error('Error getting ticket info:', error);
      throw new Error(parseContractError(error));
    }
  },

  /**
   * Get user's tickets
   */
  async getUserTickets(userAddress, provider) {
    try {
      const contract = getContract('TICKET_BOOKING', provider);
      const ticketIds = await contract.getUserTickets(userAddress);
      return ticketIds.map(id => id.toNumber());
    } catch (error) {
      console.error('Error getting user tickets:', error);
      throw new Error(parseContractError(error));
    }
  },
};

/**
 * Utility Functions
 */

/**
 * Parse contract error messages
 */
function parseContractError(error) {
  if (error.code === 'ACTION_REJECTED') {
    return ERROR_MESSAGES.TRANSACTION_REJECTED;
  }
  
  if (error.message.includes('insufficient funds')) {
    return ERROR_MESSAGES.INSUFFICIENT_FUNDS;
  }
  
  if (error.message.includes('User already in queue')) {
    return 'You are already in queue for this train';
  }
  
  if (error.message.includes('Queue is full')) {
    return ERROR_MESSAGES.QUEUE_FULL;
  }
  
  if (error.message.includes('Not your turn')) {
    return ERROR_MESSAGES.NOT_YOUR_TURN;
  }
  
  if (error.message.includes('Seat already booked')) {
    return ERROR_MESSAGES.SEAT_UNAVAILABLE;
  }
  
  return error.reason || error.message || ERROR_MESSAGES.CONTRACT_ERROR;
}

/**
 * Check if network is correct
 */
export const checkNetwork = async (provider) => {
  try {
    const network = await provider.getNetwork();
    return network.chainId === NETWORK_CONFIG.CHAIN_ID;
  } catch (error) {
    console.error('Error checking network:', error);
    return false;
  }
};

/**
 * Switch to correct network
 */
export const switchNetwork = async () => {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: ethers.utils.hexValue(NETWORK_CONFIG.CHAIN_ID) }],
    });
    return true;
  } catch (error) {
    console.error('Error switching network:', error);
    return false;
  }
};

/**
 * Format address for display
 */
export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

/**
 * Format ETH amount
 */
export const formatEther = (amount) => {
  try {
    return ethers.utils.formatEther(amount);
  } catch (error) {
    return '0';
  }
};

/**
 * Parse ETH amount
 */
export const parseEther = (amount) => {
  try {
    return ethers.utils.parseEther(amount.toString());
  } catch (error) {
    return ethers.BigNumber.from(0);
  }
};
