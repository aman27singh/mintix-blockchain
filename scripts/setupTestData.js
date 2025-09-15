const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
    console.log("🚂 Setting up test train data...");
    
    try {
        // Get contract instances
        const queueManagerAddress = process.env.QUEUE_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
        const bookingContractAddress = process.env.BOOKING_CONTRACT_ADDRESS || "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
        
        const TicketBooking = await ethers.getContractAt("TicketBooking", bookingContractAddress);
        
        // Test train data
        const testTrains = [
            {
                trainNumber: "RB001",
                route: "Mumbai → Delhi", 
                departure: "Mumbai Central",
                arrival: "New Delhi",
                departureTime: Math.floor(Date.now() / 1000) + 24 * 60 * 60, // Tomorrow
                arrivalTime: Math.floor(Date.now() / 1000) + 32 * 60 * 60, // Tomorrow + 8 hours
                totalSeats: 200,
                seatDistribution: [120, 50, 20, 10], // [economy, premium, business, first]
                prices: [
                    ethers.utils.parseEther("0.01"), // economy
                    ethers.utils.parseEther("0.02"), // premium
                    ethers.utils.parseEther("0.03"), // business
                    ethers.utils.parseEther("0.05")  // first
                ]
            },
            {
                trainNumber: "RB002",
                route: "Chennai → Bangalore",
                departure: "Chennai Central", 
                arrival: "Bangalore City",
                departureTime: Math.floor(Date.now() / 1000) + 26 * 60 * 60,
                arrivalTime: Math.floor(Date.now() / 1000) + 32 * 60 * 60,
                totalSeats: 150,
                seatDistribution: [90, 40, 15, 5],
                prices: [
                    ethers.utils.parseEther("0.008"),
                    ethers.utils.parseEther("0.015"),
                    ethers.utils.parseEther("0.025"),
                    ethers.utils.parseEther("0.04")
                ]
            },
            {
                trainNumber: "RB003", 
                route: "Delhi → Shimla",
                departure: "New Delhi",
                arrival: "Shimla",
                departureTime: Math.floor(Date.now() / 1000) + 30 * 60 * 60,
                arrivalTime: Math.floor(Date.now() / 1000) + 38 * 60 * 60,
                totalSeats: 120,
                seatDistribution: [80, 25, 12, 3],
                prices: [
                    ethers.utils.parseEther("0.012"),
                    ethers.utils.parseEther("0.02"),
                    ethers.utils.parseEther("0.035"), 
                    ethers.utils.parseEther("0.06")
                ]
            }
        ];
        
        console.log(`📋 Adding ${testTrains.length} test trains...`);
        
        for (let i = 0; i < testTrains.length; i++) {
            const train = testTrains[i];
            
            console.log(`\n🚂 Adding train ${train.trainNumber}...`);
            
            try {
                const tx = await TicketBooking.addTrain(
                    train.trainNumber,
                    train.route,
                    train.departure,
                    train.arrival,
                    train.departureTime,
                    train.arrivalTime,
                    train.totalSeats,
                    train.seatDistribution,
                    train.prices,
                    {
                        gasLimit: 2000000 // Increased gas limit for complex transaction
                    }
                );
                
                console.log(`⏳ Transaction sent: ${tx.hash}`);
                const receipt = await tx.wait();
                console.log(`✅ Train ${train.trainNumber} added successfully! (Block: ${receipt.blockNumber})`);
                
            } catch (error) {
                console.error(`❌ Error adding train ${train.trainNumber}:`, error.message);
            }
        }
        
        console.log("\n🎯 Verifying trains were added...");
        
        // Verify trains were added
        for (let trainId = 1; trainId <= testTrains.length; trainId++) {
            try {
                const trainInfo = await TicketBooking.getTrainInfo(trainId);
                console.log(`✅ Train ${trainId}: ${trainInfo.trainNumber} - ${trainInfo.route}`);
            } catch (error) {
                console.error(`❌ Could not fetch train ${trainId}:`, error.message);
            }
        }
        
        console.log("\n🎉 Test data setup complete!");
        console.log("\nYou can now:");
        console.log("1. Search for trains in the frontend");
        console.log("2. Join queues for booking");
        console.log("3. Book tickets when it's your turn");
        
    } catch (error) {
        console.error("❌ Setup failed:", error);
        process.exit(1);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
