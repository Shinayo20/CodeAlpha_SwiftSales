const mongoose = require("mongoose");

const withTransaction = async (fn) => {
  const session = await mongoose.startSession();

  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};

module.exports = withTransaction;

// withTransaction: all write CommandSucceededEvent, or none are saved

// KEY POINTS
// - Takes a function (fn): a callback
// - No wrapper: fn runs during this call
// - The helper creates session and calls fn(session)
// - session is the argument, your function declares the parameter that receives it
// - Don't add (session) after your function
// - Pass { session } to every write, for queries use .session(session)
// - create() needs an array when passing { session }
// - fn may be retried: send emails/responses after
// - Returns whatever fn returns
// - The session always ends (finally)
// - Needs a replica set (Atlas has one)

// USE
// const student = await withTransaction(async (session) => {
//     const [created] = await User.create([data], {session});
//     await Payment.create([{ student: created._id }], { session });
//     return created;
// });

// same idea with a number
// async function withNumber(fn) {
//     return fn(5);
// }
// await withNumber(async (n) => n * 2) // n = 5, gives 10.
