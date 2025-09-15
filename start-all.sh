#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting Railway Blockchain Booking System${NC}"
echo -e "${BLUE}============================================${NC}\n"

# Function to check if port is in use
check_port() {
    lsof -i :$1 > /dev/null 2>&1
    return $?
}

# Kill any existing processes
echo -e "${YELLOW}🔄 Cleaning up existing processes...${NC}"
pkill -f "hardhat node" 2>/dev/null
pkill -f "nodemon" 2>/dev/null
pkill -f "next" 2>/dev/null
sleep 2

# Start Hardhat node
echo -e "${GREEN}1. Starting Hardhat Blockchain...${NC}"
cd /Users/aarushisingh/railway-blockchain-booking
npx hardhat node > /tmp/hardhat.log 2>&1 &
HARDHAT_PID=$!

# Wait for Hardhat to start
sleep 3
if check_port 8545; then
    echo -e "   ✅ Blockchain running on http://localhost:8545"
else
    echo -e "   ${RED}❌ Failed to start blockchain${NC}"
    exit 1
fi

# Check if contracts need deployment
echo -e "\n${GREEN}2. Checking Smart Contracts...${NC}"
CONTRACT_CHECK=$(npx hardhat run scripts/checkUserTickets.js --network localhost 2>&1 | grep "Contract deployed" | tail -1)

if [[ $CONTRACT_CHECK == *"No"* ]] || [[ -z "$CONTRACT_CHECK" ]]; then
    echo -e "   📝 Deploying contracts..."
    npx hardhat run scripts/setupQueueSimulation.js --network localhost > /tmp/deploy.log 2>&1
    if [ $? -eq 0 ]; then
        echo -e "   ✅ Contracts deployed successfully"
    else
        echo -e "   ${RED}❌ Contract deployment failed${NC}"
        cat /tmp/deploy.log
        exit 1
    fi
else
    echo -e "   ✅ Contracts already deployed"
fi

# Start Backend
echo -e "\n${GREEN}3. Starting Backend Server...${NC}"
cd /Users/aarushisingh/railway-blockchain-booking/backend
npm run dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!

# Wait for backend to start
sleep 3
if check_port 3001; then
    echo -e "   ✅ Backend running on http://localhost:3001"
else
    echo -e "   ${RED}❌ Failed to start backend${NC}"
    cat /tmp/backend.log
fi

# Start Frontend
echo -e "\n${GREEN}4. Starting Frontend Application...${NC}"
cd /Users/aarushisingh/railway-blockchain-booking/frontend
npm run dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!

# Wait for frontend to start
sleep 5
if check_port 3000; then
    echo -e "   ✅ Frontend running on http://localhost:3000"
else
    echo -e "   ${RED}❌ Failed to start frontend${NC}"
    cat /tmp/frontend.log
fi

# Final status check
echo -e "\n${BLUE}============================================${NC}"
echo -e "${GREEN}📊 System Status:${NC}\n"

# Check each service
if check_port 8545; then
    echo -e "✅ Blockchain:    ${GREEN}RUNNING${NC} (port 8545)"
else
    echo -e "❌ Blockchain:    ${RED}NOT RUNNING${NC}"
fi

if check_port 3001; then
    echo -e "✅ Backend API:   ${GREEN}RUNNING${NC} (port 3001)"
else
    echo -e "❌ Backend API:   ${RED}NOT RUNNING${NC}"
fi

if check_port 3000; then
    echo -e "✅ Frontend:      ${GREEN}RUNNING${NC} (port 3000)"
else
    echo -e "❌ Frontend:      ${RED}NOT RUNNING${NC}"
fi

echo -e "\n${BLUE}============================================${NC}"
echo -e "${GREEN}🌐 Access Points:${NC}"
echo -e "   • Frontend:   ${BLUE}http://localhost:3000${NC}"
echo -e "   • Backend:    ${BLUE}http://localhost:3001${NC}"
echo -e "   • Blockchain: ${BLUE}http://localhost:8545${NC}"

echo -e "\n${GREEN}👤 Your Wallet:${NC}"
echo -e "   • Address: ${YELLOW}0x70997970C51812dc3A010C7d01b50e0d17dc79C8${NC}"
echo -e "   • Network: Localhost 8545"
echo -e "   • Chain ID: 31337"

echo -e "\n${YELLOW}💡 Next Steps:${NC}"
echo -e "   1. Open ${BLUE}http://localhost:3000${NC} in your browser"
echo -e "   2. Connect MetaMask with the wallet address above"
echo -e "   3. Make sure MetaMask is on Localhost 8545 network"
echo -e "   4. You should see the RAJDHANI train (Delhi → Mumbai)"

echo -e "\n${YELLOW}Press Ctrl+C to stop all services${NC}"

# Keep script running and handle cleanup
trap "echo -e '\n${YELLOW}Stopping all services...${NC}'; kill $HARDHAT_PID $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT

# Keep the script running
wait
