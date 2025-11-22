const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const Food = require("../models/Food");
const Order = require("../models/orderplace");
const Reservation = require("../models/Reservation"); // import model
const Contact = require("../models/Contact");

const router = express.Router();


// FOOD ROUTES  //

// Home page → fetch all foods from DB
router.get("/", async (req, res) => {
  try {
    const foods = await Food.find();
    res.render("index", { foods });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching foods");
  }
});

// Contact Page
router.get("/contact", (req, res) => {
  res.render("contact");
});

// Reserve Page
router.get("/reserve", (req, res) => {
  res.render("reserve");
});


// Search page
router.get("/search", async (req, res) => {
  try {
    const query = req.query.q ? req.query.q.toLowerCase() : "";
    const foods = await Food.find({
      name: { $regex: query, $options: "i" },
    });
    res.render("search", { foods, query });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error searching foods");
  }
});

// Info page → show details of one food
router.get("/info/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).send("Food not found");
    res.render("info", { food });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching food details");
  }
});

// ====================== AUTH ROUTES ====================== //

// Signup page
router.get("/signup", (req, res) => {
  res.render("signup");
});

// Signup POST
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash("error", "Email already registered");
      return res.redirect("/signup");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ username,
       email, 
       password: hashedPassword
       });
    await user.save();

    req.flash("success", "Account created! Please login.");
    res.redirect("/login");
  } catch (err) {
    console.error(err);
    res.redirect("/signup");
  }
});

// Login page
router.get("/login", (req, res) => {
  res.render("login");
});

// Login POST
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      req.flash("error", "Invalid email or password");
      return res.redirect("/login");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      req.flash("error", "Invalid email or password");
      return res.redirect("/login");
    }

    req.session.userId = user._id;
    req.session.username = user.username; // ✅ store username in session
    req.flash("success", "Welcome back!");
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.redirect("/login");
  }
});

//reserve 



// Show reserve page
router.get("/reserve", (req, res) => {
  res.render("reserve");
});

// Handle reserve form submission
router.post("/reserve", isLoggedIn, async (req, res) => {
  try {
    const { name, email, phone, date, time, guests } = req.body;

    const reservation = new Reservation({
      name,
      email,
      phone,
      date,
      time,
      guests
    });

    await reservation.save();

    req.flash("success", "✅ Your reservation has been confirmed!");
    res.redirect("/reserve");
  } catch (err) {
    console.error(err);
    req.flash("error", "Something went wrong! Please try again.");
    res.redirect("/reserve");
  }
});


//contact

router.get("/contact", (req, res) => {
  res.render("contact");
});

router.post("/contact", isLoggedIn, async (req, res) => {

 try {
    const { name, email, message} = req.body;

    const contact = new Contact({
      name,
      email,
      message
    });

    await contact.save();

    req.flash("success", "✅ Your messsage has been Taken serious!");
    res.redirect("/contact");
  } catch (err) {
    console.error(err);
    req.flash("error", "Something went wrong! Please try again.");
    res.redirect("/contact");
  }
 
});

//ORDER ROUTE  

// Place an order
router.post("/order/:foodId", isLoggedIn, async (req, res) => {
  try {
    const food = await Food.findById(req.params.foodId);
    if (!food) {
      req.flash("error", "Food item not found!");
      return res.redirect("/");
    }

    const order = new Order({
      userId: req.session.userId,
      username: req.session.username,
      foodId: food._id,
      foodName: food.name,
      quantity: 1,
    });

    await order.save();
    req.flash("success", "✅ Your order has been placed!");
    res.redirect("/orders");
  } catch (err) {
    console.error(err);
    req.flash("error", "Something went wrong while placing your order.");
    res.redirect("/");
  }
});

// Show user's orders
router.get("/orders", isLoggedIn, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.session.userId });
    res.render("orders", { orders });
  } catch (err) {
    console.error(err);
    req.flash("error", "Error loading your orders.");
    res.redirect("/");
  }
});




// Logout
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

// ====================== MIDDLEWARE ====================== //
function isLoggedIn(req, res, next) {
  if (req.session.userId) {
    return next();
  }
  req.flash("error", "You must login first to place an order.");
  res.redirect("/login");
}

module.exports = router;
