import cron from "cron";
import https from "https";

const job = new cron.CronJob("*/14 * * * *", () => {
  https
    .get(process.env.KEEP_ALIVE_URL, (res) => {
      if (res.statusCode === 200) console.log(`Status Code: ${res.statusCode}`);
    })
    .on("error", (e) => {
      console.error(`Error: ${e.message}`);
    });
});

export default job;
