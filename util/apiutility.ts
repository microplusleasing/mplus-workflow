export function obj_key_tolowercase(obj: unknown): unknown | undefined {
  if (typeof obj === 'object' && obj !== null) {
    return Object.entries(obj).reduce((acc, [key, value]) => {
      acc[key.toLowerCase()] = value;
      return acc;
    }, {} as { [key: string]: unknown });
  }
  return undefined
}

export function array_key_tolowercase(obj: unknown): unknown[] | undefined {
  // Type assertion (cautious approach)
  if (Array.isArray(obj)) {
    return obj.map((item) => {
      // Attempt to convert keys to lowercase (might fail at runtime)
      if (typeof item === 'object' && item !== null) {
        return Object.entries(item).reduce((acc, [key, value]) => {
          acc[key.toLowerCase()] = value;
          return acc;
        }, {} as { [key: string]: unknown });
      }
      // Return the original item if not an object
      return item;
    });
  }

  // Return undefined if not an array
  return undefined;
}