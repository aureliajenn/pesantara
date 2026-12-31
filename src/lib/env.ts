import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

export function readEnv(source: Record<string, string | undefined> = process.env) {
  return envSchema.parse(source);
}
