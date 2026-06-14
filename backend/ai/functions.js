/**
 * ai/functions.js
 * GPT-4o function definitions (tools) that allow the AI to call
 * SteelBazaar's internal APIs for real-time data retrieval.
 */

const FUNCTIONS = [
  {
    type: 'function',
    function: {
      name: 'search_products',
      description:
        'Search for steel products by grade, size, and city. Use this when the customer asks about stock availability, product availability, or what products are available in a location.',
      parameters: {
        type: 'object',
        properties: {
          grade: {
            type: 'string',
            description: 'Steel grade e.g. Fe500, Fe550, Fe415, Fe500D, Fe550D, HR, CR, MS',
          },
          size: {
            type: 'string',
            description: 'Size in mm e.g. 12mm, 16mm, 8mm, 10mm, 25mm, or thickness for sheets',
          },
          city: {
            type: 'string',
            description: 'City name in India where the customer wants the product',
          },
          category: {
            type: 'string',
            description: 'Product category: TMT Bar, HR Coil, CR Coil, MS Plate, Structural, Pipe',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_price',
      description:
        "Get today's current price for a steel product. Use when the customer asks about price, rate, cost, kitna lagega, daam kya hai.",
      parameters: {
        type: 'object',
        properties: {
          grade: {
            type: 'string',
            description: 'Steel grade e.g. Fe500, Fe550, Fe415',
          },
          size: {
            type: 'string',
            description: 'Size in mm e.g. 12mm, 16mm, 20mm',
          },
          city: {
            type: 'string',
            description: 'City for price lookup (prices vary by location)',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'track_order',
      description:
        'Track order status and delivery information. Use when the customer provides an order ID or asks about their order status.',
      parameters: {
        type: 'object',
        properties: {
          order_id: {
            type: 'string',
            description: 'Order ID or reference number provided by the customer (e.g. SB001, ORD-12345)',
          },
        },
        required: ['order_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'check_delivery',
      description:
        "Check if SteelBazaar delivers to a city and get the delivery timeline and freight charges. Use when the customer asks about delivery, shipping, kya aap deliver karte ho.",
      parameters: {
        type: 'object',
        properties: {
          city: {
            type: 'string',
            description: 'City name in India to check delivery availability',
          },
        },
        required: ['city'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_all_grades',
      description:
        'Get the list of all steel grades and categories available on SteelBazaar. Use when the customer asks what types of steel or products are available.',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
];

module.exports = FUNCTIONS;
