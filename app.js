// const express = require("express");
// const app = express();
// const path = require("path");
// const connectDB = require("./config/db");
// const layoutRoutes = require("./routes/layout");

// app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views"));

// connectDB(); // ✅ connect to MongoDB

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(express.static(path.join(__dirname, "public")));

// // ✅ Use routes
// app.use("/", layoutRoutes);

// app.listen(3000, () => {
//   console.log("Server running at http://localhost:3000");
// });

const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const path = require("path");
const connectDB = require("./config/db");
const layoutRoutes = require("./routes/layout");

const app = express();

// ✅ Connect MongoDB
connectDB();

//middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ✅ Session
app.use(
  session({
    secret: "supersecretkey", 
    resave: false,
    saveUninitialized: true,
  })
);

// ✅ Flash messages middleware
app.use(flash());

// ✅ Make flash messages available in all views
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use("/", layoutRoutes);

app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000");
});
