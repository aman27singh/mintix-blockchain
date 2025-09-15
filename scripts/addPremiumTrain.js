const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("🚂 Adding a premium train with 1 ETH tickets...");

  // Read contract addresses
  const envPath = path.join(__dirname, '../.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  const bookingAddressMatch = envContent.match(/BOOKING_CONTRACT_ADDRESS=(0x[a-fA-F0-9]+)/);
  if (!bookingAddressMatch) {
    console.error("❌ Could not find BOOKING_CONTRACT_ADDRESS in .env");
    return;
  }
  
  const bookingAddress = bookingAddressMatch[1];
  console.log("📝 Using TicketBooking contract at:", bookingAddress);

  const [deployer] = await ethers.getSigners();
  console.log("👤 Adding train with account:", deployer.address);

  // Get contract instance
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress);

  // Premium train with 1 ETH base price
  const train = {
    trainNumber: "PREMIUM001",
    route: "Mumbai → Delhi (Premium Express)",
    departure: "Mumbai Central",
    arrival: "New Delhi",
    departureTime: Math.floor(Date.now() / 1000) + 12 * 3600, // 12 hours from now
    arrivalTime: Math.floor(Date.now() / 1000) + 20 * 3600, // 20 hours from now
    totalSeats: 50,
    seatDistribution: [20, 15, 10, 5], // economy, premium, business, first
    prices: [
      ethers.utils.parseEther("0.1"),   // economy - 0.1 ETH
      ethers.utils.parseEther("0.2"),   // premium - 0.2 ETH
      ethers.utils.parseEther("0.3"),   // business - 0.3 ETH
      ethers.utils.parseEther("0.5"),   // first class - 0.5 ETH
    ]
  };

  console.log(`\n🚆 Adding premium train: ${train.trainNumber}`);
  console.log(`   Route: ${train.route}`);
  console.log(`   Total Seats: ${train.totalSeats}`);
  console.log(`   Prices:`);
  console.log(`     - Economy: 0.1 ETH`);
  console.log(`     - Premium: 0.2 ETH`);
  console.log(`     - Business: 0.3 ETH`);
  console.log(`     - First Class: 0.5 ETH`);
  console.log(`   Departure: ${new Date(train.departureTime * 1000).toLocaleString()}`);
  
  try {
    const tx = await ticketBooking.addTrain(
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
    
    console.log("⏳ Transaction sent, waiting for confirmation...");
    const receipt = await tx.wait();
    console.log(`✅ Premium train ${train.trainNumber} added successfully!`);
    console.log(`   Gas used: ${receipt.gasUsed.toString()}`);
    console.log(`   Transaction hash: ${receipt.transactionHash}`);
    
    // Extract train ID from events
    const event = receipt.events?.find(e => e.event === 'TrainAdded');
    if (event) {
      const trainId = event.args.trainId.toString();
      console.log(`   Train ID: ${trainId}`);
      console.log(`\n💰 To book tickets on this train:`);
      console.log(`   1. Join the queue for train ${trainId}`);
      console.log(`   2. When it's your turn, book with 0.1 ETH for economy class`);
      console.log(`   3. Or choose premium/business/first class for higher prices`);
    }
    
    // Show all available trains
    console.log("\n📊 All Available Trains:");
    for (let i = 1; i <= 5; i++) {
      try {
        const trainInfo = await ticketBooking.getTrainInfo(i);
        console.log(`   Train ${i}: ${trainInfo.trainNumber} - ${trainInfo.route}`);
        console.log(`   Available Seats: ${trainInfo.availableSeats}/${trainInfo.totalSeats}`);
      } catch (e) {
        break;
      }
    }
    
  } catch (error) {
    console.error(`❌ Failed to add train:`, error.message);
    if (error.error) {
      console.error("   Error details:", error.error);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script error:", error);
    process.exit(1);
  });
