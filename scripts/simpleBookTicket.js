const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  // The wallet you're using (Account #1 from Hardhat)
  const userAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  
  console.log("🎫 Booking a test ticket for wallet:", userAddress);
  console.log("================================================\n");

  // Read contract addresses
  const envPath = path.join(__dirname, '../.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  const bookingAddressMatch = envContent.match(/BOOKING_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  const queueAddressMatch = envContent.match(/QUEUE_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  
  if (!bookingAddressMatch || !queueAddressMatch) {
    console.error("❌ Could not find contract addresses in .env");
    return;
  }
  
  const bookingAddress = bookingAddressMatch[1];
  const queueAddress = queueAddressMatch[1];
  
  console.log("📝 Contract Addresses:");
  console.log("   TicketBooking:", bookingAddress);
  console.log("   QueueManager:", queueAddress);

  // Get the second signer (index 1) which is the wallet you're using
  const signers = await ethers.getSigners();
  const userSigner = signers[1]; // This is account 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
  
  console.log("👤 User account:", userSigner.address);
  console.log("💰 User balance:", ethers.utils.formatEther(await userSigner.getBalance()), "ETH\n");

  // Get contract instances with user's signer
  const QueueManager = await ethers.getContractFactory("QueueManager");
  const queueManager = QueueManager.attach(queueAddress).connect(userSigner);
  
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress).connect(userSigner);

  const trainId = 1; // The train we added

  try {
    // Check if already in queue
    const position = await queueManager.getQueuePosition(userSigner.address, trainId);
    
    if (position.toNumber() === 0) {
      // Step 1: Join the queue if not already in
      console.log("1️⃣ Joining queue for train", trainId, "...");
      const joinTx = await queueManager.joinQueue(trainId);
      await joinTx.wait();
      console.log("✅ Joined queue successfully!");
    } else {
      console.log("1️⃣ Already in queue at position", position.toString());
    }
    
    // Step 2: Start the next turn to make it the user's turn
    console.log("\n2️⃣ Starting next turn in queue...");
    const startTx = await queueManager.startNextTurn(trainId);
    await startTx.wait();
    console.log("✅ Turn started!");
    
    // Check if it's user's turn now
    const isUserTurn = await queueManager.isUserTurn(userSigner.address, trainId);
    console.log("⏰ Is it your turn now?", isUserTurn);
    
    // Step 3: Book a ticket
    console.log("\n3️⃣ Booking ticket...");
    const seatNumber = 1; // First seat
    const passengerName = "Test User";
    const passengerEmail = "test@example.com";
    const price = ethers.utils.parseEther("0.01"); // Economy price
    
    const bookTx = await ticketBooking.bookTicket(
      trainId,
      seatNumber,
      passengerName,
      passengerEmail,
      { value: price, gasLimit: 1000000 }
    );
    
    console.log("⏳ Transaction sent, waiting for confirmation...");
    const receipt = await bookTx.wait();
    console.log("✅ Ticket booked successfully!");
    console.log("   Transaction hash:", receipt.transactionHash);
    console.log("   Gas used:", receipt.gasUsed.toString());
    
    // Extract ticket ID from events
    const event = receipt.events?.find(e => e.event === 'TicketBooked');
    if (event) {
      const ticketId = event.args.ticketId.toString();
      console.log("   🎫 Ticket ID:", ticketId);
    }
    
    // Check user's tickets
    console.log("\n4️⃣ Checking user's total tickets...");
    const userTickets = await ticketBooking.getUserTickets(userSigner.address);
    console.log("   Total tickets owned:", userTickets.length);
    console.log("   Ticket IDs:", userTickets.map(t => t.toString()).join(", "));
    
    console.log("\n✅ Ticket booking completed successfully!");
    console.log("🌐 Now refresh your My Bookings page to see the ticket!");
    
  } catch (error) {
    console.error("\n❌ Error during booking process:", error.message);
    if (error.reason) {
      console.error("   Reason:", error.reason);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script error:", error);
    process.exit(1);
  });
