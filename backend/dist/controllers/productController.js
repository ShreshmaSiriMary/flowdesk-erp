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
exports.getProducts = getProducts;
exports.getProductById = getProductById;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
const productService = __importStar(require("../services/productService"));
async function getProducts(req, res, next) {
    try {
        const page = req.query.page ? parseInt(req.query.page, 10) : 1;
        const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;
        const search = req.query.search;
        const category = req.query.category;
        const low_stock_only = req.query.low_stock_only === 'true';
        const result = await productService.getProducts({ page, limit, search, category, low_stock_only });
        res.status(200).json({
            success: true,
            data: result.products,
            meta: result.meta,
        });
    }
    catch (error) {
        next(error);
    }
}
async function getProductById(req, res, next) {
    try {
        const id = req.params.id;
        const result = await productService.getProductById(id);
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
}
async function createProduct(req, res, next) {
    try {
        const product = await productService.createProduct(req.body);
        res.status(201).json({
            success: true,
            message: 'Product catalog item created successfully',
            data: product,
        });
    }
    catch (error) {
        next(error);
    }
}
async function updateProduct(req, res, next) {
    try {
        const id = req.params.id;
        const product = await productService.updateProduct(id, req.body);
        res.status(200).json({
            success: true,
            message: 'Product catalog item updated',
            data: product,
        });
    }
    catch (error) {
        next(error);
    }
}
