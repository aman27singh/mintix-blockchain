const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("🚀 Setting up Queue Simulation with Multiple Users");
  console.log("================================================\n");

  // Step 1: Deploy fresh contracts
  console.log("📦 Step 1: Deploying fresh contracts...");
  
  const [deployer, user1, user2, user3, user4] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);
  console.log("User 1 (You):", user1.address);
  console.log("User 2:", user2.address);
  console.log("User 3:", user3.address);
  console.log("User 4:", user4.address);

  // Deploy QueueManager
  const QueueManager = await ethers.getContractFactory("QueueManager");
  const queueManager = await QueueManager.deploy();
  await queueManager.deployed();
  console.log("✅ QueueManager deployed to:", queueManager.address);

  // Deploy TicketBooking
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = await TicketBooking.deploy(queueManager.address);
  await ticketBooking.deployed();
  console.log("✅ TicketBooking deployed to:", ticketBooking.address);

  // Update .env files with new addresses
  const updateEnvFiles = () => {
    // Update main .env
    const envPath = path.join(__dirname, '../.env');
    let envContent = fs.readFileSync(envPath, 'utf8');
    envContent = envContent.replace(/QUEUE_CONTRACT_ADDRESS=.*/, `QUEUE_CONTRACT_ADDRESS=${queueManager.address}`);
    envContent = envContent.replace(/BOOKING_CONTRACT_ADDRESS=.*/, `BOOKING_CONTRACT_ADDRESS=${ticketBooking.address}`);
    fs.writeFileSync(envPath, envContent);

    // Update frontend .env.local
    const frontendEnvPath = path.join(__dirname, '../frontend/.env.local');
    let frontendEnvContent = fs.readFileSync(frontendEnvPath, 'utf8');
    frontendEnvContent = frontendEnvContent.replace(/NEXT_PUBLIC_QUEUE_CONTRACT_ADDRESS=.*/, `NEXT_PUBLIC_QUEUE_CONTRACT_ADDRESS=${queueManager.address}`);
    frontendEnvContent = frontendEnvContent.replace(/NEXT_PUBLIC_BOOKING_CONTRACT_ADDRESS=.*/, `NEXT_PUBLIC_BOOKING_CONTRACT_ADDRESS=${ticketBooking.address}`);
    fs.writeFileSync(frontendEnvPath, frontendEnvContent);

    // Update backend .env
    const backendEnvPath = path.join(__dirname, '../backend/.env');
    if (fs.existsSync(backendEnvPath)) {
      let backendEnvContent = fs.readFileSync(backendEnvPath, 'utf8');
      backendEnvContent = backendEnvContent.replace(/QUEUE_CONTRACT_ADDRESS=.*/, `QUEUE_CONTRACT_ADDRESS=${queueManager.address}`);
      backendEnvContent = backendEnvContent.replace(/BOOKING_CONTRACT_ADDRESS=.*/, `BOOKING_CONTRACT_ADDRESS=${ticketBooking.address}`);
      fs.writeFileSync(backendEnvPath, backendEnvContent);
    }
  };

  updateEnvFiles();
  console.log("✅ Updated all .env files with new contract addresses");

  // Step 2: Add ONE train (Delhi to Mumbai)
  console.log("\n📦 Step 2: Adding Delhi to Mumbai train...");
  
  const train = {
    trainNumber: "RAJDHANI",
    route: "Delhi → Mumbai",
    departure: "New Delhi Railway Station",
    arrival: "Mumbai Central",
    departureTime: Math.floor(Date.now() / 1000) + 24 * 3600, // Tomorrow
    arrivalTime: Math.floor(Date.now() / 1000) + 36 * 3600, // Tomorrow + 12 hours
    totalSeats: 100,
    seatDistribution: [50, 30, 15, 5], // economy, premium, business, first
    prices: [
      ethers.utils.parseEther("0.05"),  // economy
      ethers.utils.parseEther("0.1"),   // premium
      ethers.utils.parseEther("0.2"),   // business
      ethers.utils.parseEther("0.5"),   // first
    ]
  };

  const addTrainTx = await ticketBooking.addTrain(
    train.trainNumber,
    train.route,
    train.departure,
    train.arrival,
    train.departureTime,
    train.arrivalTime,
    train.totalSeats,
    train.seatDistribution,
    train.prices
  );
  await addTrainTx.wait();
  console.log("✅ Train added: RAJDHANI (Delhi → Mumbai)");
  console.log("   Train ID: 1");
  console.log("   Total Seats: 100");
  console.log("   Departure:", new Date(train.departureTime * 1000).toLocaleString());

  // Step 3: Set booking window to 1 minute
  console.log("\n📦 Step 3: Setting booking window to 1 minute...");
  await queueManager.setBookingWindow(1, 60); // 60 seconds = 1 minute
  console.log("✅ Booking window set to 1 minute");

  // Step 4: Add multiple users to queue
  console.log("\n📦 Step 4: Adding users to queue...");
  
  const trainId = 1;
  
  // User 2 joins first
  console.log("Adding User 2 to queue...");
  const join2Tx = await queueManager.connect(user2).joinQueue(trainId);
  await join2Tx.wait();
  console.log("✅ User 2 joined - Position 1");

  // User 3 joins second
  console.log("Adding User 3 to queue...");
  const join3Tx = await queueManager.connect(user3).joinQueue(trainId);
  await join3Tx.wait();
  console.log("✅ User 3 joined - Position 2");

  // User 1 (You) joins third
  console.log("Adding User 1 (You) to queue...");
  const join1Tx = await queueManager.connect(user1).joinQueue(trainId);
  await join1Tx.wait();
  console.log("✅ User 1 (You) joined - Position 3");

  // User 4 joins fourth
  console.log("Adding User 4 to queue...");
  const join4Tx = await queueManager.connect(user4).joinQueue(trainId);
  await join4Tx.wait();
  console.log("✅ User 4 joined - Position 4");

  // Step 5: Start the first turn
  console.log("\n📦 Step 5: Starting the queue...");
  const startTx = await queueManager.startNextTurn(trainId);
  await startTx.wait();
  console.log("✅ Queue started - User 2's turn now");

  // Step 6: Check queue status
  console.log("\n📊 Current Queue Status:");
  console.log("=====================================");
  
  const queueInfo = await queueManager.getQueueInfo(trainId);
  console.log("Current Turn:", queueInfo.currentTurn.toString());
  console.log("Total in Queue:", queueInfo.totalInQueue.toString());
  console.log("Booking Window:", queueInfo.bookingWindow.toString(), "seconds");
  
  const user1Position = await queueManager.getQueuePosition(user1.address, trainId);
  const peopleAhead = await queueManager.getPeopleAhead(user1.address, trainId);
  
  console.log("\nYour Status (User 1):");
  console.log("  Position:", user1Position.toString());
  console.log("  People Ahead:", peopleAhead.toString());
  console.log("  Estimated Wait:", peopleAhead.toString(), "minute(s)");
  console.log("  Your Turn:", await queueManager.isUserTurn(user1.address, trainId) ? "Yes" : "No");

  console.log("\n🎯 Queue Simulation Ready!");
  console.log("================================================");
  console.log("📋 Summary:");
  console.log("  • 1 Train: RAJDHANI (Delhi → Mumbai)");
  console.log("  • 4 Users in queue");
  console.log("  • You are at position 3 with 2 people ahead");
  console.log("  • Booking window: 1 minute per person");
  console.log("  • Current turn: User at position 1");
  console.log("\n💡 How the queue works:");
  console.log("  1. Each person has 1 minute to book when their turn comes");
  console.log("  2. After booking or timeout, turn moves to next person");
  console.log("  3. When it's your turn, you can book a ticket");
  console.log("\n🌐 Frontend should show:");
  console.log("  • Your Position: 3");
  console.log("  • People Ahead: 2");
  console.log("  • Estimated Wait: 2 minutes");
  console.log("\n⚠️ IMPORTANT: Restart the frontend to load new contracts:");
  console.log("  1. Stop frontend (Ctrl+C)");
  console.log("  2. Run: cd frontend && npm run dev");
}

main()
  .then(() => {
    console.log("\n✅ Setup complete!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
