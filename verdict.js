// Fluid Ramp Receipt — deterministic verdict engine.
// Fluid law: $1 minimum globally (US buy $5 exemption noted, not applied here),
// all-in cost <= ~4% over local P2P reference rate.
(function (root) {
  function num(s) { return parseFloat(String(s).replace(/,/g, "")); }
  function parseQuote(text) {
    const t = " " + String(text || "").replace(/\s+/g, " ") + " ";
    const q = {};
    let m;
    // pay / send amount + currency
    m = t.match(/(?:pay|send|spend|deposit|buy with)\s*[$₦€£]?\s*([\d,]+(?:\.\d+)?)\s*(NGN|USD|USDT|USDC|EUR|GBP)?/i)
      || t.match(/[$₦]\s*([\d,]+(?:\.\d+)?)/);
    if (m) { q.pay = num(m[1]); q.payCur = (m[2] || (t.includes("₦") ? "NGN" : "USD")).toUpperCase(); }
    // receive amount + asset
    m = t.match(/(?:receive|get|you get|delivered|credited)\s*[$₦€£]?\s*([\d,]+(?:\.\d+)?)\s*(USDT|USDC|BTC|ETH|SOL|XLM|NGN|USD)?/i);
    if (m) { q.receive = num(m[1]); q.receiveCur = (m[2] || "USDT").toUpperCase(); }
    // explicit fee
    m = t.match(/fee[:\s]*[$₦€£]?\s*([\d,]+(?:\.\d+)?)\s*(NGN|USD|USDT|USDC|%)?/i);
    if (m) { q.fee = num(m[1]); q.feeCur = (m[2] || q.payCur || "USD").toUpperCase(); }
    // rate: 1 USDT = 1,580 NGN  / rate 1580
    m = t.match(/1\s*(?:USDT|USDC|USD)\s*=\s*[$₦]?\s*([\d,]+(?:\.\d+)?)\s*(NGN)?/i)
      || t.match(/rate[:\s]*[$₦]?\s*([\d,]+(?:\.\d+)?)/i);
    if (m) q.rate = num(m[1]);
    // p2p reference
    m = t.match(/p2p(?:\s*rate)?[:\s]*[$₦]?\s*([\d,]+(?:\.\d+)?)/i);
    if (m) q.p2pRate = num(m[1]);
    return q;
  }
  function verdict(q) {
    const out = { input: q, checks: [], ok: null };
    if (!q.pay || !q.receive) {
      out.error = "Need both sides: what you pay and what you receive. Example: Pay 16000 NGN, receive 10 USDT, fee 0, P2P rate 1550.";
      return out;
    }
    // Effective rate paid per unit received (in pay currency)
    out.effectiveRate = q.pay / q.receive;
    // USD value of the trade: if paying NGN use p2p/rate to convert; if paying USD/USDT/USDC it is the amount.
    let usdValue = null;
    if (["USD", "USDT", "USDC"].includes(q.payCur)) usdValue = q.pay;
    else if (q.p2pRate) usdValue = q.pay / q.p2pRate;
    else if (q.rate) usdValue = q.pay / q.rate;
    out.usdValue = usdValue;
    // $1 minimum law
    if (usdValue != null) {
      const pass = usdValue >= 1;
      out.checks.push({ name: "$1 minimum", pass,
        detail: `Trade is about $${usdValue.toFixed(2)}. Fluid law: $1 minimum globally${pass ? " — pass." : " — FAIL, this route shuts out small money."}` });
    } else out.checks.push({ name: "$1 minimum", pass: null, detail: "Add a P2P rate so the dollar size can be checked." });
    // 4% over P2P law (only meaningful when receive is a dollar asset and pay is local currency)
    if (q.p2pRate && ["USDT", "USDC", "USD"].includes(q.receiveCur)) {
      const fairPay = q.receive * q.p2pRate;
      out.fairPay = fairPay;
      out.allInCostPct = ((q.pay - fairPay) / fairPay) * 100;
      const pass = out.allInCostPct <= 4;
      out.checks.push({ name: "4% all-in law", pass,
        detail: `At P2P ${q.p2pRate.toLocaleString()} the fair price is ${fairPay.toLocaleString(undefined,{maximumFractionDigits:2})} ${q.payCur}. You pay ${q.pay.toLocaleString()} — all-in cost ${out.allInCostPct.toFixed(2)}% over P2P. Fluid law: at most ~4%${pass ? " — pass." : " — FAIL, this quote eats too much."}` });
    } else if (q.fee != null) {
      const pct = (q.fee / q.pay) * 100;
      out.allInCostPct = pct;
      out.checks.push({ name: "Fee share", pass: pct <= 4,
        detail: `Stated fee is ${pct.toFixed(2)}% of what you pay (spread not included — add a P2P rate for the true all-in).` });
    } else out.checks.push({ name: "4% all-in law", pass: null, detail: "Add a P2P reference rate to expose hidden spread. A 'zero fee' quote can still rob you in the rate." });
    if (q.fee != null) out.feePct = (q.fee / q.pay) * 100;
    const decided = out.checks.filter(c => c.pass !== null);
    out.ok = decided.length ? decided.every(c => c.pass) : null;
    out.headline = out.ok === true ? "RECEIPT: FAIR QUOTE ✅"
      : out.ok === false ? "RECEIPT: BAD QUOTE ❌" : "RECEIPT: NOT ENOUGH TO JUDGE ⚠️";
    out.plain = `${out.headline} You pay ${q.pay.toLocaleString()} ${q.payCur} and receive ${q.receive.toLocaleString()} ${q.receiveCur}` +
      (out.allInCostPct != null ? `, true all-in cost ${out.allInCostPct.toFixed(2)}%.` : ".") +
      " " + out.checks.map(c => c.detail).join(" ");
    return out;
  }
  function judge(text) { return verdict(parseQuote(text)); }
  const api = { parseQuote, verdict, judge };
  if (typeof module !== "undefined") module.exports = api;
  root.RampReceipt = api;
})(typeof window !== "undefined" ? window : globalThis);
