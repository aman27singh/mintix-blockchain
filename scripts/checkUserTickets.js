const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  // The wallet address you're using
  const userAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  
  console.log("🔍 Checking tickets for wallet:", userAddress);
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
  console.log("\n");

  const [signer] = await ethers.getSigners();

  // Get contract instances
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = TicketBooking.attach(bookingAddress);

  try {
    // Check user's tickets
    console.log("🎫 Fetching user's tickets...");
    const ticketIds = await ticketBooking.getUserTickets(userAddress);
    
    console.log(`\n📊 Total tickets found: ${ticketIds.length}`);
    
    if (ticketIds.length === 0) {
      console.log("⚠️  No tickets found for this wallet address.");
      console.log("\n💡 To book a ticket:");
      console.log("   1. First join the queue for a train");
      console.log("   2. Wait for your turn");
      console.log("   3. Book your ticket when it's your turn");
    } else {
      console.log("\n🎟️  Ticket Details:");
      console.log("==================");
      
      for (let i = 0; i < ticketIds.length; i++) {
        const ticketId = ticketIds[i];
        console.log(`\n📌 Ticket #${i + 1} (ID: ${ticketId.toString()}):`);
        
        try {
          const ticket = await ticketBooking.getTicketInfo(ticketId);
          
          console.log("   Train ID:", ticket.trainId.toString());
          console.log("   Passenger:", ticket.passenger);
          console.log("   Seat Number:", ticket.seatNumber.toString());
          console.log("   Class:", ["Economy", "Premium", "Business", "First"][ticket.class]);
          console.log("   Price:", ethers.utils.formatEther(ticket.price), "ETH");
          console.log("   Booking Time:", new Date(ticket.bookingTime.toNumber() * 1000).toLocaleString());
          console.log("   Status:", ["Active", "Cancelled", "Completed"][ticket.status]);
          console.log("   Passenger Name:", ticket.passengerName);
          console.log("   Passenger Email:", ticket.passengerEmail);
          
          // Try to get train info
          try {
            const trainInfo = await ticketBooking.getTrainInfo(ticket.trainId);
            console.log("   Train Number:", trainInfo.trainNumber);
            console.log("   Route:", trainInfo.route);
            console.log("   Departure:", trainInfo.departure);
            console.log("   Arrival:", trainInfo.arrival);
            console.log("   Departure Time:", new Date(trainInfo.departureTime.toNumber() * 1000).toLocaleString());
          } catch (trainError) {
            console.log("   ⚠️  Could not fetch train info");
          }
        } catch (ticketError) {
          console.error(`   ❌ Error fetching ticket details:`, ticketError.message);
        }
      }
    }
    
    // Check NFT balance
    console.log("\n🏷️  NFT Balance Check:");
    const balance = await ticketBooking.balanceOf(userAddress);
    console.log(`   NFT Tickets owned: ${balance.toString()}`);
    
    // Check available trains
    console.log("\n🚂 Available Trains:");
    console.log("==================");
    for (let trainId = 1; trainId <= 5; trainId++) {
      try {
        const trainInfo = await ticketBooking.getTrainInfo(trainId);
        console.log(`Train ${trainId}: ${trainInfo.trainNumber} - ${trainInfo.route}`);
        console.log(`  Available Seats: ${trainInfo.availableSeats.toString()}/${trainInfo.totalSeats.toString()}`);
      } catch (error) {
        // Train doesn't exist, continue
        break;
      }
    }
    
  } catch (error) {
    console.error("\n❌ Error checking tickets:", error);
    console.error("Error details:", error.message);
  }
  
  console.log("\n================================================");
  console.log("✅ Ticket check complete!");
  
  // Additional debugging info
  console.log("\n🔧 Debug Information:");
  console.log("   Current block number:", await ethers.provider.getBlockNumber());
  console.log("   Network:", (await ethers.provider.getNetwork()).name);
  console.log("   Chain ID:", (await ethers.provider.getNetwork()).chainId);
  
  // Check contract code
  const code = await ethers.provider.getCode(bookingAddress);
  console.log("   Contract deployed:", code !== "0x" ? "Yes ✅" : "No ❌");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script error:", error);
    process.exit(1);
  });
