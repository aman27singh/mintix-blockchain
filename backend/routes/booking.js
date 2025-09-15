const express = require('express');
const router = express.Router();
const blockchainService = require('../src/services/blockchainService');

// Get ticket information
router.get('/ticket/:ticketId', async (req, res) => {
  try {
    const { ticketId } = req.params;

    if (!ticketId || isNaN(ticketId)) {
      return res.status(400).json({
        error: 'Valid ticket ID is required'
      });
    }

    const ticketInfo = await blockchainService.getTicketInfo(ticketId);

    res.status(200).json(ticketInfo);
  } catch (error) {
    console.error('Error getting ticket info:', error);
    res.status(500).json({
      error: error.message || 'Failed to get ticket information'
    });
  }
});

// Get user's tickets
router.get('/user/:userAddress', async (req, res) => {
  try {
    const { userAddress } = req.params;

    if (!blockchainService.isValidAddress(userAddress)) {
      return res.status(400).json({
        error: 'Invalid user address'
      });
    }

    const ticketIds = await blockchainService.getUserTickets(userAddress);
    
    // Get detailed information for each ticket
    const tickets = [];
    for (const ticketId of ticketIds) {
      try {
        const ticketInfo = await blockchainService.getTicketInfo(ticketId);
        tickets.push(ticketInfo);
      } catch (error) {
        console.error(`Error getting ticket ${ticketId}:`, error);
        // Continue with other tickets
      }
    }

    res.status(200).json({
      userAddress,
      tickets,
      totalTickets: tickets.length
    });
  } catch (error) {
    console.error('Error getting user tickets:', error);
    res.status(500).json({
      error: error.message || 'Failed to get user tickets'
    });
  }
});

// Validate booking eligibility
router.post('/validate', async (req, res) => {
  try {
    const { userAddress, trainId } = req.body;

    if (!userAddress || !trainId) {
      return res.status(400).json({
        error: 'userAddress and trainId are required'
      });
    }

    if (!blockchainService.isValidAddress(userAddress)) {
      return res.status(400).json({
        error: 'Invalid user address'
      });
    }

    // Check if it's user's turn
    const isUserTurn = await blockchainService.isUserTurn(userAddress, trainId);
    
    if (!isUserTurn) {
      // Check queue position
      const position = await blockchainService.getQueuePosition(userAddress, trainId);
      const peopleAhead = await blockchainService.getPeopleAhead(userAddress, trainId);
      
      return res.status(403).json({
        canBook: false,
        reason: position > 0 ? 'Not your turn yet' : 'Not in queue',
        queuePosition: position,
        peopleAhead
      });
    }

    // Get train information to validate booking window
    const trainInfo = await blockchainService.getTrainInfo(trainId);
    const currentTime = Math.floor(Date.now() / 1000);
    
    if (trainInfo.departureTime <= currentTime) {
      return res.status(400).json({
        canBook: false,
        reason: 'Train has already departed'
      });
    }

    res.status(200).json({
      canBook: true,
      trainInfo,
      bookingWindow: 600 // 10 minutes (should come from contract)
    });
  } catch (error) {
    console.error('Error validating booking:', error);
    res.status(500).json({
      error: error.message || 'Failed to validate booking eligibility'
    });
  }
});

// Get booking history for analytics (admin only)
router.get('/analytics/history', async (req, res) => {
  try {
    // In a real implementation, this would analyze blockchain events
    // to provide booking analytics
    res.status(200).json({
      totalBookings: 0,
      cancelledBookings: 0,
      revenue: '0',
      message: 'Booking analytics endpoint - to be implemented'
    });
  } catch (error) {
    console.error('Error getting booking history:', error);
    res.status(500).json({
      error: error.message || 'Failed to get booking history'
    });
  }
});

// Get queue statistics
router.get('/analytics/queues', async (req, res) => {
  try {
    // In a real implementation, this would provide queue analytics
    res.status(200).json({
      activeQueues: 0,
      averageWaitTime: 0,
      totalUsersInQueues: 0,
      message: 'Queue analytics endpoint - to be implemented'
    });
  } catch (error) {
    console.error('Error getting queue analytics:', error);
    res.status(500).json({
      error: error.message || 'Failed to get queue analytics'
    });
  }
});

module.exports = router;
