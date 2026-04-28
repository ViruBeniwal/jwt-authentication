// This is JWT authentication code without refresh token

require('dotenv').config()
const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();

app.use(express.json());

const users = [
    {
        username : "viru",
        password : "virus",
        title: "post 1"
    },
    {
        username : "karthik",
        password : "bacha",
        title : "post 2"
    }
]

app.post('/login', (req, res)=>{
    const {username, password} = req.body;

    const person = users.find((person)=> person.username === username);
    if(!person) return res.status(404).send("User not found");

    if(person.password !== password) return res.status(401).send("Incorrect Password");

    const token = jwt.sign(
        {name:username}, 
        process.env.SECRET_ACCESS_TOKEN
    )
    res.json({accessToken : token})
})

app.get('/protected', authenticator, (req, res) => {
    res.json(
        users
            .filter(user => user.username === req.user.name)
            .map(user => ({
                username: user.username,
                title: user.title
            }))
    );
});

function authenticator(req, res, next){
    const authHeader = req.headers['authorization']; // authHeader = Bearer TOKEN
    const token = authHeader && authHeader.split(' ')[1] 

    if(!token) return res.sendStatus(401);
    
    jwt.verify(token , process.env.SECRET_ACCESS_TOKEN, (err, user)=>{
        if(err) return res.sendStatus(403);

        req.user = user;
        next();
    });
}

app.listen(3000, ()=>{
    console.log("Server is Listening...");
})