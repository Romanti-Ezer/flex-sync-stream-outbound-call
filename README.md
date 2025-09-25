# Flex Sync Stream Outbound Call POC

> **⚠️ DISCLAIMER**: This is sample code for demonstration purposes only. Not intended for production use without additional security, error handling, and monitoring implementations.

This POC demonstrates how to trigger outbound calls in Twilio Flex using Sync Streams when initiated from an external system.

## Architecture

1. **External System** → **Server** → **Twilio Sync Stream** → **Flex Plugin** → **Outbound Call**

## Setup

### 0. Twilio Sync Service Setup

Create a Sync Service in [Twilio Console](https://console.twilio.com/us1/develop/sync/services) and copy the Service SID (starts with `IS...`) for your `.env` file.

### 1. Server Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` with your Twilio credentials:

```
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_SYNC_SERVICE_SID=your_sync_service_sid
PORT=3000
```

Start the server:

```bash
npm start
```

### 2. Flex Plugin Setup

```bash
cd flex-plugin
npm install
npm start
```

## Usage

### Trigger Outbound Call

POST to `http://localhost:3000/trigger-outbound-call` with:

```json
{
  "consultantId": "WKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "customerNumber": "+1234567890",
  "customerName": "John Doe",
  "callerId": "+1234567890"
}
```

**Parameters:**

- `consultantId` (required): Flex Worker SID
- `customerNumber` (required): Customer phone number to call
- `customerName` (optional): Customer display name
- `callerId` (optional): Caller ID for the outbound call

### What Happens

1. Server receives the request
2. Server automatically creates Sync Stream if it doesn't exist
3. Server publishes message to Sync Stream `outbound-calls`
4. Flex plugin listening to the stream receives the message
5. Plugin triggers `StartOutboundCall` action
6. Consultant sees outbound call initiated in Flex

## Demo Screenshots

### 1. Server Running Locally and Request Received

<img src="./screenshots/1-running-server-locally-and-received-request.png" width="360" alt="Server receiving request">

### 2. Browser Console Logs

<img src="./screenshots/2-devtools-console-logs.png" width="600" alt="Console logs showing Sync Stream messages">

### 3. Outbound Call Started in Flex

<img src="./screenshots/3-outbound-call-started.png" width="600" alt="Flex showing initiated outbound call">

## Integration with External System

Configure your external system to POST to the server endpoint when consultant clicks dial:

```javascript
// Example external system integration
fetch('https://your-server.com/trigger-outbound-call', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    consultantId: getCurrentConsultantId(),
    customerNumber: getCustomerNumber(),
    customerName: getCustomerName(),
    callerId: getCallerIdNumber(),
  }),
});
```

## Prerequisites

- Twilio Account with Flex
- Sync Service created in Twilio Console
- Flex plugin deployment permissions
- Node.js 24+ LTS

## Notes

- The `consultantId` should match the Flex Worker SID
- Sync Stream TTL is set to 1 hour
- Plugin only processes messages for the current consultant
- Server automatically creates Sync Stream if it doesn't exist
- Server includes basic error handling and logging

## Production Considerations

This is sample code. For production deployment, consider implementing:

### Code & Architecture

- **Authentication & Authorization**: API keys, JWT tokens, or OAuth
- **Rate Limiting**: Prevent abuse and ensure system stability
- **Input Validation**: Comprehensive parameter validation and sanitization
- **Error Handling**: Retry logic, circuit breakers, and graceful degradation
- **Monitoring & Logging**: Application performance monitoring and structured logging
- **Security**: HTTPS, input sanitization, and security headers
- **Scalability**: Load balancing, clustering, and database persistence
- **Testing**: Unit tests, integration tests, and load testing

### Twilio Sync Stream Improvements

- **Connection Resilience**: Implement reconnection logic for dropped Sync connections
- **Message Deduplication**: Add message IDs to prevent duplicate call triggers
- **Stream Cleanup**: Implement periodic cleanup of old streams and messages
- **Batch Processing**: Handle multiple messages efficiently to avoid rate limits
- **Message Persistence**: Store critical messages in database as backup
- **Stream Partitioning**: Use multiple streams for high-volume scenarios
- **Connection Pooling**: Reuse Sync client connections across requests

### Twilio Flex Integration

- **Worker Authentication**: Ensure proper worker identity verification
- **Plugin Deployment**: Use proper Flex plugin deployment and versioning
- **Error Handling**: Handle Flex API errors and edge cases gracefully
- **Performance**: Monitor plugin performance impact on Flex UI
