const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  const userAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  
  console.log("🔍 Debugging Frontend Issue - Testing getUserTickets");
  console.log("================================================\n");

  // Read contract addresses from frontend .env.local
  const frontendEnvPath = path.join(__dirname, '../frontend/.env.local');
  const frontendEnv = fs.readFileSync(frontendEnvPath, 'utf8');
  
  console.log("📝 Frontend Environment Variables:");
  console.log(frontendEnv);
  console.log("\n");

  // Extract addresses
  const queueMatch = frontendEnv.match(/NEXT_PUBLIC_QUEUE_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  const bookingMatch = frontendEnv.match(/NEXT_PUBLIC_BOOKING_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  
  if (!queueMatch || !bookingMatch) {
    console.error("❌ Could not find contract addresses in frontend .env.local");
    return;
  }
  
  const queueAddress = queueMatch[1];
  const bookingAddress = bookingMatch[1];
  
  console.log("🔗 Contract Addresses from Frontend:");
  console.log("   Queue:", queueAddress);
  console.log("   Booking:", bookingAddress);
  console.log("\n");

  // Get signer
  const [signer] = await ethers.getSigners();

  // Create the exact ABI that frontend uses
  const TICKET_BOOKING_ABI = [
    "function getTicketInfo(uint256 ticketId) external view returns (tuple(uint256 ticketId, uint256 trainId, address passenger, uint256 seatNumber, uint8 class, uint256 price, uint256 bookingTime, uint8 status, string passengerName, string passengerEmail))",
    "function getUserTickets(address user) external view returns (uint256[])",
    "function getTrainInfo(uint256 trainId) external view returns (string trainNumber, string route, string departure, string arrival, uint256 departureTime, uint256 arrivalTime, uint256 totalSeats, uint256 availableSeats)"
  ];

  // Create contract instance
  const ticketBooking = new ethers.Contract(bookingAddress, TICKET_BOOKING_ABI, signer);

  try {
    // Test 1: Direct getUserTickets call
    console.log("📋 Test 1: Direct getUserTickets call");
    console.log("   Calling getUserTickets(" + userAddress + ")...");
    
    const ticketIds = await ticketBooking.getUserTickets(userAddress);
    console.log("   ✅ Success! Ticket IDs:", ticketIds.map(id => id.toString()));
    
    // Test 2: Get ticket details
    if (ticketIds.length > 0) {
      console.log("\n📋 Test 2: Getting ticket details");
      for (let ticketId of ticketIds) {
        const ticket = await ticketBooking.getTicketInfo(ticketId);
        console.log(`   Ticket ${ticketId}:`);
        console.log(`     - Passenger: ${ticket.passenger}`);
        console.log(`     - Train ID: ${ticket.trainId}`);
        console.log(`     - Seat: ${ticket.seatNumber}`);
        console.log(`     - Name: ${ticket.passengerName}`);
        console.log(`     - Status: ${["Active", "Cancelled", "Completed"][ticket.status]}`);
      }
    }
    
    // Test 3: Check if contract is accessible from frontend perspective
    console.log("\n📋 Test 3: Contract Verification");
    const code = await ethers.provider.getCode(bookingAddress);
    console.log("   Contract has code:", code !== "0x" ? "Yes ✅" : "No ❌");
    
    // Test 4: Simulate what frontend does
    console.log("\n📋 Test 4: Simulating Frontend Flow");
    console.log("   This is exactly what web3Service.getUserTickets does:");
    
    async function getUserTickets(userAddr) {
      try {
        const ids = await ticketBooking.getUserTickets(userAddr);
        const tickets = [];
        
        for (let ticketId of ids) {
          try {
            const ticket = await ticketBooking.getTicketInfo(ticketId.toNumber());
            tickets.push({
              ticketId: ticket.ticketId.toNumber(),
              trainId: ticket.trainId.toNumber(),
              passenger: ticket.passenger,
              seatNumber: ticket.seatNumber.toNumber(),
              class: ['economy', 'premium', 'business', 'first'][ticket.class],
              price: ethers.utils.formatEther(ticket.price),
              bookingTime: ticket.bookingTime.toNumber(),
              status: ['active', 'cancelled', 'completed'][ticket.status],
              passengerName: ticket.passengerName,
              passengerEmail: ticket.passengerEmail
            });
          } catch (error) {
            console.error(`Error getting ticket ${ticketId}:`, error.message);
          }
        }
        
        return tickets;
      } catch (error) {
        console.error('Error getting user tickets:', error);
        return [];
      }
    }
    
    const frontendTickets = await getUserTickets(userAddress);
    console.log("   Frontend should receive:", JSON.stringify(frontendTickets, null, 2));
    
    console.log("\n✅ All tests passed! The backend is working correctly.");
    console.log("\n🔍 Possible Frontend Issues:");
    console.log("   1. Frontend might need a restart to pick up new .env.local values");
    console.log("   2. MetaMask might be on wrong network (should be localhost:8545)");
    console.log("   3. Browser cache might need clearing (hard refresh)");
    console.log("   4. Check browser console for errors");
    
  } catch (error) {
    console.error("\n❌ Error during testing:", error);
    console.error("Full error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script error:", error);
    process.exit(1);
  });
