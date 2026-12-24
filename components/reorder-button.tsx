"use client";

import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/components/cart-provider";
import type { OrderItem } from "@/lib/types";
import { Button } from "@/components/ui/button";

export function ReorderButton({ items }: { items: OrderItem[] }) {
  const { add } = useCart();
  const router = useRouter();

  async function reorder() {
    const supabase = createClient();
    const ids = items.map((i) => i.product_id).filter(Boolean) as string[];
    if (ids.length === 0) {
      toast.error("Производите од оваа нарачка повеќе не се достапни.");
      return;
    }
    const { data } = await supabase.from("products").select("*").in("id", ids).eq("is_active", true);
    let added = 0;
    for (const item of items) {
      const p = (data ?? []).find((x) => x.id === item.product_id);
      if (!p || p.stock_quantity <= 0) continue;
      add(
        {
          productId: p.id,
          name: p.name,
          slug: p.slug,
          price: Number(p.price),
          imageUrl: p.image_url,
          packageQuantity: p.package_quantity,
          stockQuantity: p.stock_quantity,
        },
        item.quantity
      );
      added++;
    }
    if (added === 0) toast.error("Производите од оваа нарачка моментално не се достапни.");
    else router.push("/korpa");
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={reorder}>
      <RotateCcw className="size-4" /> Нарачај повторно
    </Button>
  );
}
