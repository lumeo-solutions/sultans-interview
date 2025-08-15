import { randomBytes } from "crypto";

/**
 * Generates a random hexadecimal string of specified length
 * @param length - The desired length of the random string
 * @returns Random hexadecimal string
 */
export default function generateRandomString(length: number) {
    return randomBytes(Math.ceil(length / 2))
        .toString('hex')
        .slice(0, length);
}