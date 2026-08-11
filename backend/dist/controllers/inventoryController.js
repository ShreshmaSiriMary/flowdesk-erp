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
exports.getSummary = getSummary;
exports.getMovements = getMovements;
exports.addStockIn = addStockIn;
const inventoryService = __importStar(require("../services/inventoryService"));
async function getSummary(req, res, next) {
    try {
        const summary = await inventoryService.getInventorySummary();
        res.status(200).json({
            success: true,
            data: summary,
        });
    }
    catch (error) {
        next(error);
    }
}
async function getMovements(req, res, next) {
    try {
        const page = req.query.page ? parseInt(req.query.page, 10) : 1;
        const limit = req.query.limit ? parseInt(req.query.limit, 10) : 15;
        const product_id = req.query.product_id;
        const movement_type = req.query.movement_type;
        const result = await inventoryService.getStockMovements({ page, limit, product_id, movement_type });
        res.status(200).json({
            success: true,
            data: result.movements,
            meta: result.meta,
        });
    }
    catch (error) {
        next(error);
    }
}
async function addStockIn(req, res, next) {
    try {
        const { product_id, quantity_changed, reason } = req.body;
        const result = await inventoryService.addStockIn(product_id, quantity_changed, reason, req.user?.userId);
        res.status(200).json({
            success: true,
            message: `Added ${quantity_changed} units to inventory stock`,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
}
