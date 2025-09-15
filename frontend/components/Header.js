import React from "react";
import { FaTrain, FaWallet, FaSignOutAlt } from "react-icons/fa";

const Header = ({
  account,
  connectWallet,
  disconnectWallet,
  isConnecting,
  currentPage,
  setCurrentPage,
  addLocalNetwork,
}) => {
  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <header className="bg-white shadow-lg border-b border-gray-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <FaTrain className="text-blue-600 text-2xl" />
            <div>
              <h1 className="text-xl font-bold text-gray-800">Mintix</h1>
              <p className="text-sm text-gray-600">
                Fair Queue-Based Ticket Booking
              </p>
            </div>
          </div>

          {/* Navigation */}
          {account && (
            <nav className="hidden md:flex items-center space-x-6">
              <button
                onClick={() => setCurrentPage("search")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === "search"
                    ? "bg-blue-100 text-blue-800"
                    : "text-gray-600 hover:text-blue-600"
                }`}
              >
                Search Trains
              </button>
              <button
                onClick={() => setCurrentPage("dashboard")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === "dashboard"
                    ? "bg-blue-100 text-blue-800"
                    : "text-gray-600 hover:text-blue-600"
                }`}
              >
                My Bookings
              </button>
            </nav>
          )}

          {/* Wallet Connection */}
          <div className="flex items-center space-x-4">
            {/* Add Local Network button */}
            <button
              onClick={() => {
                if (addLocalNetwork) addLocalNetwork();
              }}
              className="hidden md:inline px-3 py-2 text-sm bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-lg"
              title="Add Hardhat Local network to MetaMask"
            >
              Add Local Network
            </button>
            {account ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex items-center space-x-2 bg-green-100 px-3 py-2 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-800">
                    {formatAddress(account)}
                  </span>
                </div>
                <button
                  onClick={disconnectWallet}
                  className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  title="Disconnect Wallet"
                >
                  <FaSignOutAlt className="text-gray-600" />
                  <span className="hidden sm:inline text-sm font-medium text-gray-700">
                    Disconnect
                  </span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  console.log("🖱️ Connect button clicked in Header!");
                  connectWallet();
                }}
                disabled={isConnecting}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaWallet />
                <span>{isConnecting ? "Connecting..." : "Connect Wallet"}</span>
                {isConnecting && <div className="spinner ml-2"></div>}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {account && (
          <nav className="md:hidden mt-4 flex space-x-4">
            <button
              onClick={() => setCurrentPage("search")}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                currentPage === "search"
                  ? "bg-blue-100 text-blue-800"
                  : "text-gray-600 hover:text-blue-600"
              }`}
            >
              Search Trains
            </button>
            <button
              onClick={() => setCurrentPage("dashboard")}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                currentPage === "dashboard"
                  ? "bg-blue-100 text-blue-800"
                  : "text-gray-600 hover:text-blue-600"
              }`}
            >
              My Bookings
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
