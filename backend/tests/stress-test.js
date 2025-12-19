import { io } from 'socket.io-client';
import { performance } from 'perf_hooks';

/**
 * Stress Test Script for WebSocket Connections
 * 
 * This script simulates multiple concurrent WebSocket clients connecting
 * to the chat server and sending messages to test performance and scalability.
 * 
 * Usage:
 *   node tests/stress-test.js [options]
 * 
 * Options:
 *   --clients <number>    Number of concurrent clients (default: 100)
 *   --messages <number>   Messages per client (default: 10)
 *   --room <roomId>       Room ID to join (default: requires valid room ID)
 *   --url <url>           Server URL (default: http://localhost:3000)
 *   --token <token>       JWT token for authentication
 */

const args = process.argv.slice(2);
const getArg = (name, defaultValue) => {
  const index = args.indexOf(name);
  return index !== -1 && args[index + 1] ? args[index + 1] : defaultValue;
};

const NUM_CLIENTS = parseInt(getArg('--clients', '100'));
const MESSAGES_PER_CLIENT = parseInt(getArg('--messages', '10'));
const SERVER_URL = getArg('--url', 'http://localhost:3000');
const TOKEN = getArg('--token', '');
const ROOM_ID = getArg('--room', '');

if (!TOKEN) {
  console.error('Error: JWT token is required. Use --token <token>');
  process.exit(1);
}

if (!ROOM_ID) {
  console.error('Error: Room ID is required. Use --room <roomId>');
  process.exit(1);
}

/**
 * Create a single test client
 */
function createClient(clientId) {
  return new Promise((resolve, reject) => {
    const socket = io(SERVER_URL, {
      auth: { token: TOKEN },
      transports: ['websocket']
    });

    const stats = {
      clientId,
      connected: false,
      joined: false,
      messagesSent: 0,
      messagesReceived: 0,
      errors: [],
      startTime: null,
      endTime: null
    };

    socket.on('connect', () => {
      stats.connected = true;
      stats.startTime = performance.now();
      socket.emit('join_room', { roomId: ROOM_ID });
    });

    socket.on('room_joined', () => {
      stats.joined = true;
      resolve({ socket, stats });
    });

    socket.on('new_message', () => {
      stats.messagesReceived++;
    });

    socket.on('error', (error) => {
      stats.errors.push(error);
    });

    socket.on('connect_error', (error) => {
      stats.errors.push(error.message);
      reject(error);
    });

    // Timeout after 10 seconds
    setTimeout(() => {
      if (!stats.joined) {
        socket.disconnect();
        reject(new Error(`Client ${clientId} timeout`));
      }
    }, 10000);
  });
}

/**
 * Run stress test
 */
async function runStressTest() {
  console.log('='.repeat(60));
  console.log('WebSocket Stress Test');
  console.log('='.repeat(60));
  console.log(`Server URL: ${SERVER_URL}`);
  console.log(`Number of clients: ${NUM_CLIENTS}`);
  console.log(`Messages per client: ${MESSAGES_PER_CLIENT}`);
  console.log(`Room ID: ${ROOM_ID}`);
  console.log('='.repeat(60));
  console.log();

  const startTime = performance.now();
  const clients = [];
  const results = [];

  // Create all clients
  console.log(`Creating ${NUM_CLIENTS} clients...`);
  const clientPromises = [];
  for (let i = 0; i < NUM_CLIENTS; i++) {
    clientPromises.push(
      createClient(i + 1)
        .catch((error) => {
          console.error(`Failed to create client ${i + 1}:`, error.message);
          return null;
        })
    );
  }

  const clientResults = await Promise.all(clientPromises);
  const successfulClients = clientResults.filter(c => c !== null);
  
  console.log(`Successfully connected ${successfulClients.length}/${NUM_CLIENTS} clients`);
  console.log();

  // Wait a bit for all connections to stabilize
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Send messages from each client
  console.log(`Sending ${MESSAGES_PER_CLIENT} messages from each client...`);
  const messagePromises = [];
  
  for (const { socket, stats } of successfulClients) {
    for (let i = 0; i < MESSAGES_PER_CLIENT; i++) {
      const promise = new Promise((resolve) => {
        setTimeout(() => {
          socket.emit('send_message', {
            roomId: ROOM_ID,
            text: `Message ${i + 1} from client ${stats.clientId}`
          });
          stats.messagesSent++;
          resolve();
        }, i * 100); // Stagger messages by 100ms
      });
      messagePromises.push(promise);
    }
  }

  await Promise.all(messagePromises);
  
  // Wait for messages to propagate
  console.log('Waiting for messages to propagate...');
  await new Promise(resolve => setTimeout(resolve, 5000));

  // Collect statistics
  const endTime = performance.now();
  const totalTime = (endTime - startTime) / 1000;

  let totalMessagesSent = 0;
  let totalMessagesReceived = 0;
  let totalErrors = 0;

  for (const { socket, stats } of successfulClients) {
    stats.endTime = performance.now();
    totalMessagesSent += stats.messagesSent;
    totalMessagesReceived += stats.messagesReceived;
    totalErrors += stats.errors.length;
    results.push(stats);
    socket.disconnect();
  }

  // Print results
  console.log();
  console.log('='.repeat(60));
  console.log('Test Results');
  console.log('='.repeat(60));
  console.log(`Total time: ${totalTime.toFixed(2)}s`);
  console.log(`Successful connections: ${successfulClients.length}/${NUM_CLIENTS}`);
  console.log(`Total messages sent: ${totalMessagesSent}`);
  console.log(`Total messages received: ${totalMessagesReceived}`);
  console.log(`Total errors: ${totalErrors}`);
  console.log(`Messages per second: ${(totalMessagesSent / totalTime).toFixed(2)}`);
  console.log(`Average latency per message: ${(totalTime / totalMessagesSent * 1000).toFixed(2)}ms`);
  console.log('='.repeat(60));

  // Performance analysis
  const connectionTimes = results
    .filter(r => r.startTime && r.endTime)
    .map(r => (r.endTime - r.startTime) / 1000);
  
  if (connectionTimes.length > 0) {
    const avgConnectionTime = connectionTimes.reduce((a, b) => a + b, 0) / connectionTimes.length;
    const maxConnectionTime = Math.max(...connectionTimes);
    const minConnectionTime = Math.min(...connectionTimes);
    
    console.log();
    console.log('Connection Statistics:');
    console.log(`  Average connection time: ${avgConnectionTime.toFixed(2)}s`);
    console.log(`  Min connection time: ${minConnectionTime.toFixed(2)}s`);
    console.log(`  Max connection time: ${maxConnectionTime.toFixed(2)}s`);
  }

  // Client statistics
  const clientsWithErrors = results.filter(r => r.errors.length > 0).length;
  if (clientsWithErrors > 0) {
    console.log();
    console.log(`Warning: ${clientsWithErrors} clients encountered errors`);
  }

  console.log();
  console.log('Test completed!');
}

// Run the test
runStressTest().catch((error) => {
  console.error('Test failed:', error);
  process.exit(1);
});


