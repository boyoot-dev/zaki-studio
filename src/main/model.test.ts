// Reading a file's pages (task 357): one reader reads each text file once and gives the same
// pages and count as the old page readers, including missing pages, missing files and bad ids.

import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	pageReader,
	readPageCount,
	readPageText,
	writeTextFile,
} from "./model.ts";

const ID = "9a010f4b4816";
const MISSING = "abcdef012345";
const TEXT = `# Grade 7/Science/${ID}.pdf

## Page 1

First page line.

## Page 2

Second page line.

## Page 10

Tenth page line.
`;

let base = "";
let project = "";

beforeEach(() => {
	base = mkdtempSync(join(tmpdir(), "studio-model-"));
	project = join(base, "kestrel");
	mkdirSync(project, { recursive: true });
	writeTextFile(project, ID, TEXT);
});

afterEach(() => {
	rmSync(base, { recursive: true, force: true });
});

describe("a page reader", () => {
	it("gives the same pages and count as the old readers", () => {
		const reader = pageReader(project);
		for (const id of [ID, MISSING, "not-an-id", "ABCDEF012345"]) {
			expect(reader.pages(id)).toBe(readPageCount(project, id));
			for (const page of [-1, 0, 1, 2, 3, 10, 11, 1.5]) {
				expect(reader.page(id, page)).toBe(readPageText(project, id, page));
			}
		}
		expect(reader.pages(ID)).toBe(10);
		expect(reader.page(ID, 1)).toBe("First page line.");
		expect(reader.page(ID, 10)).toBe("Tenth page line.");
		expect(reader.page(ID, 3)).toBe("");
		expect(reader.pages(MISSING)).toBe(0);
		expect(reader.page(MISSING, 1)).toBe("");
	});

	it("reads each file once and keeps what it read", () => {
		const reader = pageReader(project);
		expect(reader.page(ID, 1)).toBe("First page line.");
		expect(reader.pages(ID)).toBe(10);
		writeTextFile(project, ID, "# changed\n\n## Page 1\n\nChanged text.\n");
		expect(reader.page(ID, 1)).toBe("First page line.");
		expect(reader.pages(ID)).toBe(10);
		expect(readPageText(project, ID, 1)).toBe("Changed text.");
		expect(readPageCount(project, ID)).toBe(1);
	});
});
