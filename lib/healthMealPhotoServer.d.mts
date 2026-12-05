export const MEAL_PHOTO_MAX_BYTES: number;
export const MEAL_PHOTO_MAX_SIDE: number;
export function cleanMealPhotoJpeg(bytes: Uint8Array): Buffer | null;
export function createHealthMealPhotoGateway(options: {
  env: () => Record<string, string | undefined>;
  authenticate: (token: string) => Promise<string | null>;
  providerFetch: typeof fetch;
  now?: () => number;
}): { GET(): Response; POST(request: Request): Promise<Response> };
