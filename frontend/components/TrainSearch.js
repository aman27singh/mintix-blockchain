import React, { useState, useEffect } from "react";
import {
  FaSearch,
  FaTrain,
  FaClock,
  FaUsers,
  FaEthereum,
} from "react-icons/fa";
import axios from "axios";
import toast from "react-hot-toast";

const TrainSearch = ({ onTrainSelect, account }) => {
  const [searchParams, setSearchParams] = useState({
    departure: "",
    arrival: "",
    date: "",
  });
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Only ONE train as per requirement - Delhi to Mumbai
  const mockTrains = [
    {
      id: 1,
      trainId: 1, // This matches the blockchain train ID
      trainNumber: "RAJDHANI",
      name: "Rajdhani Express",
      route: "Delhi → Mumbai",
      departure: "New Delhi Railway Station",
      arrival: "Mumbai Central",
      departureTime: new Date(Date.now() + 24 * 60 * 60 * 1000).getTime(), // Tomorrow
      arrivalTime: new Date(Date.now() + 36 * 60 * 60 * 1000).getTime(), // Tomorrow + 12 hours
      totalSeats: 100,
      availableSeats: 100,
      classes: {
        economy: { available: 50, price: "0.05" },
        premium: { available: 30, price: "0.1" },
        business: { available: 15, price: "0.2" },
        first: { available: 5, price: "0.5" },
      },
    },
  ];

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);

    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Check if search matches Delhi to Mumbai route
      const departureNormalized = searchParams.departure.toLowerCase().trim();
      const arrivalNormalized = searchParams.arrival.toLowerCase().trim();

      // Only show train if user searches for Delhi to Mumbai
      // Accept variations like "delhi", "new delhi", "Delhi" for departure
      // and "mumbai", "bombay", "Mumbai" for arrival
      const isDelhiVariation = departureNormalized.includes("delhi");
      const isMumbaiVariation =
        arrivalNormalized.includes("mumbai") ||
        arrivalNormalized.includes("bombay");

      if (isDelhiVariation && isMumbaiVariation) {
        setTrains(mockTrains);
        toast.success("Train found!");
      } else {
        setTrains([]);
        toast.info("No trains available for this route");
      }
    } catch (error) {
      console.error("Error searching trains:", error);
      toast.error("Failed to search trains");
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (timestamp) => {
    return new Date(timestamp).toLocaleString("en-US", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  const formatDuration = (departure, arrival) => {
    const duration = (arrival - departure) / (1000 * 60 * 60); // hours
    return `${duration}h`;
  };

  const getAvailabilityColor = (available, total) => {
    const percentage = (available / total) * 100;
    if (percentage > 50) return "text-green-600";
    if (percentage > 20) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      {/* Search Form */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <FaSearch className="mr-3 text-blue-600" />
          Search Trains
        </h2>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">From</label>
              <select
                className="input"
                value={searchParams.departure}
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    departure: e.target.value,
                  })
                }
                required
              >
                <option value="">Select Departure Station</option>
                <option value="New Delhi">New Delhi</option>
                <option value="Mumbai Central">Mumbai Central</option>
                <option value="Howrah Junction">Howrah Junction</option>
                <option value="Chennai Central">Chennai Central</option>
                <option value="Bengaluru City">Bengaluru City</option>
                <option value="Hyderabad Deccan">Hyderabad Deccan</option>
                <option value="Ahmedabad Junction">Ahmedabad Junction</option>
                <option value="Kanpur Central">Kanpur Central</option>
                <option value="Varanasi Junction">Varanasi Junction</option>
                <option value="Lucknow NR">Lucknow NR</option>
              </select>
            </div>
            <div>
              <label className="label">To</label>
              <select
                className="input"
                value={searchParams.arrival}
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    arrival: e.target.value,
                  })
                }
                required
              >
                <option value="">Select Arrival Station</option>
                <option value="New Delhi">New Delhi</option>
                <option value="Mumbai Central">Mumbai Central</option>
                <option value="Howrah Junction">Howrah Junction</option>
                <option value="Chennai Central">Chennai Central</option>
                <option value="Bengaluru City">Bengaluru City</option>
                <option value="Hyderabad Deccan">Hyderabad Deccan</option>
                <option value="Ahmedabad Junction">Ahmedabad Junction</option>
                <option value="Kanpur Central">Kanpur Central</option>
                <option value="Varanasi Junction">Varanasi Junction</option>
                <option value="Lucknow NR">Lucknow NR</option>
              </select>
            </div>
            <div>
              <label className="label">Date</label>
              <input
                type="date"
                className="input"
                value={searchParams.date}
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    date: e.target.value,
                  })
                }
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !account}
            className="w-full btn btn-primary flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                <span>Searching...</span>
              </>
            ) : (
              <>
                <FaSearch />
                <span>Search Trains</span>
              </>
            )}
          </button>

          {!account && (
            <p className="text-sm text-red-600 text-center">
              Please connect your wallet to search trains
            </p>
          )}
        </form>
      </div>

      {/* Search Results */}
      {searched && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-800 flex items-center">
            <FaTrain className="mr-2 text-blue-600" />
            Available Trains ({trains.length})
          </h3>

          {trains.length === 0 ? (
            <div className="card text-center py-8">
              <p className="text-gray-600">
                No trains found for your search criteria.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {trains.map((train) => (
                <div
                  key={train.id}
                  className="card hover:shadow-xl transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                    {/* Train Info */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-bold text-gray-800">
                          {train.trainNumber} - {train.name}
                        </h4>
                        <span className="badge badge-info">{train.route}</span>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <FaClock className="text-gray-500" />
                          <div>
                            <p className="font-medium">Departure</p>
                            <p className="text-gray-600">
                              {formatDateTime(train.departureTime)}
                            </p>
                            <p className="text-xs text-gray-500">
                              {train.departure}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <FaClock className="text-gray-500" />
                          <div>
                            <p className="font-medium">Arrival</p>
                            <p className="text-gray-600">
                              {formatDateTime(train.arrivalTime)}
                            </p>
                            <p className="text-xs text-gray-500">
                              {train.arrival}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <FaUsers className="text-gray-500" />
                          <div>
                            <p className="font-medium">Duration</p>
                            <p className="text-gray-600">
                              {formatDuration(
                                train.departureTime,
                                train.arrivalTime
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <FaUsers className="text-gray-500" />
                          <div>
                            <p className="font-medium">Available</p>
                            <p
                              className={`font-semibold ${getAvailabilityColor(
                                train.availableSeats,
                                train.totalSeats
                              )}`}
                            >
                              {train.availableSeats}/{train.totalSeats}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Classes and Pricing */}
                    <div className="lg:w-80">
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        {Object.entries(train.classes).map(
                          ([className, classInfo]) => (
                            <div
                              key={className}
                              className="border rounded p-2 text-center"
                            >
                              <p className="text-xs font-medium capitalize text-gray-700">
                                {className}
                              </p>
                              <div className="flex items-center justify-center space-x-1 text-sm">
                                <FaEthereum className="text-blue-500 text-xs" />
                                <span className="font-bold">
                                  {classInfo.price}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600">
                                {classInfo.available} left
                              </p>
                            </div>
                          )
                        )}
                      </div>

                      <button
                        onClick={() => onTrainSelect(train)}
                        disabled={train.availableSeats === 0}
                        className="w-full btn btn-primary disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {train.availableSeats > 0 ? "Join Queue" : "Sold Out"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TrainSearch;
