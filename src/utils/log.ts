import fs = require('fs');
import path = require('path');

/**
 * Logs an object to a JSON file in the logs directory
 * @param obj - The object to log (will be JSON stringified)
 * @param filename - The filename without extension (defaults to 'tmp')
 */
export default function log(obj: Record<string, unknown> | undefined, filename: string = 'tmp') {
    const dir = "logs"
    const fileExtension = ".json";

    if (!obj) {
        console.error('Object to log is undefined');
        return;
    }

    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${filename}${fileExtension}`), JSON.stringify(obj, null, 2), 'utf8');
}
