import { Router } from "express";
import { balanceUpdate, batchEnquiry, batchOfflineSale, enquiry, moneyLoad, offlineSale, serviceCreation, terminalHealth, terminalVerify, transactionAcknowledgement, transactionSale, transactionVoid } from "../controllers/airtel.controller.js";
const router = Router()


const verifyApiKey = (req, res, next) => {
    const apiKey = req.headers["x-api-key"];
    const validApiKey = process.env.API_KEY;

    if (!apiKey) {
        return res.status(401).json({ message: "API Key is missing" });
    }

    if (apiKey !== validApiKey) {
        return res.status(403).json({ message: "Invalid API Key" });
    }

    next();
};
// router.use(verifyApiKey);

router.post('/money-load', moneyLoad)
router.post('/balance-update', balanceUpdate)
router.post('/service-creation', serviceCreation)
router.post('/transaction/acknowledgement', transactionAcknowledgement)
router.post('/transaction/sale', transactionSale)
router.post('/transaction/void', transactionVoid)
router.post('/terminal/verify', terminalVerify)
router.post('/terminal/health', terminalHealth)
router.post('/transaction/batch-offline-sale', batchOfflineSale)
router.post('/transaction/offline-sale', offlineSale)
router.post('/transaction/batch-enquiry', batchEnquiry)
router.post('/transaction/enquiry', enquiry)


export default router