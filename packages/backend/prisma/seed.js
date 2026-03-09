"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("@prisma/client");
var bcrypt = require("bcryptjs");
var prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var tenant, adminRole, doctorRole, passwordHash, oldUser, err_1, existingUser, user;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log('Start seeding...');
                    return [4 /*yield*/, prisma.tenant.upsert({
                            where: { subdomain: 'auris-demo' },
                            update: {},
                            create: {
                                name: 'Auris Pro Demo Clinic',
                                subdomain: 'auris-demo',
                                plan: client_1.PlanType.PRO,
                            },
                        })];
                case 1:
                    tenant = _a.sent();
                    console.log("Tenant created: ".concat(tenant.name));
                    return [4 /*yield*/, prisma.role.upsert({
                            where: { name_tenantId: { name: 'ADMIN', tenantId: tenant.id } },
                            update: {},
                            create: {
                                name: 'ADMIN',
                                description: 'Administrator role with full access',
                                tenantId: tenant.id
                            },
                        })];
                case 2:
                    adminRole = _a.sent();
                    return [4 /*yield*/, prisma.role.upsert({
                            where: { name_tenantId: { name: 'DOCTOR', tenantId: tenant.id } },
                            update: {},
                            create: {
                                name: 'DOCTOR',
                                description: 'Medical professional with clinical access',
                                tenantId: tenant.id
                            },
                        })];
                case 3:
                    doctorRole = _a.sent();
                    console.log('Roles created');
                    return [4 /*yield*/, bcrypt.hash('Medisync', 10)];
                case 4:
                    passwordHash = _a.sent();
                    _a.label = 5;
                case 5:
                    _a.trys.push([5, 9, , 10]);
                    return [4 /*yield*/, prisma.user.findFirst({
                            where: { email: 'doctor@medisync.com' }
                        })];
                case 6:
                    oldUser = _a.sent();
                    if (!oldUser) return [3 /*break*/, 8];
                    return [4 /*yield*/, prisma.user.delete({ where: { id: oldUser.id } })];
                case 7:
                    _a.sent();
                    console.log('Deleted old hardcoded user doctor@medisync.com');
                    _a.label = 8;
                case 8: return [3 /*break*/, 10];
                case 9:
                    err_1 = _a.sent();
                    console.log('No old user to delete or error deleting old user', err_1);
                    return [3 /*break*/, 10];
                case 10: return [4 /*yield*/, prisma.user.findUnique({
                        where: { email_tenantId: { email: 'testadmin@auris.com', tenantId: tenant.id } }
                    })];
                case 11:
                    existingUser = _a.sent();
                    if (!!existingUser) return [3 /*break*/, 13];
                    return [4 /*yield*/, prisma.user.create({
                            data: {
                                email: 'testadmin@auris.com',
                                password: passwordHash,
                                firstName: 'Test',
                                lastName: 'Admin',
                                isActive: true,
                                tenantId: tenant.id,
                                roles: {
                                    create: [
                                        { roleId: adminRole.id },
                                        { roleId: doctorRole.id }
                                    ]
                                }
                            }
                        })];
                case 12:
                    user = _a.sent();
                    console.log("User created: ".concat(user.email, " / Medisync"));
                    return [3 /*break*/, 15];
                case 13: return [4 /*yield*/, prisma.user.update({
                        where: { id: existingUser.id },
                        data: { password: passwordHash }
                    })];
                case 14:
                    _a.sent();
                    console.log("User testadmin@auris.com already exists. Password updated.");
                    _a.label = 15;
                case 15:
                    console.log('Seeding finished.');
                    return [2 /*return*/];
            }
        });
    });
}
main()
    .catch(function (e) {
    console.error(e);
    process.exit(1);
})
    .finally(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); });
