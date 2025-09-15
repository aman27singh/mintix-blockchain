const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  const userAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  
  console.log("🔍 Checking and clearing queue status for:", userAddress);
  console.log("================================================\n");

  // Read contract addresses
  const envPath = path.join(__dirname, '../.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  const queueAddressMatch = envContent.match(/QUEUE_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  const bookingAddressMatch = envContent.match(/BOOKING_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  
  const queueAddress = queueAddressMatch[1];
  const bookingAddress = bookingAddressMatch[1];
  
  console.log("📝 Contract Addresses:");
  console.log("   Queue:", queueAddress);
  console.log("   Booking:", bookingAddress);

  // Get signers
  const signers = await ethers.getSigners();
  const userSigner = signers[1]; // Account #1
  
  // Get contract instances
  const QueueManager = await ethers.getContractFactory("QueueManager");
  const queueManager = QueueManager.attach(queueAddress);
  
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress);

  try {
    console.log("\n📊 Checking Queue Status:");
    console.log("=====================================");
    
    // Check all trains for queue status
    for (let trainId = 1; trainId <= 3; trainId++) {
      try {
        const trainInfo = await ticketBooking.getTrainInfo(trainId);
        console.log(`\nTrain ${trainId}: ${trainInfo.trainNumber}`);
        
        // Check queue position
        const position = await queueManager.getQueuePosition(userAddress, trainId);
        if (position.toNumber() > 0) {
          console.log(`  ⚠️ You are in queue at position: ${position}`);
          
          // Check if it's your turn
          const isYourTurn = await queueManager.isUserTurn(userAddress, trainId);
          console.log(`  Is it your turn? ${isYourTurn}`);
          
          if (position.toNumber() > 0 && !isYourTurn) {
            // Try to leave queue
            console.log(`  🔄 Attempting to leave queue...`);
            try {
              const leaveTx = await queueManager.connect(userSigner).leaveQueue(trainId);
              await leaveTx.wait();
              console.log(`  ✅ Successfully left queue for train ${trainId}`);
            } catch (leaveError) {
              console.log(`  ❌ Could not leave queue: ${leaveError.reason || leaveError.message}`);
            }
          }
        } else {
          console.log(`  ✅ Not in queue`);
        }
        
        // Check queue info
        const queueInfo = await queueManager.getQueueInfo(trainId);
        console.log(`  Queue info: Turn ${queueInfo.currentTurn}, Total in queue: ${queueInfo.totalInQueue}`);
        
      } catch (error) {
        // Train doesn't exist
        break;
      }
    }
    
    console.log("\n📋 Summary:");
    console.log("=====================================");
    console.log("✅ Queue status checked for all trains");
    console.log("\n💡 Tips for successful booking through MetaMask:");
    console.log("   1. Make sure you're NOT already in a queue");
    console.log("   2. Join queue first, then wait for your turn");
    console.log("   3. When it's your turn, book quickly (you have 10 minutes)");
    console.log("   4. Make sure the seat you want is available");
    console.log("   5. Send enough ETH for the ticket price");
    console.log("\n🔧 MetaMask Settings to Check:");
    console.log("   - Network: Localhost 8545");
    console.log("   - Chain ID: 31337");
    console.log("   - Account: " + userAddress);
    console.log("   - Has enough ETH for gas and ticket price");
    
  } catch (error) {
    console.error("\n❌ Error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script error:", error);
    process.exit(1);
  });
