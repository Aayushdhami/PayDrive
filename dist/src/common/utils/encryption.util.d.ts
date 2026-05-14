export declare class EncryptionUtil {
    private static readonly algorithm;
    private static readonly key;
    static encrypt(text: string): string;
    static decrypt(text: string): string;
    static maskPan(pan: string): string;
}
