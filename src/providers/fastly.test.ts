import { assertEquals } from "jsr:@std/assert";
import { assertEqualIgnoringQueryOrder } from "../test-utils.ts";
import { extract, generate, transform } from "./fastly.ts";

const img = "https://example.com/image.jpg";

Deno.test("fastly extract", async (t) => {
	await t.step("should extract standard operations from URL", () => {
		const result = extract(
			`${img}?width=300&height=200&quality=85&format=webp&fit=bounds`,
		);
		assertEquals(result, {
			src: img,
			operations: {
				width: 300,
				height: 200,
				quality: 85,
				format: "webp",
				fit: "bounds",
			},
		});
	});

	await t.step("should extract crop values used in docs examples", () => {
		const result = extract(
			`${img}?width=300&crop=16:9,smart`,
		);
		assertEquals(result, {
			src: img,
			operations: {
				width: 300,
				crop: "16:9,smart",
			},
		});
	});

	await t.step("should extract provider-specific operations", () => {
		const result = extract(
			`${img}?width=300&auto=avif,webp&bg-color=fff&resize-filter=lanczos3`,
		);
		assertEquals(result, {
			src: img,
			operations: {
				width: 300,
				auto: "avif,webp",
				"bg-color": "fff",
				"resize-filter": "lanczos3",
			},
		});
	});
});

Deno.test("fastly generate", async (t) => {
	await t.step("should generate URL without injecting extra defaults", () => {
		const result = generate(img, {
			width: 300,
			height: 200,
		});
		assertEqualIgnoringQueryOrder(
			result,
			`${img}?width=300&height=200`,
		);
	});

	await t.step(
		"should include explicit provider-specific operations",
		() => {
			const result = generate(img, {
				width: 300,
				fit: "crop",
				format: "webp",
				auto: "avif,webp",
				"bg-color": "fff",
			});
			assertEqualIgnoringQueryOrder(
				result,
				`${img}?width=300&fit=crop&format=webp&auto=avif,webp&bg-color=fff`,
			);
		},
	);

	await t.step("should generate documented crop example parameters", () => {
		const result = generate(img, {
			width: 300,
			crop: "16:9,smart",
		});
		assertEqualIgnoringQueryOrder(
			result,
			`${img}?width=300&crop=16:9,smart`,
		);
	});
});

Deno.test("fastly transform", async (t) => {
	await t.step(
		"should transform an existing URL and preserve unspecified operations",
		() => {
			const result = transform(
				`${img}?width=120&height=80&quality=70`,
				{
					width: 300,
					format: "webp",
				},
			);
			assertEqualIgnoringQueryOrder(
				result,
				`${img}?width=300&height=80&quality=70&format=webp`,
			);
		},
	);

	await t.step("should transform a plain URL without adding defaults", () => {
		const result = transform(img, {
			width: 500,
		});
		assertEqualIgnoringQueryOrder(
			result,
			`${img}?width=500`,
		);
	});
});
