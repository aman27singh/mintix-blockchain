# Mintix

A decentralized railway ticket booking system that implements a fair queue-based booking mechanism using blockchain technology. Users join a queue and wait their turn to book tickets, ensuring transparent and tamper-proof ticket allocation.

## 🎯 Overview

This system revolutionizes railway ticket booking by:

- **Queue Management**: Fair first-come-first-serve ticket booking through blockchain queues
- **Transparency**: All transactions and queue positions are recorded on the blockchain
- **Security**: Tamper-proof booking system preventing fraud and unfair practices
- **Decentralization**: No single point of failure or control

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│                 │    │                  │    │                 │
│   Frontend      │◄──►│    Backend       │◄──►│   Blockchain    │
│   (React)       │    │   (Node.js)      │    │   (Smart        │
│                 │    │                  │    │   Contracts)    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### Components

1. **Smart Contracts** (`/contracts`)

   - `QueueManager.sol`: Handles queue operations and turn management
   - `TicketBooking.sol`: Manages train schedules, seats, and booking transactions

2. **Backend API** (`/backend`)

   - REST API for frontend communication
   - Blockchain interaction layer
   - Queue status monitoring

3. **Frontend** (`/frontend`)
   - User interface for queue joining and ticket booking
   - Real-time queue position updates
   - Booking dashboard and history

## 🚀 Features

### Queue System

- ✅ Join booking queue for specific trains
- ✅ Real-time queue position tracking
- ✅ Automatic notification when your turn arrives
- ✅ Time-limited booking window when authorized

### Booking System

- ✅ Browse available trains and routes
- ✅ Select seats and class preferences
- ✅ Secure payment processing via blockchain
- ✅ Immutable ticket records

### Blockchain Features

- ✅ Transparent queue management
- ✅ Tamper-proof booking records
- ✅ Decentralized ticket verification
- ✅ Smart contract automated processes

## 🛠️ Technology Stack

- **Blockchain**: Ethereum, Solidity
- **Development**: Hardhat
- **Backend**: Node.js, Express.js
- **Frontend**: React.js, Next.js
- **Database**: IPFS for metadata storage
- **Web3**: ethers.js for blockchain interaction

## 📦 Project Structure

```
railway-blockchain-booking/
├── contracts/                 # Smart contracts
│   ├── QueueManager.sol
│   ├── TicketBooking.sol
│   └── interfaces/
├── backend/                   # API server
│   ├── src/
│   ├── routes/
│   └── services/
├── frontend/                  # User interface
│   ├── components/
│   ├── pages/
│   └── utils/
├── test/                      # Test files
├── scripts/                   # Deployment scripts
└── docs/                      # Documentation
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MetaMask or similar Web3 wallet
- Git

### Quick Start

1. **Install all dependencies**

   ```bash
   npm run install:all
   ```

2. **Set up environment variables**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration if needed
   ```

3. **Start the complete development environment**

   ```bash
   npm run dev
   ```

   This single command will:

   - Start local Hardhat blockchain
   - Start backend API server
   - Start frontend development server

4. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Blockchain RPC: http://localhost:8545

### Manual Setup (Alternative)

If you prefer to start services individually:

1. **Start blockchain**

   ```bash
   npm run blockchain
   ```

2. **Deploy contracts** (in another terminal)

   ```bash
   npm run deploy:local
   ```

3. **Start backend** (in another terminal)

   ```bash
   cd backend
   npm run dev
   ```

4. **Start frontend** (in another terminal)
   ```bash
   cd frontend
   npm run dev
   ```

## 📝 Usage

1. **Join Queue**: Connect your wallet and join the booking queue for your desired train
2. **Wait Your Turn**: Monitor your position in the queue through the dashboard
3. **Book Ticket**: When notified, complete your booking within the allocated time window
4. **Receive Ticket**: Your ticket is recorded on the blockchain and accessible in your account

## 🧪 Testing

Run the comprehensive test suite:

```bash
# Run smart contract tests
npx hardhat test

# Run backend tests
cd backend && npm test

# Run frontend tests
cd frontend && npm test
```

## 🚀 Deployment

### Local Development

Use Hardhat's local network for development and testing.

### Testnet Deployment

Deploy to Ethereum testnets (Sepolia, Goerli) for testing.

### Mainnet Deployment

Production deployment to Ethereum mainnet.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔒 Security

This project implements several security measures:

- Queue manipulation prevention
- Reentrancy protection
- Access control mechanisms
- Input validation and sanitization

For security concerns, please review the [SECURITY.md](SECURITY.md) file.

## 📞 Support

For support and questions:

- Create an issue in the GitHub repository
- Check the [documentation](docs/)
- Review existing issues and discussions

---

**Note**: This is a decentralized application. Always verify smart contract addresses and use official deployment addresses only.
