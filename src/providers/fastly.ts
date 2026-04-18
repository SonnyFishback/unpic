import type {
	ImageFormat,
	Operations,
	URLExtractor,
	URLGenerator,
	URLTransformer,
} from "../types.ts";
import {
	createExtractAndGenerate,
	createOperationsHandlers,
	toCanonicalUrlString,
	toUrl,
} from "../utils.ts";

export type FastlyImageFormat =
	| ImageFormat
	| "auto"
	| "bjpg"
	| "bjpeg"
	| "gif"
	| "jxl"
	| "jpegxl"
	| "mp4"
	| "pjpg"
	| "pjpeg"
	| "pjxl"
	| "pjpegxl"
	| "png8"
	| "svg"
	| "webpll"
	| "webply";

type FastlyAuto = "avif" | "webp";

/**
 * @see https://www.fastly.com/documentation/reference/io/
 */
export interface FastlyOperations extends Operations<FastlyImageFormat> {
	/**
	 * Enable negotiated output formats.
	 * @example "avif,webp"
	 */
	auto?: FastlyAuto | `${FastlyAuto},${FastlyAuto}`;

	/**
	 * Set background color.
	 */
	"bg-color"?: string;

	/**
	 * Blur amount.
	 */
	blur?: number;

	/**
	 * Brightness adjustment.
	 */
	brightness?: number;

	/**
	 * Convert to black and white.
	 */
	bw?: boolean | number;

	/**
	 * Increase output canvas size.
	 */
	canvas?: string;

	/**
	 * Contrast adjustment.
	 */
	contrast?: number;

	/**
	 * Crop operation.
	 */
	crop?: string;

	/**
	 * Disable specific IO defaults.
	 */
	disable?: string;

	/**
	 * Device pixel ratio.
	 */
	dpr?: number;

	/**
	 * Enable specific IO features.
	 */
	enable?: string;

	/**
	 * Fit mode.
	 */
	fit?: "bounds" | "cover" | "crop";

	/**
	 * Extract animation frame.
	 */
	frame?: number;

	/**
	 * Output level constraints when converting to video.
	 */
	level?: string;

	/**
	 * Metadata handling.
	 */
	metadata?: "none" | "copyright" | "all";

	/**
	 * Automatic quality optimization level.
	 */
	optimize?: "low" | "medium" | "high";

	/**
	 * Orientation.
	 */
	orient?: string | number;

	/**
	 * Add pixels to image edge.
	 */
	pad?: string;

	/**
	 * Crop before all other transforms.
	 */
	precrop?: string;

	/**
	 * Output profile for video.
	 */
	profile?: string;

	/**
	 * Supports quality and optional auto-webp quality fallback.
	 * @example "85,75"
	 */
	quality?: number | `${number},${number}`;

	/**
	 * Resize filter.
	 */
	"resize-filter"?:
		| "lanczos3"
		| "lanczos2"
		| "bicubic"
		| "bilinear"
		| "nearest";

	/**
	 * Saturation adjustment.
	 */
	saturation?: number;

	/**
	 * Sharpen amount.
	 */
	sharpen?: number;

	/**
	 * Remove edge pixels.
	 */
	trim?: string;

	/**
	 * Remove explicit width/height from SVG output.
	 */
	viewbox?: boolean;

	/**
	 * Additional Fastly IO params.
	 */
	[key: string]: string | number | boolean | undefined;
}

const { operationsGenerator, operationsParser } = createOperationsHandlers<
	FastlyOperations
>({});

export const extract: URLExtractor<"fastly"> = (url) => {
	const parsedUrl = toUrl(url);
	const operations = operationsParser(parsedUrl);
	parsedUrl.search = "";
	return { src: toCanonicalUrlString(parsedUrl), operations };
};

export const generate: URLGenerator<"fastly"> = (src, operations) => {
	const url = toUrl(src);
	url.search = operationsGenerator(operations);
	return toCanonicalUrlString(url);
};

export const transform: URLTransformer<"fastly"> = createExtractAndGenerate(
	extract,
	generate,
);
