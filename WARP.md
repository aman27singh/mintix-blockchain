# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a **Railway Blockchain Booking System** - a decentralized application that implements fair queue-based train ticket booking using smart contracts. The system ensures transparent, tamper-proof ticket allocation through blockchain technology.

### Core Architecture

The system follows a three-tier architecture:

1. **Smart Contracts Layer** (`/contracts`)
   - `QueueManager.sol`: Manages booking queues with fair turn-based system
   - `TicketBooking.sol`: Handles train schedules, seat management, and NFT ticket generation
   - Uses OpenZeppelin contracts for security (ReentrancyGuard, Ownable, ERC721)

2. **Backend API Layer** (`/backend`) 
   - Express.js REST API that interfaces with blockchain
   - `blockchainService.js`: Core service handling all smart contract interactions
   - Routes: `/api/queue`, `/api/trains`, `/api/booking`

3. **Frontend Layer** (`/frontend`)
   - Next.js React application with Web3 integration
   - Uses ethers.js and Web3Modal for wallet connectivity
   - Real-time queue status and booking interface

### Key Integration Points

- **Queue-Booking Integration**: QueueManager validates user turns before TicketBooking allows purchases
- **NFT Tickets**: Each booked ticket is minted as an ERC721 token for verification
- **Event-Driven Updates**: Smart contract events drive real-time UI updates
- **Fair Queue System**: FIFO queue with timed booking windows prevents gaming

## Development Commands

### Full Stack Development
```bash
# Install all dependencies (root, backend, frontend)
npm run install:all

# Start complete development environment (blockchain + backend + frontend)
npm run dev
# or
npm run start:local

# Setup project from scratch
npm run setup
```

### Blockchain Development
```bash
# Compile smart contracts
npm run compile
# or
npx hardhat compile

# Start local Hardhat blockchain
npm run blockchain
# or
npx hardhat node

# Deploy contracts to local network
npm run deploy:local

# Deploy to testnet (requires .env configuration)
npm run deploy:testnet

# Run smart contract tests
npm run test:contracts
# or
npx hardhat test

# Run specific test file
npx hardhat test test/QueueManager.test.js
```

### Backend Development
```bash
cd backend

# Start backend server in development mode
npm run dev

# Run backend in production mode
npm start

# Run backend tests
npm test

# Lint backend code
npm run lint
npm run lint:fix
```

### Frontend Development  
```bash
cd frontend

# Start frontend development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run frontend tests
npm test
npm run test:watch

# Lint frontend code
npm run lint
```

### Testing
```bash
# Run all tests (contracts + backend + frontend)
npm test

# Run individual test suites
npm run test:contracts
npm run test:backend  
npm run test:frontend

# Clean build artifacts and dependencies
npm run clean
```

### Linting
```bash
# Lint all components
npm run lint

# Individual linting
npm run lint:contracts  # Compiles contracts to check for errors
npm run lint:backend
npm run lint:frontend
```

## Environment Configuration

Copy `.env.example` to `.env` and configure:

**Required for development:**
- `RPC_URL`: Blockchain RPC endpoint (defaults to local Hardhat)
- `PRIVATE_KEY`: Deployer wallet private key
- `PORT`: Backend server port (default: 3001)

**Required after deployment:**
- `QUEUE_CONTRACT_ADDRESS`: Deployed QueueManager contract address
- `BOOKING_CONTRACT_ADDRESS`: Deployed TicketBooking contract address

**Optional:**
- `INFURA_PROJECT_ID` / `ALCHEMY_API_KEY`: For testnet/mainnet deployment
- `JWT_SECRET`: For authentication features
- Email configuration for notifications

## Development Workflow

### Typical Development Flow
1. **Start local blockchain**: `npm run blockchain`
2. **Deploy contracts**: `npm run deploy:local` 
3. **Start backend**: `cd backend && npm run dev`
4. **Start frontend**: `cd frontend && npm run dev`

### Adding New Features
- **Smart Contract Changes**: Modify contracts → compile → deploy → update contract addresses in .env
- **API Changes**: Update backend routes and services → restart backend
- **Frontend Changes**: Hot-reload enabled, changes reflect immediately

### Testing New Smart Contract Logic
- Write tests in `/test` directory using Hardhat framework
- Use `loadFixture` for efficient test setup
- Test both success and failure cases, especially for queue management logic

## Key Implementation Details

### Queue System Logic
- Users join queues via `QueueManager.joinQueue(trainId)`
- Turn management ensures only authorized users can book during their window
- Queue positions are immutable once assigned, preventing manipulation
- Automatic turn progression when booking completes or expires

### Smart Contract Security
- ReentrancyGuard prevents reentrancy attacks on booking functions
- Access control via OpenZeppelin Ownable for admin functions
- Input validation on all public functions
- SafeMath equivalent built into Solidity 0.8.19+

### Frontend Web3 Integration
- `useWeb3` hook manages wallet connection state
- Automatic reconnection on page refresh if previously connected
- Error handling for common Web3 issues (network mismatch, rejected transactions)
- Real-time event listening for queue status updates

### Backend Service Architecture
- `blockchainService.js` is the single source of truth for contract interactions
- Handles both read and write operations to smart contracts
- Event listeners setup for real-time notifications
- Error handling and retry logic for network issues
