import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import Web3Modal from "web3modal";
import toast, { Toaster } from "react-hot-toast";

// Components
import Header from "../components/Header";
import TrainSearch from "../components/TrainSearch";
import QueueStatus from "../components/QueueStatus";
import BookingDashboard from "../components/BookingDashboard";

// Hooks
import { useWeb3 } from "../hooks/useWeb3";

function App() {
  const [currentPage, setCurrentPage] = useState("search");
  const [selectedTrain, setSelectedTrain] = useState(null);
  const {
    account,
    provider,
    signer,
    connectWallet,
    disconnectWallet,
    isConnecting,
    addLocalNetwork,
  } = useWeb3();

  // Auto-connect is now handled in useWeb3 hook

  const handleTrainSelect = (train) => {
    setSelectedTrain(train);
    setCurrentPage("queue");
  };

  const handleBookingComplete = () => {
    setCurrentPage("dashboard");
    toast.success("Booking completed successfully!");
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "search":
        return (
          <TrainSearch onTrainSelect={handleTrainSelect} account={account} />
        );
      case "queue":
        return (
          <QueueStatus
            train={selectedTrain}
            account={account}
            provider={provider}
            signer={signer}
            onBookingComplete={handleBookingComplete}
          />
        );
      case "dashboard":
        return (
          <BookingDashboard
            account={account}
            provider={provider}
            signer={signer}
          />
        );
      default:
        return <TrainSearch onTrainSelect={handleTrainSelect} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        account={account}
        connectWallet={connectWallet}
        disconnectWallet={disconnectWallet}
        isConnecting={isConnecting}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        addLocalNetwork={addLocalNetwork}
      />

      <main className="container mx-auto px-4 py-8">
        {!account ? (
          <div className="text-center py-16">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Welcome to Mintix
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Connect your wallet to start booking train tickets through our
              fair queue system
            </p>
            <button
              onClick={() => {
                console.log("🖱️ Main connect button clicked!");
                connectWallet();
              }}
              disabled={isConnecting}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors disabled:opacity-50"
            >
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </button>
          </div>
        ) : (
          renderCurrentPage()
        )}
      </main>

      <Toaster position="top-right" />
    </div>
  );
}

export default App;
