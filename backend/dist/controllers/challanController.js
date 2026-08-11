"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChallans = getChallans;
exports.getChallanById = getChallanById;
exports.createChallan = createChallan;
exports.confirmChallan = confirmChallan;
exports.cancelChallan = cancelChallan;
const challanService = __importStar(require("../services/challanService"));
async function getChallans(req, res, next) {
    try {
        const page = req.query.page ? parseInt(req.query.page, 10) : 1;
        const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;
        const search = req.query.search;
        const status = req.query.status;
        const customer_id = req.query.customer_id;
        const result = await challanService.getChallans({ page, limit, search, status, customer_id });
        res.status(200).json({
            success: true,
            data: result.challans,
            meta: result.meta,
        });
    }
    catch (error) {
        next(error);
    }
}
async function getChallanById(req, res, next) {
    try {
        const id = req.params.id;
        const result = await challanService.getChallanById(id);
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
}
async function createChallan(req, res, next) {
    try {
        const result = await challanService.createChallan(req.body, req.user?.userId);
        res.status(201).json({
            success: true,
            message: `Sales Challan ${result.challan_number} saved as DRAFT.`,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
}
async function confirmChallan(req, res, next) {
    try {
        const id = req.params.id;
        const result = await challanService.confirmChallan(id, req.user?.userId);
        res.status(200).json({
            success: true,
            message: result.message,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
}
async function cancelChallan(req, res, next) {
    try {
        const id = req.params.id;
        const result = await challanService.cancelChallan(id, req.user?.userId);
        res.status(200).json({
            success: true,
            message: result.message,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
}
