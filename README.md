# 📊 Reports & Analytics Module (Member 9)

## What this module provides
Read‑only analytics endpoints for a multi‑warehouse inventory system.

| Endpoint (GET) | Description |
|----------------|-------------|
| `/api/reports/inventory-summary` | Total stock value & item count per warehouse |
| `/api/reports/low-stock` | Products where `quantity ≤ reorderLevel` (paginated) |
| `/api/reports/purchase-orders` | PO count & sum of `totalAmount` grouped by status |
| `/api/reports/transfers` | Transfer count by status |
| `/api/reports/shipments` | Shipment count by status |
| `/api/reports/supplier-performance` | Orders per supplier + average lead‑time (days) |

All responses are wrapped in:

```json
{
  "success": true,
  "data": …   // array or object depending on the endpoint
}
