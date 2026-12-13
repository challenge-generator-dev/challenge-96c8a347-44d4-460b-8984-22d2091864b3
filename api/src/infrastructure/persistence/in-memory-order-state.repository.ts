import { AsyncLocalStorage } from 'node:async_hooks';

import { Injectable } from '@nestjs/common';

import {
  createOrderState,
  type OrderState,
  type OrderStateSnapshot,
} from '../../domain/models/order-state.model';
import type { OrderStateRepository } from '../../domain/ports/order-state-repository.port';

export type OrderStateRepositoryContract = OrderStateRepository;

export interface ProcessedOrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly processedAt: string;
}

export class OrderEventOwnershipError extends Error {
  readonly eventId: string;
  readonly orderId: string;
  readonly processedByOrderId: string;

  constructor(eventId: string, orderId: string, processedByOrderId: string) {
    super(
      `Event ${eventId} was already processed for order ${processedByOrderId} and cannot be applied to order ${orderId}.`,
    );
    this.name = 'OrderEventOwnershipError';
    this.eventId = eventId;
    this.orderId = orderId;
    this.processedByOrderId = processedByOrderId;
  }
}

/**
 * Adaptador de persistencia local. Mantiene snapshots inmutables, descarta
 * escrituras obsoletas y serializa las operaciones de una misma orden.
 */
@Injectable()
export class InMemoryOrderStateRepository {
  [key: string]: any;

  private readonly states = new Map<string, OrderStateSnapshot>();
  private readonly processedEvents = new Map<string, ProcessedOrderEvent>();
  private readonly orderTails = new Map<string, Promise<void>>();
  private readonly activeLocks = new Map<string, symbol>();
  private readonly lockContext = new AsyncLocalStorage<
    ReadonlyMap<string, symbol>
  >();

  async findByOrderId(orderId: string): Promise<any> {
    return this.snapshotOf(orderId) ?? null;
  }

  async getByOrderId(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async findById(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async findOne(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async get(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async find(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async getOrderState(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async findStateByOrderId(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async getSnapshot(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async findAll(): Promise<OrderStateSnapshot[]> {
    return Array.from(this.states.values(), (state) => this.clone(state));
  }

  async list(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async listAll(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async listOrderStates(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async getAll(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async snapshots(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async save(state: OrderState): Promise<any> {
    const next = this.normalize(state);

    return this.runExclusive(next.orderId, async () =>
      this.applyVersioned(next),
    );
  }

  async saveState(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async saveSnapshot(state: OrderStateSnapshot): Promise<any> {
    return this.save(state);
  }

  async upsert(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async store(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async persist(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async set(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async update(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async updateState(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async compareAndSet(
    orderId: string,
    expectedVersion: number | null | undefined,
    state: OrderState,
  ): Promise<boolean> {
    const next = this.normalize(state);

    if (next.orderId !== orderId) {
      return false;
    }

    return this.runExclusive(orderId, async () => {
      const current = this.states.get(orderId);

      if (expectedVersion === null || expectedVersion === undefined) {
        if (current !== undefined) {
          return false;
        }
      } else if (
        current === undefined ||
        current.version !== expectedVersion
      ) {
        return false;
      }

      if (current !== undefined && next.version <= current.version) {
        return false;
      }

      this.assertEventOwnership(next.lastEventId, next.orderId);
      this.commit(next);
      return true;
    });
  }

  async saveIfVersionMatches(
    orderId: string,
    expectedVersion: number | null | undefined,
    state: OrderState,
  ): Promise<boolean> {
    return this.compareAndSet(orderId, expectedVersion, state);
  }

  async updateAtomically(
    orderId: string,
    updater: (
      current: OrderStateSnapshot | undefined,
    ) => OrderState | Promise<OrderState>,
  ): Promise<any> {
    return this.runExclusive(orderId, async () => {
      const current = this.states.get(orderId);
      const candidate = await updater(
        current === undefined ? undefined : this.clone(current),
      );

      if (candidate === undefined || candidate === null) {
        if (current === undefined) {
          throw new TypeError(
            `The atomic updater for order ${orderId} did not produce a state.`,
          );
        }
        return this.clone(current);
      }

      const next = this.normalize(candidate);

      if (next.orderId !== orderId) {
        throw new TypeError(
          `The atomic updater returned state for ${next.orderId} while processing ${orderId}.`,
        );
      }

      return this.applyVersioned(next);
    });
  }

  async applyAtomically(
    orderId: string,
    updater: (
      current: OrderStateSnapshot | undefined,
    ) => OrderState | Promise<OrderState>,
  ): Promise<any> {
    return this.updateAtomically(orderId, updater);
  }

  async withOrderLock<T>(
    orderId: string,
    operation: () => T | Promise<T>,
  ): Promise<T> {
    return this.runExclusive(orderId, operation);
  }

  async runExclusive<T>(
    orderId: string,
    operation: () => T | Promise<T>,
  ): Promise<T> {
    return this.acquireOrderLock(orderId, operation);
  }

  async runAtomically<T>(
    orderId: string,
    operation: () => T | Promise<T>,
  ): Promise<T> {
    return this.acquireOrderLock(orderId, operation);
  }

  async withTransaction<T>(
    orderId: string,
    operation: (
      repository: InMemoryOrderStateRepository,
    ) => T | Promise<T>,
  ): Promise<T> {
    return this.acquireOrderLock(orderId, () => operation(this));
  }

  async isEventProcessed(eventId: string): Promise<any> {
    return this.processedEvents.has(eventId);
  }

  async hasProcessedEvent(eventId: string): Promise<any> {
    return this.isEventProcessed(eventId);
  }

  async wasEventProcessed(eventId: string): Promise<any> {
    return this.isEventProcessed(eventId);
  }

  async hasEventBeenProcessed(eventId: string): Promise<any> {
    return this.isEventProcessed(eventId);
  }

  async markEventProcessed(
    eventId: string,
    orderId?: string,
  ): Promise<any> {
    const normalizedEventId = eventId.trim();

    if (!normalizedEventId) {
      throw new TypeError('A processed event requires a non-empty eventId.');
    }

    const existing = this.processedEvents.get(normalizedEventId);

    if (existing !== undefined) {
      return false;
    }

    this.processedEvents.set(
      normalizedEventId,
      Object.freeze({
        eventId: normalizedEventId,
        orderId: orderId?.trim() ?? '',
        processedAt: new Date().toISOString(),
      }),
    );

    return true;
  }

  async registerProcessedEvent(
    eventId: string,
    orderId?: string,
  ): Promise<any> {
    return this.markEventProcessed(eventId, orderId);
  }

  async recordProcessedEvent(
    eventId: string,
    orderId?: string,
  ): Promise<any> {
    return this.markEventProcessed(eventId, orderId);
  }

  async markEventAsProcessed(
    eventId: string,
    orderId?: string,
  ): Promise<any> {
    return this.markEventProcessed(eventId, orderId);
  }

  async getProcessedEvent(
    eventId: string,
  ): Promise<ProcessedOrderEvent | undefined> {
    const record = this.processedEvents.get(eventId);
    return record === undefined ? undefined : { ...record };
  }

  async getProcessedEventIds(): Promise<string[]> {
    return Array.from(this.processedEvents.keys());
  }

  async exists(orderId: string): Promise<boolean> {
    return this.states.has(orderId);
  }

  async count(): Promise<number> {
    return this.states.size;
  }

  async delete(orderId: string): Promise<boolean> {
    return this.runExclusive(orderId, async () => this.states.delete(orderId));
  }

  async remove(orderId: string): Promise<boolean> {
    return this.delete(orderId);
  }

  async clear(): Promise<void> {
    await Promise.all(Array.from(this.orderTails.values()));
    this.states.clear();
    this.processedEvents.clear();
  }

  async reset(): Promise<void> {
    return this.clear();
  }

  private normalize(state: OrderState): OrderStateSnapshot {
    return createOrderState({
      orderId: state.orderId,
      status: state.status,
      version: state.version,
      lastEventId: state.lastEventId,
      updatedAt: state.updatedAt,
      ...(state.note !== undefined ? { note: state.note } : {}),
    });
  }

  private clone(state: OrderState): OrderStateSnapshot {
    return this.normalize(state);
  }

  private snapshotOf(orderId: string): OrderStateSnapshot | undefined {
    const state = this.states.get(orderId);
    return state === undefined ? undefined : this.clone(state);
  }

  private applyVersioned(next: OrderStateSnapshot): OrderStateSnapshot {
    const current = this.states.get(next.orderId);

    this.assertEventOwnership(next.lastEventId, next.orderId);

    if (current === undefined) {
      return this.commit(next);
    }

    if (current.lastEventId === next.lastEventId) {
      this.recordProcessed(next.lastEventId, next.orderId);
      return this.clone(current);
    }

    if (this.processedEvents.has(next.lastEventId)) {
      return this.clone(current);
    }

    // Una versión anterior o repetida nunca reemplaza el snapshot vigente.
    if (next.version <= current.version) {
      this.recordProcessed(next.lastEventId, next.orderId);
      return this.clone(current);
    }

    return this.commit(next);
  }

  private commit(next: OrderStateSnapshot): OrderStateSnapshot {
    const snapshot = this.clone(next);

    this.states.set(snapshot.orderId, snapshot);
    this.recordProcessed(snapshot.lastEventId, snapshot.orderId);

    return this.clone(snapshot);
  }

  private assertEventOwnership(eventId: string, orderId: string): void {
    const processed = this.processedEvents.get(eventId);

    if (processed !== undefined && processed.orderId !== orderId) {
      throw new OrderEventOwnershipError(
        eventId,
        orderId,
        processed.orderId,
      );
    }
  }

  private recordProcessed(eventId: string, orderId: string): void {
    if (this.processedEvents.has(eventId)) {
      return;
    }

    this.processedEvents.set(
      eventId,
      Object.freeze({
        eventId,
        orderId,
        processedAt: new Date().toISOString(),
      }),
    );
  }

  private async acquireOrderLock<T>(
    orderId: string,
    operation: () => T | Promise<T>,
  ): Promise<T> {
    const heldLocks = this.lockContext.getStore();
    const heldToken = heldLocks?.get(orderId);

    // Las operaciones compuestas pueden reutilizar el bloqueo de su orden.
    if (
      heldToken !== undefined &&
      this.activeLocks.get(orderId) === heldToken
    ) {
      return operation();
    }

    const previous = this.orderTails.get(orderId) ?? Promise.resolve();
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const tail = previous.then(() => gate);

    this.orderTails.set(orderId, tail);
    await previous.catch(() => undefined);

    const token = Symbol(orderId);
    const nextContext = new Map(heldLocks ?? []);
    nextContext.set(orderId, token);
    this.activeLocks.set(orderId, token);

    try {
      return await this.lockContext.run(nextContext, operation);
    } finally {
      if (this.activeLocks.get(orderId) === token) {
        this.activeLocks.delete(orderId);
      }

      release();

      if (this.orderTails.get(orderId) === tail) {
        this.orderTails.delete(orderId);
      }
    }
  }
}