if(process.env.NODE_ENV !== 'production'){
    require('dotenv').config()
}

const express = require("express");
const bcrypt = require("bcrypt");
const passport = require('passport')
const flash = require('express-flash');
const session = require('express-session');
const methodOverride = require('method-override');

const app = express();
const PORT = 3000;
const users = [];

const initializePassport = require('./passport.config.js');
console.log(initializePassport)
initializePassport(
    passport,
    email => users.find(user => user.email === email),
    id => users.find(user => user.id === id)
);

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: false }));
app.use(flash())
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}))
app.use(passport.initialize())
app.use(passport.session())
app.use(methodOverride('_method'))
app.get("/",checkAuthenticated,(req, res) => {
  res.render("index", { name: req.user.name });
})
app.get("/login", NotAuthenticated,(req, res) => {
  res.render("login");
});
app.post("/login",passport.authenticate('local',{
    successRedirect:'/',
    failureRedirect:'/login',
    failureFlash:true
})

)
app.get("/register",NotAuthenticated,(req, res) => {
  res.render("register");
});
app.post("/register", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    users.push({
      id: Date.now().toString(),
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
    });
    res.redirect('/login')
  } catch {
    res.redirect('/register')
  }
  console.log(users)
});

app.delete('/logout', (req, res, next) => {
    req.logout(function(err) {
        if (err) { return next(err); }
        res.redirect('/login');
    });
});


function checkAuthenticated(req,res,next){
    if(req.isAuthenticated()){
        return next()
    }
    res.redirect("/login");
}
function NotAuthenticated(req,res,next){
    if(req.isAuthenticated()){
        return res.redirect("/")
    }
    return next();
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
