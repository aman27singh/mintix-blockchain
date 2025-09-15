const { ethers } = require("hardhat");
const hre = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("🚀 Starting deployment...");

  // Get the ContractFactory and Signers here.
  const [deployer] = await ethers.getSigners();

  console.log("📝 Deploying contracts with the account:", deployer.address);
  console.log("💰 Account balance:", (await deployer.getBalance()).toString());

  // Deploy QueueManager contract
  console.log("\n📦 Deploying QueueManager contract...");
  const QueueManager = await ethers.getContractFactory("QueueManager");
  const queueManager = await QueueManager.deploy();
  await queueManager.deployed();

  console.log("✅ QueueManager deployed to:", queueManager.address);

  // Deploy TicketBooking contract
  console.log("\n📦 Deploying TicketBooking contract...");
  const TicketBooking = await ethers.getContractFactory("TicketBooking");
  const ticketBooking = await TicketBooking.deploy(queueManager.address);
  await ticketBooking.deployed();

  console.log("✅ TicketBooking deployed to:", ticketBooking.address);

  // Save deployment addresses
  const deploymentInfo = {
    network: hre.network.name,
    chainId: (await ethers.provider.getNetwork()).chainId,
    deployer: deployer.address,
    contracts: {
      QueueManager: queueManager.address,
      TicketBooking: ticketBooking.address
    },
    deploymentTime: new Date().toISOString(),
    blockNumber: await ethers.provider.getBlockNumber()
  };

  // Write deployment info to file
  const deploymentPath = path.join(__dirname, '../deployments');
  if (!fs.existsSync(deploymentPath)) {
    fs.mkdirSync(deploymentPath, { recursive: true });
  }

  const fileName = `deployment-${hre.network.name}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentPath, fileName),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Update .env file with contract addresses
  const envPath = path.join(__dirname, '../.env');
  let envContent = '';
  
  try {
    envContent = fs.readFileSync(envPath, 'utf8');
  } catch (error) {
    // .env doesn't exist, create it
    const exampleEnvPath = path.join(__dirname, '../.env.example');
    if (fs.existsSync(exampleEnvPath)) {
      envContent = fs.readFileSync(exampleEnvPath, 'utf8');
    }
  }

  // Update contract addresses in env content
  envContent = envContent.replace(
    /QUEUE_CONTRACT_ADDRESS=.*/,
    `QUEUE_CONTRACT_ADDRESS=${queueManager.address}`
  );
  envContent = envContent.replace(
    /BOOKING_CONTRACT_ADDRESS=.*/,
    `BOOKING_CONTRACT_ADDRESS=${ticketBooking.address}`
  );

  fs.writeFileSync(envPath, envContent);

  // Update frontend .env.local file with contract addresses
  const frontendEnvPath = path.join(__dirname, '../frontend/.env.local');
  let frontendEnvContent = '';
  
  try {
    frontendEnvContent = fs.readFileSync(frontendEnvPath, 'utf8');
  } catch (error) {
    // Create if it doesn't exist
    frontendEnvContent = `NEXT_PUBLIC_QUEUE_CONTRACT_ADDRESS=
NEXT_PUBLIC_BOOKING_CONTRACT_ADDRESS=
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
`;
  }

  // Update contract addresses in frontend env content
  frontendEnvContent = frontendEnvContent.replace(
    /NEXT_PUBLIC_QUEUE_CONTRACT_ADDRESS=.*/,
    `NEXT_PUBLIC_QUEUE_CONTRACT_ADDRESS=${queueManager.address}`
  );
  frontendEnvContent = frontendEnvContent.replace(
    /NEXT_PUBLIC_BOOKING_CONTRACT_ADDRESS=.*/,
    `NEXT_PUBLIC_BOOKING_CONTRACT_ADDRESS=${ticketBooking.address}`
  );

  fs.writeFileSync(frontendEnvPath, frontendEnvContent);
  console.log("✅ Updated frontend/.env.local with contract addresses");

  // Update backend .env file with contract addresses
  const backendEnvPath = path.join(__dirname, '../backend/.env');
  let backendEnvContent = '';
  
  try {
    backendEnvContent = fs.readFileSync(backendEnvPath, 'utf8');
  } catch (error) {
    // Create if it doesn't exist
    backendEnvContent = `PORT=3001
QUEUE_CONTRACT_ADDRESS=
BOOKING_CONTRACT_ADDRESS=
RPC_URL=http://127.0.0.1:8545
`;
  }

  // Update contract addresses in backend env content
  backendEnvContent = backendEnvContent.replace(
    /QUEUE_CONTRACT_ADDRESS=.*/,
    `QUEUE_CONTRACT_ADDRESS=${queueManager.address}`
  );
  backendEnvContent = backendEnvContent.replace(
    /BOOKING_CONTRACT_ADDRESS=.*/,
    `BOOKING_CONTRACT_ADDRESS=${ticketBooking.address}`
  );

  fs.writeFileSync(backendEnvPath, backendEnvContent);
  console.log("✅ Updated backend/.env with contract addresses");

  // Restart backend server to apply changes
  console.log("\\n🔄 Restarting backend server... (You may need to do this manually)");
  // Note: Programmatic restart is complex. For now, we'll just log a message.

  console.log("\n📋 Deployment Summary:");
  console.log("==================");
  console.log("Network:", hre.network.name);
  console.log("Chain ID:", (await ethers.provider.getNetwork()).chainId);
  console.log("QueueManager:", queueManager.address);
  console.log("TicketBooking:", ticketBooking.address);
  console.log("Deployment file:", fileName);
  console.log("\n✅ Deployment completed successfully!");

  // Verify contracts on testnet/mainnet
  if (hre.network.name !== 'hardhat' && hre.network.name !== 'localhost') {
    console.log("\n🔍 Verifying contracts...");
    try {
      await hre.run("verify:verify", {
        address: queueManager.address,
        constructorArguments: [],
      });

      await hre.run("verify:verify", {
        address: ticketBooking.address,
        constructorArguments: [queueManager.address],
      });
      
      console.log("✅ Contracts verified successfully!");
    } catch (error) {
      console.error("❌ Verification failed:", error);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
