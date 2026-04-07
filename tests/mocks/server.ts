// Mock server implementation for jsdom
// MSW 2.x doesn't export setupServer for jsdom, so we create a simple mock
class MockServer {
  private handlers: any[] = [];
  
  constructor(handlers: any[]) {
    this.handlers = handlers;
  }
  
  listen() {
    // No-op for jsdom
  }
  
  resetHandlers() {
    // No-op for jsdom
  }
  
  close() {
    // No-op for jsdom
  }
  
  use(...handlers: any[]) {
    this.handlers.push(...handlers);
  }
}

// Import handlers for initialization (they're used to create the server)
import { usersHandlers } from './users-handlers';

export const server = new MockServer(usersHandlers);
