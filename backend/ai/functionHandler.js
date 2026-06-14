/**
 * ai/functionHandler.js
 * Routes GPT-4o function calls to the appropriate DB query functions
 * and formats the result for inclusion back in the conversation.
 */

const { searchProducts, getAllGrades } = require('../db/products.db');
const { getCurrentPrice } = require('../db/price.db');
const { getOrderStatus } = require('../db/orders.db');
const { checkDelivery } = require('../db/delivery.db');
const {
  formatProducts,
  formatPrice,
  formatOrder,
  formatDelivery,
  formatGrades,
} = require('../utils/formatResponse');
const logger = require('../utils/logger');

/**
 * Execute the function requested by GPT-4o and return a formatted result string.
 * @param {string} name - The function name as defined in functions.js
 * @param {Object} args - Parsed arguments from GPT's tool_call
 * @returns {Promise<string>} JSON string of the result to send back to GPT
 */
async function handleFunctionCall(name, args) {
  logger.info('Function call invoked', { function: name, args });

  try {
    switch (name) {
      case 'search_products': {
        const products = await searchProducts(args);
        return JSON.stringify({
          success: true,
          data: products,
          formatted: formatProducts(products),
          count: products.length,
        });
      }

      case 'get_price': {
        const price = await getCurrentPrice(args);
        return JSON.stringify({
          success: true,
          data: price,
          formatted: formatPrice(price),
        });
      }

      case 'track_order': {
        const order = await getOrderStatus(args.order_id);
        return JSON.stringify({
          success: !!order,
          data: order,
          formatted: formatOrder(order),
        });
      }

      case 'check_delivery': {
        const delivery = await checkDelivery(args.city);
        return JSON.stringify({
          success: true,
          data: delivery,
          formatted: formatDelivery(delivery, args.city),
        });
      }

      case 'get_all_grades': {
        const grades = await getAllGrades();
        return JSON.stringify({
          success: true,
          data: grades,
          formatted: formatGrades(grades),
        });
      }

      default:
        logger.warn('Unknown function call received', { name });
        return JSON.stringify({
          success: false,
          error: `Unknown function: ${name}`,
        });
    }
  } catch (err) {
    logger.error('Function handler error', { function: name, error: err.message });
    return JSON.stringify({
      success: false,
      error: 'Failed to retrieve data. Please try again.',
    });
  }
}

module.exports = { handleFunctionCall };
