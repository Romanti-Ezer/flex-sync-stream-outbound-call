# Example: Testing the POC

## 1. Start the Server

```bash
cd server
npm install
npm start
```

## 2. Test the Endpoint

```bash
curl -X POST http://localhost:3000/trigger-outbound-call \
  -H "Content-Type: application/json" \
  -d '{
    "consultantId": "WK1234567890abcdef1234567890abcdef",
    "customerNumber": "+1234567890",
    "customerName": "Test Customer",
    "callerId": "+1234567890"
  }'
```

## 3. Expected Response

```json
{
  "success": true,
  "message": "Outbound call request sent to Flex",
  "data": {
    "type": "outbound_call",
    "consultantId": "WK1234567890abcdef1234567890abcdef",
    "customerNumber": "+1234567890",
    "customerName": "Test Customer",
    "callerId": "+1234567890",
    "timestamp": "2025-09-25T10:30:00.000Z"
  }
}
```

## 4. Run Flex Plugin

```bash
cd flex-plugin
npm install
npm start
```

The plugin will automatically listen to the Sync Stream and trigger outbound calls when messages are received.
