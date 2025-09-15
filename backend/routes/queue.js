const express = require('express');
const router = express.Router();
const blockchainService = require('../src/services/blockchainService');

// Join queue for a train
router.post('/join', async (req, res) => {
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

    const result = await blockchainService.joinQueue(userAddress, trainId);

    res.status(200).json({
      success: true,
      transactionHash: result.transactionHash,
      message: 'Successfully joined queue'
    });
  } catch (error) {
    console.error('Error in join queue:', error);
    res.status(500).json({ error: error.message || 'Failed to join queue' });
  }
});

// Get queue position for user
router.get('/position/:userAddress/:trainId', async (req, res) => {
  try {
    const { userAddress, trainId } = req.params;

    if (!blockchainService.isValidAddress(userAddress)) {
      return res.status(400).json({
        error: 'Invalid user address'
      });
    }

    const position = await blockchainService.getQueuePosition(userAddress, trainId);

    res.status(200).json({
      position,
      inQueue: position > 0
    });
  } catch (error) {
    console.error('Error getting queue position:', error);
    res.status(500).json({
      error: error.message || 'Failed to get queue position'
    });
  }
});

router.get('/status/:userAddress/:trainId', async (req, res) => {
  try {
    // Prevent any caching of queue status responses
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    const { userAddress, trainId } = req.params;
    // This endpoint now drives the queue simulation.
    const queueStatus = await blockchainService.processAndGetQueueStatus(userAddress, trainId);
    res.status(200).json(queueStatus);
  } catch (error) {
    console.error('Error getting queue status:', error);
    res.status(500).json({ error: error.message || 'Failed to get queue status' });
  }
});

// Get queue information for a train
router.get('/info/:trainId', async (req, res) => {
  try {
    // Prevent caching here as well
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    const { trainId } = req.params;

    // This endpoint will now advance the queue
    const queueInfo = await blockchainService.getQueueInfo(trainId);

    res.status(200).json(queueInfo);
  } catch (error) {
    console.error('Error getting queue info:', error);
    res.status(500).json({
      error: error.message || 'Failed to get queue info'
    });
  }
});

// Get number of people ahead in queue
router.get('/ahead/:userAddress/:trainId', async (req, res) => {
  try {
    const { userAddress, trainId } = req.params;

    if (!blockchainService.isValidAddress(userAddress)) {
      return res.status(400).json({
        error: 'Invalid user address'
      });
    }

    const peopleAhead = await blockchainService.getPeopleAhead(userAddress, trainId);

    res.status(200).json({
      peopleAhead,
      estimatedWaitTime: peopleAhead * 600 // Assuming 10 minutes per person
    });
  } catch (error) {
    console.error('Error getting people ahead:', error);
    res.status(500).json({
      error: error.message || 'Failed to get people ahead count'
    });
  }
});

// Check if it's user's turn
router.get('/turn/:userAddress/:trainId', async (req, res) => {
  try {
    const { userAddress, trainId } = req.params;

    if (!blockchainService.isValidAddress(userAddress)) {
      return res.status(400).json({
        error: 'Invalid user address'
      });
    }

    const isUserTurn = await blockchainService.isUserTurn(userAddress, trainId);

    res.status(200).json({
      isYourTurn: isUserTurn,
      canBook: isUserTurn
    });
  } catch (error) {
    console.error('Error checking user turn:', error);
    res.status(500).json({
      error: error.message || 'Failed to check user turn'
    });
  }
});

// Get queue status for user across all trains
router.get('/status/:userAddress', async (req, res) => {
  try {
    const { userAddress } = req.params;

    if (!blockchainService.isValidAddress(userAddress)) {
      return res.status(400).json({
        error: 'Invalid user address'
      });
    }

    // This would need to be implemented to check multiple trains
    // For now, return a placeholder
    res.status(200).json({
      queues: [],
      activeTurns: [],
      message: 'Queue status endpoint - to be implemented'
    });
  } catch (error) {
    console.error('Error getting queue status:', error);
    res.status(500).json({
      error: error.message || 'Failed to get queue status'
    });
  }
});

module.exports = router;
