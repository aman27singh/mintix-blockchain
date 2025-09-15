const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  const userAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  
  console.log("🎫 Booking a second ticket for testing");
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
  const deployer = signers[0];
  const userSigner = signers[1];
  
  console.log("👤 User account:", userSigner.address);

  // Get contract instances
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress);
  
  const QueueManager = await ethers.getContractFactory("QueueManager");
  const queueManager = QueueManager.attach(queueAddress);

  try {
    // Step 1: Add a second train (as deployer)
    console.log("\n1️⃣ Adding a second train...");
    const train = {
      trainNumber: "EXPRESS002",
      route: "Delhi → Mumbai",
      departure: "New Delhi Station",
      arrival: "Mumbai Central",
      departureTime: Math.floor(Date.now() / 1000) + 48 * 3600, // Day after tomorrow
      arrivalTime: Math.floor(Date.now() / 1000) + 56 * 3600, // + 8 hours
      totalSeats: 30,
      seatDistribution: [15, 8, 5, 2],
      prices: [
        ethers.utils.parseEther("0.012"),
        ethers.utils.parseEther("0.025"),
        ethers.utils.parseEther("0.04"),
        ethers.utils.parseEther("0.06"),
      ]
    };
    
    const addTrainTx = await ticketBooking.connect(deployer).addTrain(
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
    console.log("✅ Train EXPRESS002 added successfully!");
    
    // Step 2: Book ticket on the FIRST train (different seat)
    const trainId = 1; // First train
    const seatNumber = 5; // Different seat
    
    console.log("\n2️⃣ Booking another ticket on TEST001...");
    
    // Join queue
    const joinTx = await queueManager.connect(userSigner).joinQueue(trainId);
    await joinTx.wait();
    console.log("✅ Joined queue");
    
    // Start turn
    const startTx = await queueManager.connect(userSigner).startNextTurn(trainId);
    await startTx.wait();
    console.log("✅ Turn started");
    
    // Book ticket
    const price = ethers.utils.parseEther("0.01");
    const bookTx = await ticketBooking.connect(userSigner).bookTicket(
      trainId,
      seatNumber,
      "Second Booking",
      "user@test.com",
      { value: price, gasLimit: 1000000 }
    );
    
    const receipt = await bookTx.wait();
    console.log("✅ Second ticket booked successfully!");
    
    // Extract ticket ID
    const event = receipt.events?.find(e => e.event === 'TicketBooked');
    if (event) {
      console.log("   🎫 Ticket ID:", event.args.ticketId.toString());
    }
    
    // Check total tickets
    console.log("\n3️⃣ Checking total tickets...");
    const userTickets = await ticketBooking.getUserTickets(userSigner.address);
    console.log("   Total tickets owned:", userTickets.length);
    console.log("   Ticket IDs:", userTickets.map(t => t.toString()).join(", "));
    
    // Show available trains
    console.log("\n📊 Available Trains:");
    for (let i = 1; i <= 2; i++) {
      try {
        const trainInfo = await ticketBooking.getTrainInfo(i);
        console.log(`   Train ${i}: ${trainInfo.trainNumber} - ${trainInfo.route}`);
        console.log(`   Available Seats: ${trainInfo.availableSeats}/${trainInfo.totalSeats}`);
      } catch (e) {
        break;
      }
    }
    
    console.log("\n✅ You now have 2 tickets!");
    console.log("🌐 Refresh your My Bookings page to see both tickets!");
    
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
