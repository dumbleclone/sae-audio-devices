// @module-tag unit
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { z } from "zod";

const bindingSchema = z.object({
  send_email: z.tuple([z.object({ destination_address: z.string() })]),
  vars: z.object({ MAIL_TO: z.email() }),
});

const configSchema = bindingSchema.extend({
  env: z.object({ test: bindingSchema }),
});

// Each Worker's `EMAIL` binding delivers to one address only, and the code
// mails `MAIL_TO`: apart, every send fails once deployed.
describe("wrangler.jsonc", () => {
  const path = fileURLToPath(
    new URL("../../../../../wrangler.jsonc", import.meta.url)
  );
  const config = configSchema.parse(
    ts.parseConfigFileTextToJson(path, readFileSync(path, "utf8")).config
  );

  it.each([
    ["prod", config],
    ["test", config.env.test],
  ])("binds %s's EMAIL to the address a Message is mailed to", (_, worker) => {
    expect(worker.send_email[0].destination_address).toBe(worker.vars.MAIL_TO);
  });

  it("mails the test Worker's Messages to someone other than Sergio", () => {
    expect(config.env.test.vars.MAIL_TO).not.toBe(config.vars.MAIL_TO);
  });
});
