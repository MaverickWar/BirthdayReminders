import "dotenv/config";
import cron from "node-cron";
import { reminderService } from "@/server/reminders/reminderService";
import { logger } from "@/server/logger";

const run = async () => {
  logger.info("Running reminder worker tick");
  await reminderService.processDueReminders();
};

const args = process.argv.slice(2);

if (args.includes("--runOnce")) {
  run().finally(() => process.exit(0));
} else {
  cron.schedule("*/2 * * * *", () => {
    run().catch((error) => logger.error("Reminder worker error", { error }));
  });
}
