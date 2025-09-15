const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log("🎮 Queue Simulation Controller");
  console.log("================================================\n");

  // Read contract addresses
  const envPath = path.join(__dirname, '../.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  const queueAddressMatch = envContent.match(/QUEUE_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  const bookingAddressMatch = envContent.match(/BOOKING_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  
  const queueAddress = queueAddressMatch[1];
  const bookingAddress = bookingAddressMatch[1];

  // Get signers
  const [deployer, user1, user2, user3, user4] = await ethers.getSigners();
  
  // Get contracts
  const QueueManager = await ethers.getContractFactory("QueueManager");
  const queueManager = QueueManager.attach(queueAddress);
  
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress);
  
  const trainId = 1;
  const yourAddress = user1.address;

  // Function to display queue status
  const displayQueueStatus = async () => {
    console.log("\n📊 Current Queue Status:");
    console.log("=====================================");
    
    const queueInfo = await queueManager.getQueueInfo(trainId);
    console.log("Current Turn: Position", queueInfo.currentTurn.toString());
    console.log("Total in Queue:", queueInfo.totalInQueue.toString());
    
    const yourPosition = await queueManager.getQueuePosition(yourAddress, trainId);
    const peopleAhead = await queueManager.getPeopleAhead(yourAddress, trainId);
    const isYourTurn = await queueManager.isUserTurn(yourAddress, trainId);
    
    console.log("\n👤 Your Status:");
    console.log("  Your Position:", yourPosition.toString());
    console.log("  People Ahead:", peopleAhead.toString());
    console.log("  Estimated Wait:", peopleAhead.toNumber() + " minute(s)");
    console.log("  Is Your Turn:", isYourTurn ? "✅ YES - You can book now!" : "❌ No - Please wait");
    
    return { yourPosition, peopleAhead, isYourTurn };
  };

  // Initial status
  console.log("🚀 Starting Queue Simulation");
  console.log("Your wallet address:", yourAddress);
  await displayQueueStatus();

  // Simulate User 2 booking (Position 1)
  console.log("\n⏳ Simulating User 2 booking (Position 1)...");
  console.log("   User 2 is booking their ticket...");
  
  const bookTx2 = await ticketBooking.connect(user2).bookTicket(
    trainId,
    1, // Seat number
    "User Two",
    "user2@test.com",
    { value: ethers.utils.parseEther("0.05") }
  );
  await bookTx2.wait();
  console.log("   ✅ User 2 booked successfully!");
  
  // Queue automatically advances to next person
  console.log("\n🔄 Queue advancing to next person...");
  await sleep(1000);
  
  // Start turn for User 3
  const startTx3 = await queueManager.startNextTurn(trainId);
  await startTx3.wait();
  
  await displayQueueStatus();
  console.log("\n💡 Notice: You moved from position 3 to position 3 (but now only 1 person ahead!)");

  // Simulate User 3 booking (Position 2)
  console.log("\n⏳ Simulating User 3 booking (Position 2)...");
  console.log("   User 3 is booking their ticket...");
  
  const bookTx3 = await ticketBooking.connect(user3).bookTicket(
    trainId,
    2, // Seat number
    "User Three",
    "user3@test.com",
    { value: ethers.utils.parseEther("0.05") }
  );
  await bookTx3.wait();
  console.log("   ✅ User 3 booked successfully!");
  
  // Start YOUR turn
  console.log("\n🔄 Queue advancing to YOUR turn...");
  const startTxYour = await queueManager.startNextTurn(trainId);
  await startTxYour.wait();
  
  const finalStatus = await displayQueueStatus();
  
  if (finalStatus.isYourTurn) {
    console.log("\n🎉 IT'S YOUR TURN NOW!");
    console.log("================================================");
    console.log("✅ You can now book your ticket!");
    console.log("   • Go to the frontend");
    console.log("   • You should see 'Book Ticket' button enabled");
    console.log("   • You have 1 minute to complete booking");
    console.log("   • Choose any available seat");
    
    // Book a ticket for you automatically
    console.log("\n📝 Auto-booking a ticket for demonstration...");
    const bookTxYour = await ticketBooking.connect(user1).bookTicket(
      trainId,
      10, // Seat number
      "Your Name",
      "you@example.com",
      { value: ethers.utils.parseEther("0.05") }
    );
    await bookTxYour.wait();
    console.log("✅ Your ticket booked successfully!");
    console.log("   Seat: 10");
    console.log("   Train: RAJDHANI (Delhi → Mumbai)");
    
    // Check your tickets
    const yourTickets = await ticketBooking.getUserTickets(yourAddress);
    console.log("\n🎫 Your Tickets:");
    console.log("   Total tickets:", yourTickets.length);
    console.log("   Ticket IDs:", yourTickets.map(t => t.toString()).join(", "));
  }

  console.log("\n================================================");
  console.log("✅ Queue Simulation Complete!");
  console.log("\n📋 Final Summary:");
  console.log("  • Train has 100 seats total");
  console.log("  • 3 tickets booked so far");
  console.log("  • 97 seats still available");
  console.log("  • User 4 is still in queue (position 4)");
  console.log("\n🌐 Check the frontend to see:");
  console.log("  • Updated queue status");
  console.log("  • Your booked ticket in 'My Bookings'");
  console.log("  • Available seats for booking");
}

main()
  .then(() => {
    console.log("\n✅ Simulation ended successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
