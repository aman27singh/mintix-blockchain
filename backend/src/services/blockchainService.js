const { ethers } = require('ethers');
const path = require('path');

class BlockchainService {
  constructor() {
    this.provider = null;
    this.wallet = null;
    this.bookingContract = null;
    this.queueContract = null;
    // Simple in-memory object to hold the queues.
    this.queues = {};
    console.log("Initialized with a clean in-memory queue.");
  }

  async initialize() {
    try {
      // Connect to blockchain network
      const rpcUrl = process.env.RPC_URL || 'http://127.0.0.1:8545';
      this.provider = new ethers.providers.JsonRpcProvider(rpcUrl);

      // Initialize wallet if private key is provided
      if (process.env.PRIVATE_KEY) {
        this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
      }

      // Load contract ABIs and addresses
      await this.loadContracts();

      console.log('Blockchain service initialized successfully');
    } catch (error) {
      console.error('Error initializing blockchain service:', error);
      throw error;
    }
  }

  async loadContracts() {
    try {
      // Load contract artifacts
      const artifactsPath = path.join(__dirname, '../../../artifacts/contracts');
      
      // Queue Manager contract
      const queueArtifact = require(path.join(artifactsPath, 'QueueManager.sol/QueueManager.json'));
      const queueAddress = process.env.QUEUE_CONTRACT_ADDRESS;
      
      if (queueAddress) {
        this.queueContract = new ethers.Contract(
          queueAddress,
          queueArtifact.abi,
          this.wallet || this.provider
        );
      }

      // Ticket Booking contract
      const bookingArtifact = require(path.join(artifactsPath, 'TicketBooking.sol/TicketBooking.json'));
      const bookingAddress = process.env.BOOKING_CONTRACT_ADDRESS;
      
      if (bookingAddress) {
        this.bookingContract = new ethers.Contract(
          bookingAddress,
          bookingArtifact.abi,
          this.wallet || this.provider
        );
      }
    } catch (error) {
      console.error('Error loading contracts:', error);
      // Don't throw here as contracts might not be deployed yet
    }
  }

  // --- Time-based Queue Simulation (deterministic and robust) ---

  // Ensure per-train queue state exists
  ensureQueueState(trainId) {
    if (!this.queueState) this.queueState = {};
    if (!this.queueState[trainId]) {
      this.queueState[trainId] = {
        queue: [],
        bookingWindowMs: 60000, // 60s (1 minute) window for user to book
        botMinMs: 7000,         // bots take 7-12s to complete
        botMaxMs: 12000,
        frontUser: null,
        turnStartAt: 0,
        frontAdvanceAt: 0,
      };
    }
    return this.queueState[trainId];
  }

  // Seed bots at the front to simulate real load
  seedBotsIfNeeded(trainId, min = 5, max = 10) {
    const state = this.ensureQueueState(trainId);
    if (state.queue.length === 0) {
      const count = Math.floor(Math.random() * (max - min + 1)) + min;
      const bots = Array.from({ length: count }, (_, i) => `bot-${Date.now()}-${i + 1}`);
      state.queue = bots;
      console.log(`NEW QUEUE for train ${trainId} with ${count} bots.`);
    }
  }

  // When the front user changes, reset timers
  updateFrontIfNeeded(trainId) {
    const state = this.ensureQueueState(trainId);
    const front = state.queue[0];
    if (!front) {
      state.frontUser = null;
      state.turnStartAt = 0;
      state.frontAdvanceAt = 0;
      return state;
    }
    if (state.frontUser !== front) {
      state.frontUser = front;
      state.turnStartAt = Date.now();
      const isBot = typeof front === 'string' && front.startsWith('bot');
      if (isBot) {
        const span = state.botMinMs + Math.floor(Math.random() * (state.botMaxMs - state.botMinMs + 1));
        state.frontAdvanceAt = state.turnStartAt + span;
      } else {
        state.frontAdvanceAt = state.turnStartAt + state.bookingWindowMs;
      }
      console.log(`Turn started for ${front} on train ${trainId}. Expires at ${new Date(state.frontAdvanceAt).toISOString()}`);
    }
    return state;
  }

  // Advance queue if the current front's time is over
  advanceQueueIfNeeded(trainId) {
    const state = this.ensureQueueState(trainId);
    this.updateFrontIfNeeded(trainId);
    const now = Date.now();
    if (state.frontUser && state.frontAdvanceAt && now >= state.frontAdvanceAt) {
      const finished = state.queue.shift();
      console.log(`Advanced queue for train ${trainId}. Removed ${finished}. Remaining: ${state.queue.length}`);
      // Reset and start next
      state.frontUser = null;
      state.turnStartAt = 0;
      state.frontAdvanceAt = 0;
      this.updateFrontIfNeeded(trainId);
    }
    return state;
  }

  // Estimate wait time in seconds for a user based on queue ahead
  computeEstimatedWaitSeconds(trainId, index) {
    const state = this.ensureQueueState(trainId);
    const now = Date.now();
    if (index === 0) {
      // User is at front
      return Math.max(0, Math.ceil((state.frontAdvanceAt - now) / 1000));
    }
    if (index < 0) {
      // Not in queue: estimate as total queue time
      index = state.queue.length; // treat as end of queue
    }

    let total = 0;
    for (let i = 0; i < index; i++) {
      const entry = state.queue[i];
      const isBot = typeof entry === 'string' && entry.startsWith('bot');
      if (i === 0) {
        // Remaining time for current front
        total += Math.max(0, state.frontAdvanceAt - now) / 1000;
      } else {
        total += (isBot
          ? (state.botMinMs + state.botMaxMs) / 2000 // avg of bot time in seconds
          : state.bookingWindowMs / 1000);
      }
    }
    return Math.ceil(total);
  }

  async joinQueue(userAddress, trainId) {
    const state = this.ensureQueueState(trainId);

    // Seed bots if queue empty
    this.seedBotsIfNeeded(trainId);

    // Add the real user to the queue if not already present
    if (!state.queue.includes(userAddress)) {
      state.queue.push(userAddress);
      console.log(`User ${userAddress} joined queue for train ${trainId}. Position now ${state.queue.indexOf(userAddress) + 1}`);
    } else {
      console.log(`User ${userAddress} already in queue for train ${trainId}`);
    }

    // Ensure timers are set
    this.updateFrontIfNeeded(trainId);

    return { transactionHash: 'simulated-join-tx' };
  }

  // Main status endpoint logic
  async processAndGetQueueStatus(userAddress, trainId) {
    // Ensure state and advance if needed
    const state = this.advanceQueueIfNeeded(trainId);

    const queue = state.queue;
    const index = queue.indexOf(userAddress);

    // No queue yet
    if (!queue || queue.length === 0) {
      return { peopleAhead: 0, isUserTurn: false, position: 0, totalInQueue: 0 };
    }

    const position = index >= 0 ? index + 1 : 0;
    const peopleAhead = index >= 0 ? index : queue.length; // if not found, report total ahead
    const isUserTurn = index === 0;
    const estimatedWaitSeconds = this.computeEstimatedWaitSeconds(trainId, index);

    return {
      peopleAhead,
      isUserTurn,
      position,
      totalInQueue: queue.length,
      turnExpiresAt: isUserTurn ? state.frontAdvanceAt : null,
      estimatedWaitSeconds,
      bookingWindowMs: state.bookingWindowMs,
      turnStartAt: state.turnStartAt || null,
    };
  }

  async addTrain(trainData) {
    if (!this.bookingContract) {
      throw new Error('Booking contract not initialized');
    }
    if (!this.wallet) {
      throw new Error('Wallet not initialized. A private key is required to add a train.');
    }

    try {
      const tx = await this.bookingContract.connect(this.wallet).addTrain(
        trainData.trainNumber,
        trainData.route,
        trainData.departure,
        trainData.arrival,
        trainData.departureTime,
        trainData.arrivalTime,
        trainData.totalSeats,
        trainData.seatDistribution,
        trainData.prices
      );
      const receipt = await tx.wait();
      const trainId = receipt.events.find(e => e.event === 'TrainAdded').args.trainId;
      return {
        transactionHash: receipt.transactionHash,
        trainId: trainId.toNumber()
      };
    } catch (error) {
      console.error('Error adding train:', error);
      throw error;
    }
  }

  // Booking Management Methods
  async getTrainInfo(trainId) {
    if (!this.bookingContract) {
      throw new Error('Booking contract not initialized');
    }

    try {
      const info = await this.bookingContract.getTrainInfo(trainId);
      return {
        trainNumber: info.trainNumber,
        route: info.route,
        departure: info.departure,
        arrival: info.arrival,
        departureTime: info.departureTime.toNumber(),
        arrivalTime: info.arrivalTime.toNumber(),
        totalSeats: info.totalSeats.toNumber(),
        availableSeats: info.availableSeats.toNumber(),
        seatsByClass: info.seatsByClass,
        priceByClass: info.priceByClass
      };
    } catch (error) {
      console.error('Error getting train info:', error);
      throw error;
    }
  }

  async getAvailableSeats(trainId, seatClass) {
    if (!this.bookingContract) {
      throw new Error('Booking contract not initialized');
    }

    try {
      const available = await this.bookingContract.getAvailableSeats(trainId, seatClass);
      return available.toNumber();
    } catch (error) {
      console.error('Error getting available seats:', error);
      throw error;
    }
  }

  async getTicketInfo(ticketId) {
    if (!this.bookingContract) {
      throw new Error('Booking contract not initialized');
    }

    try {
      const ticket = await this.bookingContract.getTicketInfo(ticketId);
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
        passengerEmail: ticket.passengerEmail
      };
    } catch (error) {
      console.error('Error getting ticket info:', error);
      throw error;
    }
  }

  async getUserTickets(userAddress) {
    if (!this.bookingContract) {
      throw new Error('Booking contract not initialized');
    }

    try {
      const ticketIds = await this.bookingContract.getUserTickets(userAddress);
      return ticketIds.map(id => id.toNumber());
    } catch (error) {
      console.error('Error getting user tickets:', error);
      throw error;
    }
  }

  // Event Listeners
  setupEventListeners() {
    if (this.queueContract) {
      // Queue events
      this.queueContract.on('JoinedQueue', (user, trainId, position, timestamp) => {
        console.log(`User ${user} joined queue for train ${trainId} at position ${position}`);
        // Emit to connected clients via WebSocket
      });

      this.queueContract.on('TurnStarted', (user, trainId, position, expiry) => {
        console.log(`Turn started for user ${user}, train ${trainId}, expires at ${expiry}`);
        // Notify user via WebSocket
      });
    }

    if (this.bookingContract) {
      // Booking events
      this.bookingContract.on('TicketBooked', (ticketId, trainId, passenger, seatNumber) => {
        console.log(`Ticket ${ticketId} booked for train ${trainId} by ${passenger}`);
      });

      this.bookingContract.on('TicketCancelled', (ticketId, passenger) => {
        console.log(`Ticket ${ticketId} cancelled by ${passenger}`);
      });
    }
  }

  // Utility methods
  formatEther(value) {
    return ethers.utils.formatEther(value);
  }

  parseEther(value) {
    return ethers.utils.parseEther(value.toString());
  }

  isValidAddress(address) {
    return ethers.utils.isAddress(address);
  }
}

module.exports = new BlockchainService();
