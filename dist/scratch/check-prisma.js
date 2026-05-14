"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
async function main() {
    const prisma = new client_1.PrismaClient();
    try {
        await prisma.$connect();
        console.log('Connected successfully');
        await prisma.$disconnect();
    }
    catch (e) {
        console.error('Connection failed', e);
    }
}
main();
//# sourceMappingURL=check-prisma.js.map