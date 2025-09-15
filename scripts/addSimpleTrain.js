const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("🚂 Adding a simple train...");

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

  // Simple test train
  const train = {
    trainNumber: "TEST001",
    route: "Test Route",
    departure: "Station A",
    arrival: "Station B",
    departureTime: Math.floor(Date.now() / 1000) + 24 * 3600, // Tomorrow
    arrivalTime: Math.floor(Date.now() / 1000) + 28 * 3600, // Tomorrow + 4 hours
    totalSeats: 20,
    seatDistribution: [10, 5, 3, 2], // economy, premium, business, first
    prices: [
      ethers.utils.parseEther("0.01"),  // economy
      ethers.utils.parseEther("0.02"),  // premium
      ethers.utils.parseEther("0.03"),  // business
      ethers.utils.parseEther("0.05"),  // first
    ]
  };

  console.log(`\n🚆 Adding train: ${train.trainNumber} - ${train.route}`);
  console.log(`   Total Seats: ${train.totalSeats}`);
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
    console.log(`✅ Train ${train.trainNumber} added successfully!`);
    console.log(`   Gas used: ${receipt.gasUsed.toString()}`);
    console.log(`   Transaction hash: ${receipt.transactionHash}`);
    
    // Extract train ID from events
    const event = receipt.events?.find(e => e.event === 'TrainAdded');
    if (event) {
      console.log(`   Train ID: ${event.args.trainId.toString()}`);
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
