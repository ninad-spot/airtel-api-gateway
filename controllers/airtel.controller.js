import { getInvoiceNumber, getOperatorOrderId } from "../getOrderIds.js";
import {
  createSignature,
  getFormattedDate,
  getMandatoryFieldsByType,
  buildApiUrl,
  handleApiError,
} from "../utils.js";
import axios from "axios";

/**
 * Helper function to make API calls to Airtel endpoints
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {string} endpoint - API endpoint path
 * @param {string} apiName - Name of the API for logging
 * @returns {Promise<void>}
 */
async function callAirtelApi(req, res, endpoint, apiName) {
  try {
    const date = getFormattedDate();
    const requestId = Date.now().toString();
    const mid = process.env.AIRTEL_MERCHANT_ID || "1000000024";
    const body = req.body;
    const signature = createSignature(body);
    const headers = {
      "X-Request-Timestamp": date,
      "X-Request-Id": requestId,
      "X-Client-Id": mid,
      Signature: signature,
    };

    console.log(`Request body for ${apiName}:`, body);
    console.log(`Request headers for ${apiName}:`, headers);

    const apiUrl = buildApiUrl(endpoint);
    console.log(`Calling ${apiName} at ${apiUrl}`);
    const timeout = parseInt(process.env.AIRTEL_REQUEST_TIMEOUT) || 30000;

    const response = await axios.post(apiUrl, body, {
      headers,
      timeout,
    });

    console.log(`✅ Response from ${apiName}:`);
    console.log(response.data);

    return res.json(response.data);
  } catch (error) {
    return handleApiError(error, res, apiName);
  }
}
export const moneyLoad = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/transactions/money-load",
    "Airtel Money Load API"
  );
};

export const balanceUpdate = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/transactions/balance-update",
    "Airtel Balance Update API"
  );
};

export const serviceCreation = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/transactions/service-creation",
    "Airtel Service Creation API"
  );
};

export const transactionAcknowledgement = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/transactions/acknowledgement",
    "Airtel Transaction Acknowledgement API"
  );
};
const getDateBreakDown = () => {
  // Get current date and time in IST
const now = new Date();

// Adjust for IST (if running in a different timezone, ensure IST offset)
const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30 in milliseconds
const istTime = new Date(now.getTime() + istOffset);

// Extract components
const hours = String(istTime.getUTCHours()).padStart(2, '0'); // Get hours in 24-hour format
const minutes = String(istTime.getUTCMinutes()).padStart(2, '0');
const seconds = String(istTime.getUTCSeconds()).padStart(2, '0');
const month = String(istTime.getUTCMonth() + 1).padStart(2, '0'); // Months are 0-based, so add 1
const day = String(istTime.getUTCDate()).padStart(2, '0');
const year = String(istTime.getUTCFullYear());

// Format as requested
const time = `${hours}${minutes}${seconds}`; // HHMMSS
const date = `${month}${day}`;              // MMDD
const yearStr = year;
return { time, date, year: yearStr };
}

export const transactionSale = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/transactions/sale",
    "Airtel Transaction Sale API"
  );
};

export const transactionVoid = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/transactions/void",
    "Airtel Transaction Void API"
  );
};

export const terminalVerify = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/terminals/verify",
    "Airtel Terminal Verify API"
  );
};

export const terminalHealth = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/terminals/health",
    "Airtel Terminal Health API"
  );
};

export const batchOfflineSale = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/transactions/batch-offline-sale",
    "Airtel Batch Offline Sale API"
  );
};

export const offlineSale = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/transactions/offline-sale",
    "Airtel Offline Sale API"
  );
};

export const batchEnquiry = async (req, res) => {
  return callAirtelApi(
    req,
    res,
    "/transactions/batch-enquiry",
    "Airtel Batch Enquiry API"
  );
};

export const enquiry = async (req, res) => {
  return callAirtelApi(req, res, "/transactions/enquiry", "Airtel Enquiry API");
};
