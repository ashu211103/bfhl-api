const express = require("express");
const app = express();
app.use(express.json());

function isIntegerString(s) {
  return /^-?\d+$/.test(s);
}

function isAlphaString(s) {
  return /^[a-zA-Z]+$/.test(s);
}

app.post("/bfhl", (req, res) => {
  try {
    const body = req.body || {};
    if (!Array.isArray(body.data)) {
      return res.status(400).json({
        is_success: false,
        message: 'Invalid payload. Expect: { "data": [ ... ] }',
      });
    }

    const even = [];
    const odd = [];
    const alphabets = [];
    const special = [];
    let sum = 0n;

    for (const raw of body.data) {
      const item = typeof raw === "string" ? raw : String(raw);

      if (isIntegerString(item)) {
        const n = BigInt(item);
        (n % 2n === 0n ? even : odd).push(item);
        sum += n;
      } else if (isAlphaString(item)) {
        alphabets.push(item.toUpperCase());
      } else {
        special.push(item);
      }
    }

    // build concat_string
    const joined = alphabets.slice().reverse().join("");
    let concat = "";
    for (let i = 0; i < joined.length; i++) {
      concat += i % 2 === 0 ? joined[i].toUpperCase() : joined[i].toLowerCase();
    }

    // user details
    const fullName = (process.env.FULL_NAME || "john doe")
      .toLowerCase()
      .replace(/\s+/g, "_");
    const dob = process.env.DOB_DDMMYYYY || "17091999";
    const email = process.env.EMAIL || "john@xyz.com";
    const roll = process.env.ROLL_NUMBER || "ABCD123";

    const user_id = `${fullName}_${dob}`;

    return res.status(200).json({
      is_success: true,
      user_id,
      email,
      roll_number: roll,
      odd_numbers: odd,
      even_numbers: even,
      alphabets,
      special_characters: special,
      sum: sum.toString(),
      concat_string: concat,
    });
  } catch (err) {
    return res.status(500).json({ is_success: false, message: err.message });
  }
});

// start server
app.listen(3000, () => {
  console.log(" Server running at http://localhost:3000");
});
