"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddCardDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class AddCardDto {
    pan;
    expiryMonth;
    expiryYear;
    cardHolderName;
    cvv;
}
exports.AddCardDto = AddCardDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '4111222233334444', description: 'Credit card number (PAN)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Matches)(/^\d{13,19}$/, { message: 'Card number must be 13-19 digits' }),
    __metadata("design:type", String)
], AddCardDto.prototype, "pan", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 12, description: 'Expiry month (1-12)' }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(12),
    __metadata("design:type", Number)
], AddCardDto.prototype, "expiryMonth", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2030, description: 'Expiry year (YYYY)' }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(new Date().getFullYear()),
    __metadata("design:type", Number)
], AddCardDto.prototype, "expiryYear", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'John Doe', description: 'Name of the card holder' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Length)(2, 100),
    __metadata("design:type", String)
], AddCardDto.prototype, "cardHolderName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '123', description: 'CVV (stored only temporarily for validation, not persisted)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Matches)(/^\d{3,4}$/, { message: 'CVV must be 3 or 4 digits' }),
    __metadata("design:type", String)
], AddCardDto.prototype, "cvv", void 0);
//# sourceMappingURL=add-card.dto.js.map