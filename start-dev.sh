#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting Railway Blockchain Booking System Development Environment${NC}"

# Kill any existing processes
echo -e "${YELLOW}🛑 Cleaning up existing processes...${NC}"
pkill -f "hardhat node" 2>/dev/null || true
pkill -f "nodemon" 2>/dev/null || true
pkill -f "next" 2>/dev/null || true
killall node 2>/dev/null || true
sleep 2

# Start Hardhat node
echo -e "${GREEN}⛓️  Starting Hardhat blockchain...${NC}"
npx hardhat node &
HARDHAT_PID=$!
sleep 5  # Give hardhat time to start

# Deploy contracts
echo -e "${GREEN}📝 Deploying smart contracts...${NC}"
npx hardhat run scripts/deploy.js --network localhost

# Check if deployment was successful
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Contract deployment failed! Stopping...${NC}"
    kill $HARDHAT_PID 2>/dev/null
    exit 1
fi

# Add sample trains
echo -e "${GREEN}🚂 Adding sample trains...${NC}"
npx hardhat run scripts/addSampleTrains.js --network localhost

# Extract contract addresses from deployment output if needed
# You may need to modify the deploy script to save addresses to a file

# Start backend
echo -e "${GREEN}🚂 Starting backend server...${NC}"
cd backend
npm run dev &
BACKEND_PID=$!
cd ..
sleep 3

# Start frontend
echo -e "${GREEN}🖥️  Starting frontend application...${NC}"
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo -e "${GREEN}✅ All services started!${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}📊 Service Status:${NC}"
echo -e "   Blockchain: http://localhost:8545"
echo -e "   Backend API: http://localhost:3001"
echo -e "   Frontend: http://localhost:3000"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"

# Wait for user to stop
trap "echo -e '${YELLOW}🛑 Stopping all services...${NC}'; kill $HARDHAT_PID $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT

# Keep script running
wait
