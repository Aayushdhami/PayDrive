"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RetryEngineModule = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const retry_processor_1 = require("./retry.processor");
const retry_service_1 = require("./retry.service");
const config_1 = require("@nestjs/config");
const payments_module_1 = require("../payments/payments.module");
let RetryEngineModule = class RetryEngineModule {
};
exports.RetryEngineModule = RetryEngineModule;
exports.RetryEngineModule = RetryEngineModule = __decorate([
    (0, common_1.Module)({
        imports: [
            bullmq_1.BullModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    connection: {
                        host: configService.get('REDIS_HOST', 'localhost'),
                        port: configService.get('REDIS_PORT', 6379),
                    },
                }),
            }),
            bullmq_1.BullModule.registerQueue({
                name: 'payment-retry',
            }),
            (0, common_1.forwardRef)(() => payments_module_1.PaymentsModule),
        ],
        providers: [retry_service_1.RetryService, retry_processor_1.RetryProcessor],
        exports: [retry_service_1.RetryService],
    })
], RetryEngineModule);
//# sourceMappingURL=retry-engine.module.js.map