// How many picture pages a scan reads at the same time (task 350): the author's choice per
// computer, kept beside the app's other settings in Electron's userData folder. A missing or
// damaged file means automatic, and a write is checked before it reaches disk.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** The OCR setting: the chosen worker count, or null for automatic. */
export type OcrSettings = { workers: number | null };

/** Where the OCR setting lives: the app's user-data folder. */
function ocrSettingsFile(userData: string): string {
	return join(userData, "ocr-settings.json");
}

/** The workers value when it is null or an integer from 1 to 16, else null. */
function checkedWorkers(value: unknown): { workers: number | null } | null {
	if (value === null) return { workers: null };
	if (
		typeof value !== "number" ||
		!Number.isInteger(value) ||
		value < 1 ||
		value > 16
	)
		return null;
	return { workers: value };
}

/** Reads the OCR setting; a missing or damaged file means automatic. */
export function readOcrSettings(userData: string): OcrSettings {
	try {
		const value: unknown = JSON.parse(
			readFileSync(ocrSettingsFile(userData), "utf8"),
		);
		if (typeof value !== "object" || value === null) return { workers: null };
		const raw = value as Record<string, unknown>;
		const workers = checkedWorkers(raw.workers);
		return workers ?? { workers: null };
	} catch {
		return { workers: null };
	}
}

/** Keeps the OCR setting, checked: null, or an integer from 1 to 16. Null when it is neither. */
export function writeOcrSettings(
	userData: string,
	value: unknown,
): OcrSettings | null {
	const settings = checkedWorkers(value);
	if (settings === null) return null;
	try {
		mkdirSync(userData, { recursive: true });
		writeFileSync(
			ocrSettingsFile(userData),
			`${JSON.stringify(settings, null, "\t")}\n`,
			{ encoding: "utf8", mode: 0o600 },
		);
		return settings;
	} catch {
		return null;
	}
}
