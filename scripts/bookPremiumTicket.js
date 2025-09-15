const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  const userAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  
  console.log("💎 Booking a premium 1 ETH ticket");
  console.log("================================================\n");

  // Read contract addresses
  const envPath = path.join(__dirname, '../.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  const bookingAddressMatch = envContent.match(/BOOKING_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  const queueAddressMatch = envContent.match(/QUEUE_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  
  const bookingAddress = bookingAddressMatch[1];
  const queueAddress = queueAddressMatch[1];

  // Get signers
  const signers = await ethers.getSigners();
  const userSigner = signers[1]; // Account #1
  
  console.log("👤 User account:", userSigner.address);
  const balance = await userSigner.getBalance();
  console.log("💰 User balance:", ethers.utils.formatEther(balance), "ETH");

  // Get contract instances
  const QueueManager = await ethers.getContractFactory("QueueManager");
  const queueManager = QueueManager.attach(queueAddress).connect(userSigner);
  
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress).connect(userSigner);

  const trainId = 3; // The premium train we just added

  try {
    // Step 1: Get train info to show prices
    console.log("\n📊 Premium Train Information:");
    const trainInfo = await ticketBooking.getTrainInfo(trainId);
    console.log("   Train:", trainInfo.trainNumber);
    console.log("   Route:", trainInfo.route);
    console.log("   Available Seats:", trainInfo.availableSeats.toString() + "/" + trainInfo.totalSeats.toString());
    
    // Step 2: Join queue
    console.log("\n1️⃣ Joining queue for premium train...");
    const joinTx = await queueManager.joinQueue(trainId);
    await joinTx.wait();
    console.log("✅ Joined queue successfully!");
    
    // Step 3: Start turn
    console.log("\n2️⃣ Starting turn...");
    const startTx = await queueManager.startNextTurn(trainId);
    await startTx.wait();
    console.log("✅ Turn started!");
    
    // Step 4: Book ticket with 1 ETH
    console.log("\n3️⃣ Booking premium ticket (1 ETH)...");
    const seatNumber = 1; // First economy seat
    const passengerName = "Premium Passenger";
    const passengerEmail = "premium@example.com";
    const price = ethers.utils.parseEther("1.0"); // 1 ETH for economy class
    
    console.log("   Seat: #" + seatNumber + " (Economy Class)");
    console.log("   Price: 1 ETH");
    console.log("   Sending transaction...");
    
    const bookTx = await ticketBooking.bookTicket(
      trainId,
      seatNumber,
      passengerName,
      passengerEmail,
      { 
        value: price,
        gasLimit: 1000000 
      }
    );
    
    console.log("⏳ Waiting for confirmation...");
    const receipt = await bookTx.wait();
    console.log("✅ Premium ticket booked successfully!");
    console.log("   Transaction hash:", receipt.transactionHash);
    console.log("   Gas used:", receipt.gasUsed.toString());
    
    // Extract ticket ID
    const event = receipt.events?.find(e => e.event === 'TicketBooked');
    if (event) {
      const ticketId = event.args.ticketId.toString();
      console.log("   🎫 Ticket ID:", ticketId);
      
      // Get ticket details
      const ticket = await ticketBooking.getTicketInfo(ticketId);
      console.log("\n📋 Ticket Details:");
      console.log("   Train:", trainInfo.trainNumber);
      console.log("   Seat:", ticket.seatNumber.toString());
      console.log("   Price Paid:", ethers.utils.formatEther(ticket.price), "ETH");
      console.log("   Passenger:", ticket.passengerName);
    }
    
    // Check total tickets and balance
    console.log("\n4️⃣ Summary:");
    const userTickets = await ticketBooking.getUserTickets(userSigner.address);
    console.log("   Total tickets owned:", userTickets.length);
    console.log("   All ticket IDs:", userTickets.map(t => t.toString()).join(", "));
    
    const newBalance = await userSigner.getBalance();
    const spent = balance.sub(newBalance);
    console.log("   Balance before:", ethers.utils.formatEther(balance), "ETH");
    console.log("   Balance after:", ethers.utils.formatEther(newBalance), "ETH");
    console.log("   Total spent:", ethers.utils.formatEther(spent), "ETH");
    
    console.log("\n✅ Successfully booked a 1 ETH premium ticket!");
    console.log("🌐 Refresh your My Bookings page to see all 3 tickets!");
    
  } catch (error) {
    console.error("\n❌ Error:", error.message);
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
