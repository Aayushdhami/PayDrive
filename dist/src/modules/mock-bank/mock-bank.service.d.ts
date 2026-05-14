export declare enum BankResponseStatus {
    SUCCESS = "SUCCESS",
    INSUFFICIENT_FUNDS = "INSUFFICIENT_FUNDS",
    INVALID_CARD = "INVALID_CARD",
    EXPIRED_CARD = "EXPIRED_CARD",
    NETWORK_TIMEOUT = "NETWORK_TIMEOUT",
    RATE_LIMIT_EXCEEDED = "RATE_LIMIT_EXCEEDED"
}
export interface BankResponse {
    status: BankResponseStatus;
    transactionId: string;
    message: string;
}
export declare class MockBankService {
    private readonly logger;
    processPayment(amount: number, currency: string, pan: string): Promise<BankResponse>;
}
