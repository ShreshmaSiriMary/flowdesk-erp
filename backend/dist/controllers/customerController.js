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
exports.getCustomers = getCustomers;
exports.getCustomerById = getCustomerById;
exports.createCustomer = createCustomer;
exports.updateCustomer = updateCustomer;
exports.deleteCustomer = deleteCustomer;
const customerService = __importStar(require("../services/customerService"));
async function getCustomers(req, res, next) {
    try {
        const page = req.query.page ? parseInt(req.query.page, 10) : 1;
        const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;
        const search = req.query.search;
        const status = req.query.status;
        const customer_type = req.query.customer_type;
        const result = await customerService.getCustomers({ page, limit, search, status, customer_type });
        res.status(200).json({
            success: true,
            data: result.customers,
            meta: result.meta,
        });
    }
    catch (error) {
        next(error);
    }
}
async function getCustomerById(req, res, next) {
    try {
        const id = req.params.id;
        const result = await customerService.getCustomerById(id);
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
}
async function createCustomer(req, res, next) {
    try {
        const customer = await customerService.createCustomer(req.body);
        res.status(201).json({
            success: true,
            message: 'Customer record created successfully',
            data: customer,
        });
    }
    catch (error) {
        next(error);
    }
}
async function updateCustomer(req, res, next) {
    try {
        const id = req.params.id;
        const customer = await customerService.updateCustomer(id, req.body);
        res.status(200).json({
            success: true,
            message: 'Customer details updated',
            data: customer,
        });
    }
    catch (error) {
        next(error);
    }
}
async function deleteCustomer(req, res, next) {
    try {
        const id = req.params.id;
        const result = await customerService.deleteCustomer(id);
        res.status(200).json({
            success: true,
            message: 'Customer record deleted',
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
}
