// How many picture pages a scan reads at once (task 350): chosen per computer, kept in
// ocr-settings.json in the app's user-data folder. Missing or damaged means automatic, and
// a value outside null or 1 to 16 is refused without changing the file.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { readOcrSettings, writeOcrSettings } from "./ocr-settings.ts";

let base = "";

beforeEach(() => {
	base = mkdtempSync(join(tmpdir(), "studio-ocr-settings-"));
});

afterEach(() => {
	rmSync(base, { recursive: true, force: true });
});

describe("the OCR setting", () => {
	it("is automatic when the file is missing or damaged", () => {
		expect(readOcrSettings(base)).toEqual({ workers: null });
		writeFileSync(join(base, "ocr-settings.json"), "not json");
		expect(readOcrSettings(base)).toEqual({ workers: null });
		writeFileSync(join(base, "ocr-settings.json"), "{");
		expect(readOcrSettings(base)).toEqual({ workers: null });
	});

	it("keeps a chosen number and reads it back", () => {
		expect(writeOcrSettings(base, 6)).toEqual({ workers: 6 });
		expect(readOcrSettings(base)).toEqual({ workers: 6 });
	});

	it("keeps null for automatic", () => {
		expect(writeOcrSettings(base, null)).toEqual({ workers: null });
		expect(readOcrSettings(base)).toEqual({ workers: null });
	});

	it("refuses anything but null or a whole number from 1 to 16, leaving the file as it was", () => {
		writeOcrSettings(base, 6);
		const file = join(base, "ocr-settings.json");
		const before = readFileSync(file, "utf8");
		for (const value of [0, 17, 2.5, "6", {}]) {
			expect(writeOcrSettings(base, value)).toBeNull();
			expect(readFileSync(file, "utf8")).toBe(before);
		}
	});
});
