const express = require('express');
const router = express.Router();

// --- Start of static train data ---
const staticTrains = [
  {
    id: 1,
    trainId: 1,
    trainNumber: 'RAJDHANI',
    name: 'Rajdhani Express',
    route: 'Delhi → Mumbai',
    departure: 'New Delhi Railway Station',
    arrival: 'Mumbai Central',
    departureTime: Math.floor(Date.now() / 1000) + 86400, // Tomorrow
    arrivalTime: Math.floor(Date.now() / 1000) + 129600, // ~1.5 days from now
    totalSeats: 100,
    availableSeats: 100,
    classes: {
      economy: { available: 50, price: '0.05' },
      premium: { available: 30, price: '0.1' },
      business: { available: 15, price: '0.2' },
      first: { available: 5, price: '0.5' }
    }
  },
  {
    id: 2,
    trainId: 2,
    trainNumber: 'SHATABDI',
    name: 'Shatabdi Express',
    route: 'Mumbai → Chennai',
    departure: 'Mumbai Central',
    arrival: 'Chennai Central',
    departureTime: Math.floor(Date.now() / 1000) + 90000,
    arrivalTime: Math.floor(Date.now() / 1000) + 150000,
    totalSeats: 120,
    availableSeats: 120,
    classes: {
      economy: { available: 60, price: '0.06' },
      premium: { available: 40, price: '0.12' },
      business: { available: 15, price: '0.25' },
      first: { available: 5, price: '0.6' }
    }
  },
  {
    id: 3,
    trainId: 3,
    trainNumber: 'DURONTO',
    name: 'Duronto Express',
    route: 'Kolkata → Delhi',
    departure: 'Sealdah',
    arrival: 'New Delhi Railway Station',
    departureTime: Math.floor(Date.now() / 1000) + 100000,
    arrivalTime: Math.floor(Date.now() / 1000) + 160000,
    totalSeats: 90,
    availableSeats: 90,
    classes: {
      economy: { available: 40, price: '0.04' },
      premium: { available: 30, price: '0.09' },
      business: { available: 10, price: '0.18' },
      first: { available: 10, price: '0.4' }
    }
  },
  {
    id: 4,
    trainId: 4,
    trainNumber: 'GARIB RATH',
    name: 'Garib Rath Express',
    route: 'Bangalore → Hyderabad',
    departure: 'KSR Bengaluru City Junction',
    arrival: 'Hyderabad Deccan Nampally',
    departureTime: Math.floor(Date.now() / 1000) + 110000,
    arrivalTime: Math.floor(Date.now() / 1000) + 140000,
    totalSeats: 150,
    availableSeats: 150,
    classes: {
      economy: { available: 100, price: '0.02' },
      premium: { available: 50, price: '0.04' },
      business: { available: 0, price: '0' },
      first: { available: 0, price: '0' }
    }
  }
];
// --- End of static train data ---

// Search trains by route
router.get('/search', async (req, res) => {
  try {
    const { departure, arrival, date } = req.query;

    if (!departure || !arrival) {
      return res.status(400).json({
        error: 'departure and arrival stations are required'
      });
    }

    const depNorm = departure.toLowerCase().trim();
    const arrNorm = arrival.toLowerCase().trim();

    const matchingTrains = staticTrains.filter(train => {
      const trainDepNorm = train.departure.toLowerCase();
      const trainArrNorm = train.arrival.toLowerCase();
      const routeNorm = train.route.toLowerCase();

      return (routeNorm.includes(depNorm) && routeNorm.includes(arrNorm)) || (trainDepNorm.includes(depNorm) && trainArrNorm.includes(arrNorm));
    });

    res.status(200).json({
      trains: matchingTrains,
      searchParams: { departure, arrival, date },
      message: `Found ${matchingTrains.length} trains for the specified route`
    });
  } catch (error) {
    console.error('Error searching trains:', error);
    res.status(500).json({
      error: error.message || 'Failed to search trains'
    });
  }
});

// Get all active trains
router.get('/', async (req, res) => {
  try {
    res.status(200).json({
      trains: staticTrains,
      totalTrains: staticTrains.length,
      message: 'Serving static list of trains'
    });
  } catch (error) {
    console.error('Error getting trains:', error);
    res.status(500).json({
      error: error.message || 'Failed to get trains'
    });
  }
});

// Get specific train information
router.get('/:trainId', async (req, res) => {
  try {
    const { trainId } = req.params;

    if (!trainId || isNaN(trainId)) {
      return res.status(400).json({
        error: 'Valid train ID is required'
      });
    }

    const train = staticTrains.find(t => t.trainId == trainId);

    if (train) {
      res.status(200).json(train);
    } else {
      res.status(404).json({ error: 'Train not found' });
    }
  } catch (error) {
    console.error('Error getting train info:', error);
    res.status(500).json({
      error: error.message || 'Failed to get train information'
    });
  }
});

// Get available seats for a train by class
router.get('/:trainId/seats/:seatClass', async (req, res) => {
  try {
    const { trainId, seatClass } = req.params;

    if (!trainId || isNaN(trainId)) {
      return res.status(400).json({
        error: 'Valid train ID is required'
      });
    }

    const train = staticTrains.find(t => t.trainId == trainId);

    if (!train) {
      return res.status(404).json({ error: 'Train not found' });
    }

    const seatClassLower = seatClass.toLowerCase();
    if (!train.classes[seatClassLower]) {
        return res.status(400).json({
            error: 'Invalid seat class. Must be: economy, premium, business, or first'
        });
    }

    res.status(200).json({
      trainId: parseInt(trainId),
      seatClass: seatClassLower,
      availableSeats: train.classes[seatClassLower].available
    });
  } catch (error) {
    console.error('Error getting available seats:', error);
    res.status(500).json({
      error: error.message || 'Failed to get available seats'
    });
  }
});

module.exports = router;
