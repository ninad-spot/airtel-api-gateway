import * as redis from "redis";

export const getInvoiceNumber = async () => {
  try {
    const client = redis.createClient();

    await client.connect();
    const key = "invoice_no";
    let invoice_id = await client.get(key);
    if (!invoice_id) {
      await client.set(key, 0);
    }

    const multi = client.multi();
    multi.incr(key);
    const incrResult = await multi.exec();

    // Get the new invoice number
    const newInvoiceId = incrResult[0];

    // Check if invoice number exceeds 6-digit limit
    if (newInvoiceId > 999999) {
      await client.quit();
      throw new Error("Invoice number exceeds 6-digit limit");
    }

    // Disconnect Redis client
    await client.quit();

    // Pad the invoice number to 6 digits
    const newString = String(newInvoiceId).padStart(6, "0");

    return newString;
  } catch (error) {
    console.error("Error generating invoice number:", error.message);
    throw error;
  }
};



export const getOperatorOrderId = async () => {
  try {
    // Hardcoded Redis key for AFC system
    const key = "operator_order_id";

    // Get current IST timestamp (YYYYMMDDHHMMSS)
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30 in milliseconds
    const istTime = new Date(now.getTime() + istOffset);

    const year = String(istTime.getUTCFullYear());
    const month = String(istTime.getUTCMonth() + 1).padStart(2, '0');
    const day = String(istTime.getUTCDate()).padStart(2, '0');
    const hours = String(istTime.getUTCHours()).padStart(2, '0');
    const minutes = String(istTime.getUTCMinutes()).padStart(2, '0');
    const seconds = String(istTime.getUTCSeconds()).padStart(2, '0');
    const timestamp = `${year}${month}${day}${hours}${minutes}${seconds}`; // e.g., "20250821130501"

    const client = redis.createClient();

    await client.connect();

    // Check if key exists; if not, initialize to 0
    let order_id = await client.get(key);
    if (!order_id) {
      await client.set(key, 0);
    }

    // Use multi for atomic increment
    const multi = client.multi();
    multi.incr(key);
    const incrResult = await multi.exec();

    // Get the new counter value
    const newOrderId = incrResult[0];

    // Check if counter exceeds 6-digit limit
    if (newOrderId > 999999) {
      await client.quit();
      throw new Error('Operator order ID counter exceeds 6-digit limit');
    }

    await client.quit();

    const paddedCounter = String(newOrderId).padStart(6, '0');

    // Combine timestamp and counter
    const operatorOrderId = `${timestamp}${paddedCounter}`;

    // Verify length constraint
    if (operatorOrderId.length > 32) {
      throw new Error('Operator order ID exceeds 32-character limit');
    }

    return operatorOrderId;
  } catch (error) {
    console.error('Error generating operator order ID:', error.message);
    throw error;
  }
};