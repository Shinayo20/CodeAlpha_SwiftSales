const asyncHandler = (controller) => (req, res, next) => {
  Promise.resolve(controller(req, res, next)).catch(next);
};

module.exports = asyncHandler;

// asyncHandler: catches async error in controllers

// KEY POINTS
// - Takes a function (the wrapper): a callback
// - Returns a new function (the wrapper), so it is a higher order function
// - The wrapper remembers controller (closure)
// - Express calls the wrapper when a request arrives
// - The wrapper calls controllers(req,res,next)
// - A rejected promise goes to next(err)
// - Name next in your controller only if you use it
// - Don't make asyncHAndler itself async

// FLOW
// Express -> wrapper -> controller

// USE
// const getUsers = asyncHandler(async (req, req) => {
//     const users = await User.findOne().select('-password');
//     res.json(users);
// });

// EXPANDED WITH IIFE
// const getUsers = (req, res, next) => {
//     Promise.resolve(
//         (async (req, res ) => {
//             const users = await User.findOne().select('-password');
//             res.json(users)
//         })(req, res, next)
//     ).catch(next);
// }
// Router.get('/', getUsers)
