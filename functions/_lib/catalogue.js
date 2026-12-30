// Prices, sizes and print rules come from the same file the shop pages use, so they can never disagree.
import './window.js';
import '../../assets/js/products.js';

export const PRODUCTS = globalThis.window.FOOTX_PRODUCTS;
export const SIZES = globalThis.window.FOOTX_SIZES;
export const RULES = globalThis.window.FOOTX_PRINT_RULES;
