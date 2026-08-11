"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const seed_1 = require("./seed");
(0, seed_1.seedDatabase)()
    .then(() => {
    console.log('🎉 Seeding completed successfully!');
    process.exit(0);
})
    .catch((err) => {
    console.error('💥 Seeding failed:', err);
    process.exit(1);
});
