import { FlexPlugin } from '@twilio/flex-plugin';
import { Actions, Manager } from '@twilio/flex-ui';
import { SyncClient } from 'twilio-sync';

const PLUGIN_NAME = 'OutboundCallPlugin';

export default class OutboundCallPlugin extends FlexPlugin {
  constructor() {
    super(PLUGIN_NAME);
  }

  async init(flex, manager) {
    console.log(
      '[flex-sync-stream-outbound-call] Initializing Outbound Call Plugin...'
    );

    // Initialize Sync Stream listener
    this.initializeSyncStream(manager);
  }

  async initializeSyncStream(manager) {
    try {
      const token = manager.user.token;

      // Initialize Sync client using twilio-sync package
      const syncClient = new SyncClient(token);

      // Get or create the sync stream
      let syncStream;
      try {
        syncStream = await syncClient.stream('outbound-calls');
      } catch (error) {
        if (error.code === 54300) {
          // Stream doesn't exist
          syncStream = await syncClient.stream({
            uniqueName: 'outbound-calls',
            ttl: 3600, // 1 hour TTL
          });
        } else {
          throw error;
        }
      }

      console.log(
        '[flex-sync-stream-outbound-call] Connected to Sync Stream: outbound-calls'
      );

      // Listen for new messages
      syncStream.on('messagePublished', (message) => {
        const outboundData = message.message?.data;
        if (!outboundData) {
          console.log(
            '[flex-sync-stream-outbound-call] Invalid Sync Stream message format:',
            message
          );
          return;
        }
        console.log(
          '[flex-sync-stream-outbound-call] Received Sync Stream message:',
          outboundData
        );
        this.handleOutboundCallMessage(outboundData, manager);
      });
    } catch (error) {
      console.error(
        '[flex-sync-stream-outbound-call] Failed to initialize Sync Stream:',
        error
      );
    }
  }

  handleOutboundCallMessage(data, manager) {
    const { type, consultantId, customerNumber, customerName, callerId } = data;

    if (type !== 'outbound_call') {
      console.log(
        '[flex-sync-stream-outbound-call] Ignoring non-outbound-call message'
      );
      return;
    }

    const workerSid = manager.workerClient.sid;
    console.log(
      `[flex-sync-stream-outbound-call] Current worker: ${workerSid}, Target consultant: ${consultantId}`
    );

    // Check if this message is for the current consultant
    if (consultantId && consultantId !== workerSid) {
      console.log(
        '[flex-sync-stream-outbound-call] Message not for this consultant, ignoring'
      );
      return;
    }

    console.log(
      `[flex-sync-stream-outbound-call] Initiating outbound call to ${customerNumber}`
    );

    // Trigger the outbound call using Flex Actions
    Actions.invokeAction('StartOutboundCall', {
      destination: customerNumber,
      callerId:
        callerId ||
        manager.serviceConfiguration.outbound_call_flows?.default?.caller_id,
      taskAttributes: {
        name: customerName || 'Customer',
        customerNumber: customerNumber,
        direction: 'outbound',
        source: 'sync-stream',
      },
    })
      .then(() => {
        console.log(
          '[flex-sync-stream-outbound-call] Outbound call initiated successfully'
        );
      })
      .catch((error) => {
        console.error(
          '[flex-sync-stream-outbound-call] Failed to initiate outbound call:',
          error
        );
      });
  }
}
