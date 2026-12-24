export interface DeliveryConfig {
  deliveryFee: number;
  minimumOrder: number;
  freeDeliveryThreshold: number | null;
}

export function computeDeliveryFee(subtotal: number, cfg: DeliveryConfig): number {
  if (cfg.freeDeliveryThreshold != null && subtotal >= cfg.freeDeliveryThreshold) return 0;
  return cfg.deliveryFee;
}

export function meetsMinimumOrder(subtotal: number, cfg: DeliveryConfig): boolean {
  return subtotal >= cfg.minimumOrder;
}

export function orderTotal(subtotal: number, cfg: DeliveryConfig): number {
  return subtotal + computeDeliveryFee(subtotal, cfg);
}
