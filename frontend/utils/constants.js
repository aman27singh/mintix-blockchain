// Contract addresses (will be updated after deployment)
export const CONTRACT_ADDRESSES = {
  QUEUE_MANAGER: process.env.NEXT_PUBLIC_QUEUE_CONTRACT_ADDRESS || '',
  TICKET_BOOKING: process.env.NEXT_PUBLIC_BOOKING_CONTRACT_ADDRESS || '',
};

// Network configuration
export const NETWORK_CONFIG = {
  CHAIN_ID: parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || '31337'),
  CHAIN_NAME: 'Hardhat Local',
  RPC_URL: process.env.NEXT_PUBLIC_RPC_URL || 'http://127.0.0.1:8545',
  CURRENCY: {
    name: 'Ethereum',
    symbol: 'ETH',
    decimals: 18,
  },
};

// API endpoints
export const API_ENDPOINTS = {
  BASE_URL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001',
  QUEUE: '/api/queue',
  TRAINS: '/api/trains',
  BOOKING: '/api/booking',
};

// Seat class mappings
export const SEAT_CLASSES = {
  ECONOMY: 0,
  PREMIUM: 1,
  BUSINESS: 2,
  FIRST: 3,
};

export const SEAT_CLASS_NAMES = {
  0: 'Economy',
  1: 'Premium',
  2: 'Business',
  3: 'First',
};

// Booking status mappings
export const BOOKING_STATUS = {
  ACTIVE: 0,
  CANCELLED: 1,
  COMPLETED: 2,
};

export const BOOKING_STATUS_NAMES = {
  0: 'Active',
  1: 'Cancelled',
  2: 'Completed',
};

// Transaction settings
export const TX_SETTINGS = {
  GAS_LIMIT: 300000,
  GAS_PRICE_MULTIPLIER: 1.1,
};

// Time constants
export const TIME_CONSTANTS = {
  BOOKING_WINDOW: 10 * 60 * 1000, // 10 minutes in milliseconds
  QUEUE_UPDATE_INTERVAL: 5000, // 5 seconds
  TX_CONFIRMATION_TIMEOUT: 60000, // 1 minute
};

// Error messages
export const ERROR_MESSAGES = {
  WALLET_NOT_CONNECTED: 'Please connect your wallet first',
  INSUFFICIENT_FUNDS: 'Insufficient funds for this transaction',
  TRANSACTION_REJECTED: 'Transaction was rejected',
  NETWORK_ERROR: 'Network error occurred',
  CONTRACT_ERROR: 'Smart contract error',
  QUEUE_FULL: 'Queue is full for this train',
  NOT_YOUR_TURN: 'It is not your turn to book yet',
  SEAT_UNAVAILABLE: 'Selected seat is no longer available',
  TRAIN_DEPARTED: 'Train has already departed',
  BOOKING_WINDOW_EXPIRED: 'Your booking window has expired',
};

// Success messages
export const SUCCESS_MESSAGES = {
  WALLET_CONNECTED: 'Wallet connected successfully',
  QUEUE_JOINED: 'Successfully joined the queue',
  TICKET_BOOKED: 'Ticket booked successfully',
  TICKET_CANCELLED: 'Ticket cancelled successfully',
  TRANSACTION_CONFIRMED: 'Transaction confirmed',
};

// Local storage keys
export const STORAGE_KEYS = {
  WALLET_CONNECTED: 'railway_wallet_connected',
  USER_PREFERENCES: 'railway_user_preferences',
  RECENT_SEARCHES: 'railway_recent_searches',
};

// Validation patterns
export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  ETHEREUM_ADDRESS: /^0x[a-fA-F0-9]{40}$/,
  TRAIN_NUMBER: /^[A-Z]{2}\d{3,4}$/,
};

// Default values
export const DEFAULTS = {
  SEARCH_PARAMS: {
    departure: '',
    arrival: '',
    date: new Date().toISOString().split('T')[0],
  },
  PASSENGER_DETAILS: {
    name: '',
    email: '',
  },
  PAGINATION: {
    PAGE_SIZE: 10,
    MAX_PAGES: 100,
  },
};
