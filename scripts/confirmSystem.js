const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');
const http = require('http');

async function checkPort(port) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: port,
      path: '/',
      method: 'GET',
      timeout: 1000
    };

    const req = http.request(options, (res) => {
      resolve(true);
    });

    req.on('error', () => {
      resolve(false);
    });

    req.on('timeout', () => {
      resolve(false);
    });

    req.end();
  });
}

async function main() {
  console.log("🔍 COMPLETE SYSTEM CONFIRMATION");
  console.log("================================================\n");

  // 1. Check Services
  console.log("1️⃣ SERVICE STATUS CHECK:");
  console.log("----------------------------------");
  
  const blockchain = await checkPort(8545);
  const backend = await checkPort(3001);
  const frontend = await checkPort(3000);
  
  console.log(`   Blockchain (8545): ${blockchain ? '✅ RUNNING' : '❌ NOT RUNNING'}`);
  console.log(`   Backend (3001):    ${backend ? '✅ RUNNING' : '❌ NOT RUNNING'}`);
  console.log(`   Frontend (3000):   ${frontend ? '✅ RUNNING' : '❌ NOT RUNNING'}`);

  if (!blockchain) {
    console.log("\n❌ Blockchain not running. Cannot continue checks.");
    process.exit(1);
  }

  // 2. Check Contracts
  console.log("\n2️⃣ SMART CONTRACT CHECK:");
  console.log("----------------------------------");
  
  const envPath = path.join(__dirname, '../.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  const queueAddress = envContent.match(/QUEUE_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/)[1];
  const bookingAddress = envContent.match(/BOOKING_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/)[1];
  
  console.log(`   QueueManager:   ${queueAddress}`);
  console.log(`   TicketBooking:  ${bookingAddress}`);
  
  const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");
  const queueCode = await provider.getCode(queueAddress);
  const bookingCode = await provider.getCode(bookingAddress);
  
  console.log(`   Deployed:       ${queueCode !== "0x" && bookingCode !== "0x" ? '✅ YES' : '❌ NO'}`);

  // 3. Check Trains
  console.log("\n3️⃣ TRAIN VERIFICATION:");
  console.log("----------------------------------");
  
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress);
  
  let trainCount = 0;
  let trainDetails = null;
  
  for (let i = 1; i <= 5; i++) {
    try {
      const info = await ticketBooking.getTrainInfo(i);
      trainCount++;
      if (i === 1) {
        trainDetails = info;
      }
    } catch (e) {
      break;
    }
  }
  
  console.log(`   Total Trains:   ${trainCount === 1 ? '✅ 1 (Correct!)' : '❌ ' + trainCount + ' (Should be 1!)'}`);
  
  if (trainDetails) {
    console.log(`   Train Name:     ${trainDetails.trainNumber}`);
    console.log(`   Route:          ${trainDetails.route}`);
    console.log(`   From:           ${trainDetails.departure}`);
    console.log(`   To:             ${trainDetails.arrival}`);
    console.log(`   Seats:          ${trainDetails.availableSeats}/${trainDetails.totalSeats}`);
    
    const isCorrectRoute = trainDetails.route === "Delhi → Mumbai";
    console.log(`   Route Check:    ${isCorrectRoute ? '✅ Correct (Delhi → Mumbai)' : '❌ Wrong Route!'}`);
  }

  // 4. Check Queue
  console.log("\n4️⃣ QUEUE STATUS CHECK:");
  console.log("----------------------------------");
  
  const QueueManager = await ethers.getContractFactory("QueueManager");
  const queueManager = QueueManager.attach(queueAddress);
  
  const queueInfo = await queueManager.getQueueInfo(1);
  console.log(`   Total in Queue: ${queueInfo.totalInQueue}`);
  console.log(`   Current Turn:   Position ${queueInfo.currentTurn}`);
  console.log(`   Booking Window: ${queueInfo.bookingWindow} seconds`);
  
  // 5. Check Your Position
  console.log("\n5️⃣ YOUR WALLET STATUS:");
  console.log("----------------------------------");
  
  const yourAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  console.log(`   Wallet Address: ${yourAddress}`);
  
  const yourPosition = await queueManager.getQueuePosition(yourAddress, 1);
  const peopleAhead = await queueManager.getPeopleAhead(yourAddress, 1);
  const isYourTurn = await queueManager.isUserTurn(yourAddress, 1);
  
  console.log(`   Your Position:  ${yourPosition > 0 ? yourPosition : 'Not in queue'}`);
  console.log(`   People Ahead:   ${peopleAhead}`);
  console.log(`   Your Turn:      ${isYourTurn ? '✅ YES' : '❌ No'}`);
  
  const balance = await provider.getBalance(yourAddress);
  console.log(`   ETH Balance:    ${ethers.utils.formatEther(balance)} ETH`);
  
  const userTickets = await ticketBooking.getUserTickets(yourAddress);
  console.log(`   Tickets Owned:  ${userTickets.length}`);

  // Final Summary
  console.log("\n================================================");
  console.log("📊 FINAL CONFIRMATION:");
  console.log("================================================");
  
  const allChecks = {
    "Blockchain Running": blockchain,
    "Backend Running": backend,
    "Frontend Running": frontend,
    "Contracts Deployed": queueCode !== "0x" && bookingCode !== "0x",
    "Only 1 Train": trainCount === 1,
    "Correct Route (Delhi→Mumbai)": trainDetails && trainDetails.route === "Delhi → Mumbai",
    "Queue Active": queueInfo.totalInQueue.toNumber() > 0,
    "You're in Queue": yourPosition.toNumber() === 3,
    "2 People Ahead": peopleAhead.toNumber() === 2
  };
  
  let allPassed = true;
  for (const [check, passed] of Object.entries(allChecks)) {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
    if (!passed) allPassed = false;
  }
  
  console.log("\n================================================");
  if (allPassed) {
    console.log("🎉 ALL SYSTEMS CONFIRMED - EVERYTHING WORKING!");
    console.log("\n📌 SUMMARY:");
    console.log("   • 1 Train only (RAJDHANI: Delhi → Mumbai)");
    console.log("   • You are position 3 in queue");
    console.log("   • 2 people ahead of you");
    console.log("   • 1 minute booking window per person");
    console.log("   • All services running properly");
  } else {
    console.log("⚠️ SOME CHECKS FAILED - See above for details");
  }
}

main()
  .then(() => {
    console.log("\n✅ Confirmation check complete!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
