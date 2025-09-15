const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("🚂 Adding sample trains...");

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
  console.log("👤 Adding trains with account:", deployer.address);

  // Get contract instance
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress);

  // Sample train data
  const trains = [
    {
      trainNumber: "RB001",
      route: "Mumbai → Delhi",
      departure: "Mumbai Central",
      arrival: "New Delhi",
      departureTime: Math.floor(Date.now() / 1000) + 24 * 3600, // Tomorrow
      arrivalTime: Math.floor(Date.now() / 1000) + 32 * 3600, // Tomorrow + 8 hours
      totalSeats: 200,
      seatDistribution: [100, 60, 30, 10], // economy, premium, business, first
      prices: [
        ethers.utils.parseEther("0.01"),  // economy
        ethers.utils.parseEther("0.02"),  // premium
        ethers.utils.parseEther("0.03"),  // business
        ethers.utils.parseEther("0.05"),  // first
      ]
    },
    {
      trainNumber: "RB002",
      route: "Chennai → Bangalore",
      departure: "Chennai Central",
      arrival: "Bangalore City",
      departureTime: Math.floor(Date.now() / 1000) + 48 * 3600, // Day after tomorrow
      arrivalTime: Math.floor(Date.now() / 1000) + 54 * 3600, // + 6 hours
      totalSeats: 150,
      seatDistribution: [80, 40, 20, 10],
      prices: [
        ethers.utils.parseEther("0.008"),
        ethers.utils.parseEther("0.015"),
        ethers.utils.parseEther("0.025"),
        ethers.utils.parseEther("0.04"),
      ]
    },
    {
      trainNumber: "RB003",
      route: "Kolkata → Patna",
      departure: "Howrah Station",
      arrival: "Patna Junction",
      departureTime: Math.floor(Date.now() / 1000) + 36 * 3600, // 1.5 days
      arrivalTime: Math.floor(Date.now() / 1000) + 43 * 3600, // + 7 hours
      totalSeats: 180,
      seatDistribution: [90, 50, 25, 15],
      prices: [
        ethers.utils.parseEther("0.009"),
        ethers.utils.parseEther("0.018"),
        ethers.utils.parseEther("0.028"),
        ethers.utils.parseEther("0.045"),
      ]
    }
  ];

  for (let i = 0; i < trains.length; i++) {
    const train = trains[i];
    console.log(`\n🚆 Adding train ${i + 1}: ${train.trainNumber} - ${train.route}`);
    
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
        train.prices,
        { gasLimit: 5000000 }
      );
      
      const receipt = await tx.wait();
      console.log(`✅ Train ${train.trainNumber} added! Gas used: ${receipt.gasUsed.toString()}`);
      
      // Extract train ID from events
      const event = receipt.events?.find(e => e.event === 'TrainAdded');
      if (event) {
        console.log(`   Train ID: ${event.args.trainId.toString()}`);
      }
    } catch (error) {
      console.error(`❌ Failed to add train ${train.trainNumber}:`, error.message);
    }
  }

  console.log("\n✅ Sample trains added successfully!");
  
  // Display summary
  console.log("\n📊 Train Summary:");
  console.log("==================");
  for (let i = 0; i < trains.length; i++) {
    const train = trains[i];
    console.log(`Train ${i + 1}: ${train.trainNumber}`);
    console.log(`  Route: ${train.route}`);
    console.log(`  Departure: ${new Date(train.departureTime * 1000).toLocaleString()}`);
    console.log(`  Total Seats: ${train.totalSeats}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
