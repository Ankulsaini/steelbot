/**
 * utils/formatResponse.js
 * Converts raw database result objects into human-readable strings
 * that GPT-4o can include naturally in its response to the user.
 */

/**
 * Format product search results into readable text.
 * @param {Array} products - Array of product rows from DB
 * @returns {string} Formatted product availability text
 */
function formatProducts(products) {
  if (!products || products.length === 0) {
    return 'No products found matching your criteria.';
  }

  const lines = products.map((p, i) =>
    `${i + 1}. ${p.grade} ${p.size} (${p.category})
   • Available: ${p.available_quantity} MT
   • Location: ${p.warehouse_name || p.city}
   • Weight/meter: ${p.weight_per_meter} kg/m`
  );

  return `Found ${products.length} product(s):\n${lines.join('\n\n')}`;
}

/**
 * Format a single price record.
 * @param {Object} price - Price row from DB
 * @returns {string} Formatted price text
 */
function formatPrice(price) {
  if (!price) return 'Price information not available for this product.';

  const perMT = price.price_per_mt
    ? `₹${Number(price.price_per_mt).toLocaleString('en-IN')}/MT`
    : 'N/A';
  const perKg = price.price_per_kg
    ? `₹${Number(price.price_per_kg).toFixed(2)}/kg`
    : 'N/A';

  return `Price for ${price.grade} ${price.size}:
• Rate: ${perMT} (${perKg})
• Valid: ${price.effective_date}
• Min. Order: ${price.min_order_qty || 1} MT
• Currency: ${price.currency || 'INR'}`;
}

/**
 * Format order status data.
 * @param {Object} order - Order row from DB
 * @returns {string} Formatted order status text
 */
function formatOrder(order) {
  if (!order) return 'Order not found. Please verify the order ID.';

  const statusEmoji = {
    Placed: '📋',
    Confirmed: '✅',
    Processing: '⚙️',
    Dispatched: '🚚',
    Delivered: '📦',
    Cancelled: '❌',
  };

  const emoji = statusEmoji[order.status] || '📋';

  return `Order ${order.order_id}:
${emoji} Status: ${order.status}
• Items: ${order.items_summary}
• Dispatch Date: ${order.dispatch_date || 'Not yet dispatched'}
• Expected Delivery: ${order.expected_delivery || 'TBD'}
• Tracking: ${order.tracking_number || 'Not available yet'}
• Amount: ₹${Number(order.total_amount || 0).toLocaleString('en-IN')}`;
}

/**
 * Format delivery availability for a city.
 * @param {Object} delivery - Delivery zone row from DB
 * @param {string} city - City name queried
 * @returns {string} Formatted delivery info text
 */
function formatDelivery(delivery, city) {
  if (!delivery || !delivery.serviceable) {
    return `We currently do not deliver to ${city}. Please contact our sales team for special arrangements.`;
  }

  const freightText = delivery.freight_per_mt
    ? `₹${delivery.freight_per_mt}/MT`
    : 'Free';
  const freeAbove = delivery.free_delivery_above_qty
    ? ` (Free delivery above ${delivery.free_delivery_above_qty} MT)`
    : '';

  return `Delivery to ${city}:
✅ Serviceable
• Timeline: ${delivery.delivery_days_min}–${delivery.delivery_days_max} business days
• Freight: ${freightText}${freeAbove}
• State: ${delivery.state || 'N/A'}`;
}

/**
 * Format a list of steel grades/categories.
 * @param {Array} grades - Array of grade objects
 * @returns {string} Formatted grades list
 */
function formatGrades(grades) {
  if (!grades || grades.length === 0) {
    return 'Grade information not available.';
  }
  return `Available steel grades on SteelBazaar:\n${grades
    .map((g) => `• ${g.grade || g.category || g}`)
    .join('\n')}`;
}

module.exports = { formatProducts, formatPrice, formatOrder, formatDelivery, formatGrades };
