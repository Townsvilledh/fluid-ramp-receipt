const { judge } = require("./verdict.js");
const cases = [
  // fair: fairPay=10*1550=15500, pay 16000 => 3.2258% pass, $10.32 pass
  ["Pay 16000 NGN, receive 10 USDT, fee 0, P2P rate 1550", true, 3.23],
  // bad spread: pay 17500 vs fair 15500 => 12.90% fail
  ["Pay 17500 NGN, receive 10 USDT, fee 0, P2P rate 1550", false, 12.90],
  // below $1: pay 1000 NGN, receive 0.6 USDT, p2p 1550 => $0.645 fail min; cost (1000-930)/930=7.53% fail too
  ["Pay 1000 NGN, receive 0.6 USDT, P2P rate 1550", false, 7.53],
  // exactly $1-ish fair: pay 1600, receive 1 USDT, p2p 1550 => 3.23% pass, $1.03 pass
  ["Pay 1600 NGN, receive 1 USDT, P2P rate 1550", true, 3.23],
];
let fail = 0;
for (const [text, ok, pct] of cases) {
  const v = judge(text);
  const pctOk = Math.abs(v.allInCostPct - pct) < 0.01;
  const pass = v.ok === ok && pctOk;
  if (!pass) fail++;
  console.log(pass ? "PASS" : "FAIL", text, "=>", v.headline, v.allInCostPct?.toFixed(2) + "%");
}
process.exit(fail ? 1 : 0);
