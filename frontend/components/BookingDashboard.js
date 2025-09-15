import React, { useState, useEffect } from "react";
import {
  FaTicketAlt,
  FaTrain,
  FaClock,
  FaEthereum,
  FaDownload,
  FaTrash,
  FaEye,
  FaExternalLinkAlt,
} from "react-icons/fa";
import toast from "react-hot-toast";
import web3Service from "../services/web3Service";

const BookingDashboard = ({ account, provider, signer }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [trainInfoCache, setTrainInfoCache] = useState({});

  // Mock ticket data
  const mockTickets = [
    {
      id: 1,
      ticketId: "TKT001",
      trainNumber: "RB001",
      trainName: "Express Deluxe",
      route: "Mumbai → Delhi",
      departure: "Mumbai Central",
      arrival: "New Delhi",
      departureTime: new Date(Date.now() + 24 * 60 * 60 * 1000).getTime(),
      arrivalTime: new Date(Date.now() + 32 * 60 * 60 * 1000).getTime(),
      seatNumber: "A12",
      class: "economy",
      price: "0.01",
      passengerName: "John Doe",
      passengerEmail: "john@example.com",
      bookingTime: new Date(Date.now() - 2 * 60 * 60 * 1000).getTime(),
      status: "active",
    },
    {
      id: 2,
      ticketId: "TKT002",
      trainNumber: "RB002",
      trainName: "Coastal Express",
      route: "Chennai → Bangalore",
      departure: "Chennai Central",
      arrival: "Bangalore City",
      departureTime: new Date(Date.now() + 48 * 60 * 60 * 1000).getTime(),
      arrivalTime: new Date(Date.now() + 54 * 60 * 60 * 1000).getTime(),
      seatNumber: "B08",
      class: "premium",
      price: "0.015",
      passengerName: "John Doe",
      passengerEmail: "john@example.com",
      bookingTime: new Date(Date.now() - 5 * 60 * 60 * 1000).getTime(),
      status: "active",
    },
  ];

  // Initialize Web3 service
  useEffect(() => {
    if (provider && signer) {
      web3Service.initialize(provider, signer);
    }
  }, [provider, signer]);

  useEffect(() => {
    const loadTickets = async () => {
      if (!account || !provider || !signer) {
        // Try local fallback tickets if wallet not connected yet
        try {
          const local = JSON.parse(
            localStorage.getItem("railway_recent_bookings") || "[]"
          );
          if (local && local.length > 0) {
            setTickets(local);
            setLoading(false);
            return;
          }
        } catch (_) {}
        setTickets([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        console.log("🔍 Loading tickets for account:", account);

        // Load real tickets from blockchain
        const userTickets = await web3Service.getUserTickets(account);
        console.log("📋 Raw tickets from blockchain:", userTickets);

        if (!userTickets || userTickets.length === 0) {
          console.log(
            "⚠️ No tickets found on-chain, checking local recent bookings"
          );
          try {
            const local = JSON.parse(
              localStorage.getItem("railway_recent_bookings") || "[]"
            );
            if (local && local.length > 0) {
              setTickets(local);
              setLoading(false);
              toast("Showing recent local booking", { icon: "🧾" });
              return;
            }
          } catch (_) {}
          console.log("⚠️ No tickets found, showing empty state");
          setTickets([]);
          setLoading(false);
          return;
        }

        // Process each ticket
        const enhancedTickets = [];

        for (let i = 0; i < userTickets.length; i++) {
          const ticket = userTickets[i];
          try {
            console.log(`🎫 Processing ticket ${i + 1}:`, ticket);

            // Get train info with fallback
            let trainInfo;
            try {
              trainInfo = {
                trainNumber: "RAJDHANI",
                trainName: "RAJDHANI - Rajdhani Express",
                route: "Delhi → Mumbai",
                departure: "New Delhi Railway Station",
                arrival: "Mumbai Central",
                departureTime: Date.now() / 1000 + 24 * 3600, // Tomorrow
                arrivalTime: Date.now() / 1000 + 36 * 3600, // Tomorrow + 12h
              };
            } catch (trainError) {
              console.log(
                `⚠️ Using fallback train info for train ${ticket.trainId}`
              );
              trainInfo = {
                trainNumber: `TRAIN-${ticket.trainId}`,
                trainName: `Blockchain Express`,
                route: "Blockchain Express Route",
                departure: "Origin Station",
                arrival: "Destination Station",
                departureTime: Date.now() / 1000 + 24 * 3600, // Tomorrow
                arrivalTime: Date.now() / 1000 + 30 * 3600, // Tomorrow + 6h
              };
            }

            const enhancedTicket = {
              id: ticket.ticketId,
              ticketId: `TKT${String(ticket.ticketId).padStart(3, "0")}`,
              pnr: `PNR${Date.now().toString().slice(-6)}${Math.random()
                .toString(36)
                .substring(2, 8)
                .toUpperCase()}`,
              trainNumber: trainInfo.trainNumber,
              trainName: trainInfo.trainName,
              route: trainInfo.route,
              departure: trainInfo.departure,
              arrival: trainInfo.arrival,
              departureTime: trainInfo.departureTime * 1000,
              arrivalTime: trainInfo.arrivalTime * 1000,
              seatNumber: `${ticket.seatNumber}`,
              class: ticket.class,
              price: ticket.price,
              passengerName: ticket.passengerName,
              passengerEmail: ticket.passengerEmail,
              bookingTime: ticket.bookingTime * 1000,
              status: ticket.status,
              nftId: ticket.ticketId,
            };

            enhancedTickets.push(enhancedTicket);
            console.log("✅ Enhanced ticket added:", enhancedTicket);
          } catch (error) {
            console.error(
              `❌ Error processing ticket ${ticket.ticketId}:`,
              error
            );
          }
        }

        console.log(
          `📊 Final enhanced tickets (${enhancedTickets.length}):`,
          enhancedTickets
        );
        setTickets(enhancedTickets);

        if (enhancedTickets.length > 0) {
          toast.success(
            `✅ Found ${enhancedTickets.length} ticket${
              enhancedTickets.length !== 1 ? "s" : ""
            } in your wallet!`
          );
        }
      } catch (error) {
        console.error("❌ Error loading tickets:", error);
        toast.error("Failed to load tickets from blockchain");
        setTickets([]);
      } finally {
        setLoading(false);
      }
    };

    if (account && provider && signer) {
      loadTickets();
    } else {
      setLoading(false);
    }
  }, [account, provider, signer]);

  const cancelTicket = async (ticketId) => {
    if (
      !confirm(
        "Are you sure you want to cancel this ticket? Cancellation fees may apply."
      )
    ) {
      return;
    }

    try {
      toast.loading("Cancelling ticket...", { id: "cancel-toast" });

      // Find the actual NFT ticket ID (not the display ID)
      const ticket = tickets.find((t) => t.id === ticketId);
      if (!ticket) {
        throw new Error("Ticket not found");
      }

      // Cancel ticket using Web3 service
      if (!ticket.nftId) {
        throw new Error(
          "This booking was saved locally and cannot be cancelled on-chain."
        );
      }
      await web3Service.cancelTicket(ticket.nftId);

      // Update local state
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: "cancelled" } : t))
      );

      toast.success("Ticket cancelled successfully!", { id: "cancel-toast" });
    } catch (error) {
      console.error("Error cancelling ticket:", error);

      if (error.code === 4001) {
        toast.error("Transaction rejected by user", { id: "cancel-toast" });
      } else {
        toast.error(
          "Failed to cancel ticket: " + (error.message || "Unknown error"),
          { id: "cancel-toast" }
        );
      }
    }
  };

  const downloadTicket = (ticket) => {
    // Enhanced ticket data with PNR and NFT information
    const ticketData = `
🎫 RAILWAY BLOCKCHAIN TICKET 🎫
===============================

📋 BOOKING DETAILS
   PNR Number: ${ticket.pnr}
   Ticket ID: ${ticket.ticketId}
   NFT Token ID: #${ticket.nftId}
   Booking Date: ${new Date(ticket.bookingTime).toLocaleString()}
   Status: ${ticket.status.toUpperCase()}

🚂 TRAIN INFORMATION
   Train: ${ticket.trainNumber} - ${ticket.trainName}
   Route: ${ticket.route}
   Departure: ${new Date(ticket.departureTime).toLocaleString()}
   Arrival: ${new Date(ticket.arrivalTime).toLocaleString()}
   From: ${ticket.departure}
   To: ${ticket.arrival}

👤 PASSENGER DETAILS
   Name: ${ticket.passengerName}
   Email: ${ticket.passengerEmail}
   Seat: ${ticket.seatNumber} (${
      ticket.class.charAt(0).toUpperCase() + ticket.class.slice(1)
    } Class)

💰 PAYMENT INFORMATION
   Price Paid: ${ticket.price} ETH
   Payment Method: Ethereum Blockchain

🔒 BLOCKCHAIN VERIFICATION
   This ticket is an NFT stored on the Ethereum blockchain
   Verify authenticity using the NFT Token ID above
   Contract Address: ${web3Service.BOOKING_CONTRACT_ADDRESS}

⚠️  IMPORTANT NOTES
   - This is a blockchain-verified digital ticket
   - Keep your PNR number safe for reference
   - NFT ticket is stored in your MetaMask wallet
   - Cannot be duplicated or counterfeited

📞 SUPPORT
   For any queries, contact support with your PNR: ${ticket.pnr}

---
Generated on: ${new Date().toLocaleString()}
Blockchain Railway Booking System
    `;

    const blob = new Blob([ticketData], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `railway-ticket-${ticket.pnr}.txt`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success("Enhanced ticket downloaded with PNR and NFT details!");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "badge-success";
      case "cancelled":
        return "badge-error";
      case "completed":
        return "badge-info";
      default:
        return "badge-warning";
    }
  };

  const getClassDisplay = (className) => {
    return className.charAt(0).toUpperCase() + className.slice(1);
  };

  const canCancel = (ticket) => {
    const hoursUntilDeparture =
      (ticket.departureTime - Date.now()) / (1000 * 60 * 60);
    return ticket.status === "active" && hoursUntilDeparture > 1; // Can cancel if more than 1 hour before departure
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          <FaTicketAlt className="mr-3 text-blue-600" />
          My Bookings
        </h2>
        <div className="text-sm text-gray-600">
          {tickets.length} ticket{tickets.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Tickets List */}
      {tickets.length === 0 ? (
        <div className="card text-center py-12">
          <FaTicketAlt className="text-6xl text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-600 mb-2">
            No Bookings Found
          </h3>
          <p className="text-gray-500 mb-6">
            You haven&apos;t booked any tickets yet. Search for trains to get
            started!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="card hover:shadow-xl transition-shadow"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                {/* Ticket Info */}
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-lg font-bold text-gray-800">
                      {ticket.trainNumber} - {ticket.trainName}
                    </h3>
                    <span className={`badge ${getStatusColor(ticket.status)}`}>
                      {ticket.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="font-medium text-gray-700">Route</p>
                      <p className="text-gray-600">{ticket.route}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {ticket.departure} → {ticket.arrival}
                      </p>
                    </div>

                    <div>
                      <p className="font-medium text-gray-700">Departure</p>
                      <p className="text-gray-600">
                        {new Date(ticket.departureTime).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(ticket.departureTime).toLocaleTimeString()}
                      </p>
                    </div>

                    <div>
                      <p className="font-medium text-gray-700">Seat & Class</p>
                      <p className="text-gray-600">
                        {ticket.seatNumber} - {getClassDisplay(ticket.class)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {ticket.passengerName}
                      </p>
                    </div>

                    <div>
                      <p className="font-medium text-gray-700">
                        Price & Details
                      </p>
                      <div className="flex items-center space-x-1">
                        <FaEthereum className="text-blue-500 text-xs" />
                        <span className="text-gray-600 font-bold">
                          {ticket.price}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        ID: {ticket.ticketId}
                      </p>
                      <p className="text-xs text-blue-600 font-medium">
                        PNR: {ticket.pnr}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="lg:w-48 flex flex-col space-y-2">
                  <button
                    onClick={() => setSelectedTicket(ticket)}
                    className="btn btn-secondary flex items-center justify-center space-x-2"
                  >
                    <FaEye />
                    <span>View Details</span>
                  </button>

                  <button
                    onClick={() => downloadTicket(ticket)}
                    className="btn bg-green-600 text-white hover:bg-green-700 flex items-center justify-center space-x-2"
                  >
                    <FaDownload />
                    <span>Download</span>
                  </button>

                  {canCancel(ticket) && (
                    <button
                      onClick={() => cancelTicket(ticket.id)}
                      className="btn btn-danger flex items-center justify-center space-x-2"
                    >
                      <FaTrash />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-96 overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">
                  Ticket Details
                </h3>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-medium text-gray-700">PNR Number</p>
                    <p className="text-blue-600 font-bold">
                      {selectedTicket.pnr}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">Ticket ID</p>
                    <p className="text-gray-600">{selectedTicket.ticketId}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-medium text-gray-700">NFT Token ID</p>
                    <p className="text-purple-600 font-bold">
                      #{selectedTicket.nftId}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">Status</p>
                    <span
                      className={`badge ${getStatusColor(
                        selectedTicket.status
                      )}`}
                    >
                      {selectedTicket.status}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="font-medium text-gray-700">Train</p>
                  <p className="text-gray-600">
                    {selectedTicket.trainNumber} - {selectedTicket.trainName}
                  </p>
                </div>

                <div>
                  <p className="font-medium text-gray-700">Route</p>
                  <p className="text-gray-600">{selectedTicket.route}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-medium text-gray-700">Departure</p>
                    <p className="text-gray-600">
                      {new Date(selectedTicket.departureTime).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">Arrival</p>
                    <p className="text-gray-600">
                      {new Date(selectedTicket.arrivalTime).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-medium text-gray-700">Seat</p>
                    <p className="text-gray-600">{selectedTicket.seatNumber}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">Class</p>
                    <p className="text-gray-600">
                      {getClassDisplay(selectedTicket.class)}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="font-medium text-gray-700">Passenger</p>
                  <p className="text-gray-600">
                    {selectedTicket.passengerName}
                  </p>
                  <p className="text-gray-500 text-xs">
                    {selectedTicket.passengerEmail}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-medium text-gray-700">Price</p>
                    <div className="flex items-center space-x-1">
                      <FaEthereum className="text-blue-500 text-xs" />
                      <span className="text-gray-600 font-bold">
                        {selectedTicket.price}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">Booked On</p>
                    <p className="text-gray-600">
                      {new Date(
                        selectedTicket.bookingTime
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex space-x-3">
                <button
                  onClick={() => downloadTicket(selectedTicket)}
                  className="flex-1 btn bg-green-600 text-white hover:bg-green-700"
                >
                  Download
                </button>
                {canCancel(selectedTicket) && (
                  <button
                    onClick={() => {
                      cancelTicket(selectedTicket.id);
                      setSelectedTicket(null);
                    }}
                    className="flex-1 btn btn-danger"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingDashboard;
