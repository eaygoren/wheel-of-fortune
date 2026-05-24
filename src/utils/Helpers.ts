import { Point } from "pixi.js";

export class Helpers {
    /**
     * @description Convert an amount or array of amounts to a decimal string representation.
     * @param amount The amount to convert.
     * @param denomination The denomination to divide the amount by (default is 100).
     * @param digit The number of decimal places to include in the result (default is 2).
     * @param useThousandsSeparator Whether to include thousands separators in the result (default is true).
     * @returns {string} The converted amount or array of amounts as a string.
     */
    public static convertToDecimal(
        amount: number | number[],
        denomination: number = 1,
        digit: number = 2,
        useThousandsSeparator: boolean = true
    ): string | string[] {
        const formatNumber = (value: number): string => {
            const fixed = value.toFixed(digit);

            if (!useThousandsSeparator) {
                return fixed;
            }

            const [integerPart, decimalPart] = fixed.split('.');

            const formattedInt = integerPart.replace(
                /\B(?=(\d{3})+(?!\d))/g,
                ','
            );

            return decimalPart !== undefined
                ? `${formattedInt}.${decimalPart}`
                : formattedInt;
        };

        if (Array.isArray(amount)) {
            return amount.map((element) => {
                const converted = element / denomination;

                if (isNaN(converted)) {
                    throw new Error("Invalid amount or denomination");
                }
                if (digit < 0) {
                    throw new Error("Digit must be a non-negative integer");
                }

                return formatNumber(converted);
            });
        }

        const converted = amount / denomination;

        if (isNaN(converted)) {
            throw new Error("Invalid amount or denomination");
        }
        if (digit < 0) {
            throw new Error("Digit must be a non-negative integer");
        }

        return formatNumber(converted);
    }

    /**
     * @description Generates a path for an arc.
     * @param radius Radius of the arc
     * @param degree Total angle (in degrees)
     * @param segments How many segments to divide the arc into (default is 360)
     * @returns Array of points representing the arc path
     */
    public static generateArcPath(radius: number, degree: number, segments: number = 360): Point[] {
        const points: Point[] = [];
        const radStep = (degree * Math.PI / 180) / segments; // Convert degree to radians and divide by segments

        for (let i = 0; i <= segments; i++) {
            const angle = radStep * i;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            points.push(new Point(x, y));
        }

        return points;
    }

    /**
     * @description Returns a promise that resolves after a specified delay.
     * @param ms The delay duration in milliseconds.
     * @param signal An optional AbortSignal to cancel the delay.
     * @returns A promise that resolves after the delay.
     */
    public static delay(ms: number, signal?: AbortSignal): Promise<void> {
        return new Promise((resolve) => {
            const id = setTimeout(() => resolve(), ms);

            if (signal) {
                if (signal.aborted) {
                    clearTimeout(id);
                    resolve();
                    return;
                }

                signal.addEventListener("abort", () => {
                    clearTimeout(id);
                    resolve();
                }, { once: true });
            }
        });
    }
}