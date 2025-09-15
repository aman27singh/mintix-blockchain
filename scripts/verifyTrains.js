const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("🔍 Verifying Train Count");
  console.log("================================================\n");

  // Read contract addresses
  const envPath = path.join(__dirname, '../.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  const bookingAddressMatch = envContent.match(/BOOKING_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  const bookingAddress = bookingAddressMatch[1];
  
  console.log("📝 TicketBooking Contract:", bookingAddress);

  // Get contract instance
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress);

  console.log("\n🚂 Checking Available Trains:");
  console.log("=====================================");
  
  let trainCount = 0;
  
  // Try to get info for trains 1-10 (just to be thorough)
  for (let trainId = 1; trainId <= 10; trainId++) {
    try {
      const trainInfo = await ticketBooking.getTrainInfo(trainId);
      trainCount++;
      console.log(`\n✅ Train ${trainId} Found:`);
      console.log(`   Number: ${trainInfo.trainNumber}`);
      console.log(`   Route: ${trainInfo.route}`);
      console.log(`   From: ${trainInfo.departure}`);
      console.log(`   To: ${trainInfo.arrival}`);
      console.log(`   Available Seats: ${trainInfo.availableSeats}/${trainInfo.totalSeats}`);
      console.log(`   Departure: ${new Date(trainInfo.departureTime.toNumber() * 1000).toLocaleString()}`);
    } catch (error) {
      // Train doesn't exist, continue checking
      if (trainId === 1) {
        console.log("❌ No trains found at all!");
      }
      break;
    }
  }
  
  console.log("\n=====================================");
  console.log(`📊 Total Trains Found: ${trainCount}`);
  
  if (trainCount === 1) {
    console.log("✅ CORRECT: Only ONE train exists as requested!");
  } else if (trainCount === 0) {
    console.log("⚠️ WARNING: No trains found. Need to add one.");
  } else {
    console.log(`⚠️ WARNING: Found ${trainCount} trains instead of 1!`);
    console.log("   You requested only 1 train (Delhi → Mumbai)");
  }

  // Also check queue status for the train
  if (trainCount > 0) {
    const queueAddressMatch = envContent.match(/QUEUE_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
    const queueAddress = queueAddressMatch[1];
    
    const QueueManager = await ethers.getContractFactory("QueueManager");
    const queueManager = QueueManager.attach(queueAddress);
    
    console.log("\n📋 Queue Status for Train 1:");
    const queueInfo = await queueManager.getQueueInfo(1);
    console.log(`   Current Turn: Position ${queueInfo.currentTurn}`);
    console.log(`   Total in Queue: ${queueInfo.totalInQueue}`);
    console.log(`   Booking Window: ${queueInfo.bookingWindow} seconds`);
    
    // Check your position
    const yourAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
    const yourPosition = await queueManager.getQueuePosition(yourAddress, 1);
    const peopleAhead = await queueManager.getPeopleAhead(yourAddress, 1);
    
    if (yourPosition.toNumber() > 0) {
      console.log(`\n👤 Your Queue Status:`);
      console.log(`   Position: ${yourPosition}`);
      console.log(`   People Ahead: ${peopleAhead}`);
    }
  }
}

main()
  .then(() => {
    console.log("\n✅ Verification complete!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
