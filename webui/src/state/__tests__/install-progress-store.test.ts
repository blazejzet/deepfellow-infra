import { describe, it, expect } from 'vitest';
import { normalizeProgress, type InstallProgress } from '../install-progress-store';

describe('normalizeProgress', () => {
	it('should return undefined when progress is undefined', () => {
		expect(normalizeProgress(undefined)).toBeUndefined();
	});

	it('should return exact same object when value is already clamped (0..1)', () => {
		const progress1: InstallProgress = { stage: 'download', value: 0 };
		expect(normalizeProgress(progress1)).toBe(progress1);

		const progress2: InstallProgress = { stage: 'install', value: 0.5 };
		expect(normalizeProgress(progress2)).toBe(progress2);

		const progress3: InstallProgress = { stage: 'download', value: 1 };
		expect(normalizeProgress(progress3)).toBe(progress3);
	});

	it('should clamp value < 0 to 0 and return a new object', () => {
		const progress: InstallProgress = { stage: 'download', value: -0.5 };
		const result = normalizeProgress(progress);
		expect(result).not.toBe(progress);
		expect(result).toEqual({ stage: 'download', value: 0 });
	});

	it('should clamp value > 1 to 1 and return a new object', () => {
		const progress: InstallProgress = { stage: 'install', value: 1.5 };
		const result = normalizeProgress(progress);
		expect(result).not.toBe(progress);
		expect(result).toEqual({ stage: 'install', value: 1 });
	});

	it('should return undefined for NaN', () => {
		const progress: InstallProgress = { stage: 'download', value: NaN };
		expect(normalizeProgress(progress)).toBeUndefined();
	});

	it('should return undefined for Infinity', () => {
		const progress: InstallProgress = { stage: 'install', value: Infinity };
		expect(normalizeProgress(progress)).toBeUndefined();
	});

	it('should return undefined for -Infinity', () => {
		const progress: InstallProgress = { stage: 'download', value: -Infinity };
		expect(normalizeProgress(progress)).toBeUndefined();
	});

	it('should return undefined for non-number types', () => {
		// Suppress TS errors to test runtime behavior against bad input
		const progress1 = { stage: 'download', value: '0.5' } as unknown as InstallProgress;
		expect(normalizeProgress(progress1)).toBeUndefined();

		const progress2 = { stage: 'install', value: null } as unknown as InstallProgress;
		expect(normalizeProgress(progress2)).toBeUndefined();
	});
});
