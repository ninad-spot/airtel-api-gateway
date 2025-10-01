import crypto from "crypto";

/**
 * Builds a complete API URL by combining the base URL from environment variables with the endpoint path
 * @param {string} endpoint - The API endpoint path (should start with a slash)
 * @returns {string} The complete API URL
 */
export const buildApiUrl = (endpoint) => {
  const baseUrl = process.env.AIRTEL_BASE_URL || 'https://apbuat.airtelbank.com:8443/payments-uat/transit/acq';
  // Make sure endpoint starts with a slash
  const formattedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${formattedEndpoint}`;
};

export const getMandatoryFieldsByType = (type) => {
  switch (type) {
    case "MONEY_LOAD":
      return [
        "amount",
        "time",
        "date",
        "year",
        "stan",
        "invoiceNo",
        "terminalId",
        "merchantId",
        "operatorOrderId",
        "paymentMode",
        "cardDetails.encPAN",
        "cardDetails.encTrack2",
        "cardDetails.encExpiryDate",
        "cardDetails.iccData",
        "cardDetails.posConditionCode",
        "cardDetails.posEntryMode",
        "cardDetails.aid",
        "cardDetails.dataKsn",
        "cardDetails.maskCardNo",
        "txnAddnDetails.latitude",
        "txnAddnDetails.longitude",
        "terminalFirmwareVersion",
        "terminalAppVersion",
      ];
  }
};
export const getFormattedDate = () => {
  const date = new Date();
  const formatted =
    date.getFullYear() +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0") +
    "T" +
    String(date.getHours()).padStart(2, "0") +
    ":" +
    String(date.getMinutes()).padStart(2, "0") +
    ":" +
    String(date.getSeconds()).padStart(2, "0");
  return formatted;
};

export const createSignature = (payload) => {
  const HMAC_SHA256 = "sha256";
  const SECRET_SALT = process.env.AIRTEL_SECRET_SALT || "secretSalt130";

  function calculateHMAC256TransactionHash(data, secretSalt) {
    return crypto
      .createHmac(HMAC_SHA256, secretSalt)
      .update(data)
      .digest("hex");
  }

  const signature = calculateHMAC256TransactionHash(
    JSON.stringify(payload),
    SECRET_SALT
  );
  return signature;
};

const paddedDigitsByType = (type) => {
  switch (type) {
    case "PAN":
      return 8;
    case "EXPIRY_DATE":
      return 4;
    case "TRACK2_DATA":
      return 11;
    case "PIN":
      return 8;
    default:
      0;
  }
};

const encryptData = (type, value) => {
  const IPEK = process.env.IPEK;
  const transactionKSN = process.env.TRANSACTIONKSN;

  const paddingByType = paddedDigitsByType(type);

  const paddedData = value.padStart(24, "0");

  const hexData = Buffer.from(paddedData, "utf8").toString("hex").toUpperCase();

  const key = Buffer.from(IPEK, "hex");
  const iv = Buffer.alloc(8, 0);
  const cipher = crypto.createCipheriv("des-ede3-cbc", key, iv);
  cipher.setAutoPadding(false);

  let encrypted = cipher.update(Buffer.from(hexData, "hex"));
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return encrypted.toString("hex").toUpperCase();
};

/**
 * Common error handler for API requests
 * @param {Error} error - The error object from axios
 * @param {Response} res - Express response object
 * @param {string} apiName - Name of the API for logging purposes
 */
export const handleApiError = (error, res, apiName = 'Airtel API') => {
  console.error(`❌ Error occurred while calling ${apiName}`);

  if (error.response) {
    // API responded with error status
    console.error("🧾 Status:", error.response.status);
    console.error("🧾 Headers:", error.response.headers);
    console.error("🧾 Data:", error.response.data);

    return res.status(error.response.status).json({
      message: `${apiName} returned an error`,
      error: error.response.data,
      status: error.response.status
    });
  } else if (error.request) {
    // Request was made but no response received
    console.error("📭 No response received from server:");
    console.error(error.request);

    return res.status(504).json({
      message: `No response received from ${apiName}`,
      error: "Gateway Timeout"
    });
  } else {
    // Something went wrong in setting up the request
    console.error("⚙️ Error setting up request:", error.message);

    return res.status(500).json({
      message: `Failed to call ${apiName}`,
      error: error.message
    });
  }
};
