require('dotenv').config();
const express = require('express');
const cors = require('cors');
const twilio = require('twilio');

const app = express();
const port = process.env.PORT || 3000;

// Initialize Twilio client
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

app.use(cors());
app.use(express.json());

// Helper function to ensure Sync Stream exists
async function ensureSyncStreamExists() {
  try {
    // Try to get the existing stream
    await client.sync.v1
      .services(process.env.TWILIO_SYNC_SERVICE_SID)
      .syncStreams('outbound-calls')
      .fetch();

    console.log('Sync Stream already exists: outbound-calls');
  } catch (error) {
    if (error.code === 20404) {
      // Stream doesn't exist, create it
      try {
        await client.sync.v1
          .services(process.env.TWILIO_SYNC_SERVICE_SID)
          .syncStreams.create({
            uniqueName: 'outbound-calls',
            ttl: 3600, // 1 hour TTL
          });

        console.log('Created new Sync Stream: outbound-calls');
      } catch (createError) {
        console.error('Failed to create Sync Stream:', createError);
        throw createError;
      }
    } else {
      console.error('Error checking Sync Stream:', error);
      throw error;
    }
  }
}

// Endpoint to trigger outbound call
app.post('/trigger-outbound-call', async (req, res) => {
  try {
    const { consultantId, customerNumber, customerName, callerId } = req.body;

    if (!consultantId || !customerNumber) {
      return res.status(400).json({
        error: 'Missing required fields: consultantId, customerNumber',
      });
    }

    // Create message for Sync Stream
    const message = {
      type: 'outbound_call',
      consultantId,
      customerNumber,
      customerName: customerName || 'Customer',
      callerId,
      timestamp: new Date().toISOString(),
    };

    // Ensure Sync Stream exists before sending message
    await ensureSyncStreamExists();

    // Send message to Sync Stream
    await client.sync.v1
      .services(process.env.TWILIO_SYNC_SERVICE_SID)
      .syncStreams('outbound-calls')
      .streamMessages.create({ data: message });

    console.log('Message sent to Sync Stream:', message);

    res.json({
      success: true,
      message: 'Outbound call request sent to Flex',
      data: message,
    });
  } catch (error) {
    console.error('Error sending message to Sync Stream:', error);
    res.status(500).json({
      error: 'Failed to trigger outbound call',
      details: error.message,
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`Health check: http://localhost:${port}/health`);
});
