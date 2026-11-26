import { EventEmitter } from 'node:events';

class DomainEventBus extends EventEmitter {
  /**
   * Dispatches a domain event to all registered listeners and isolates listener errors
   * so secondary workflows (activity logging, notifications) never crash the API request.
   * @param {string} eventType
   * @param {object} payload
   */
  async dispatch(eventType, payload) {
    const handlers = this.listeners(eventType);
    if (handlers.length === 0) return;

    const results = await Promise.allSettled(
      handlers.map((handler) => Promise.resolve(handler(payload)))
    );

    for (const result of results) {
      if (result.status === 'rejected') {
        console.error(`[EventBus] Handler failed for ${eventType}:`, result.reason);
      }
    }
  }
}

export const eventBus = new DomainEventBus();
