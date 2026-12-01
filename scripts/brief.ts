import { dailyBrief, weeklyReview } from "../src/lib/data";
console.log(process.argv[2]==="weekly"?weeklyReview():dailyBrief());
