// This is JWT authentication code with refress token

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

let refreshTokens = []

app.post('/token', (req, res)=>{
    const refreshToken = req.body.token;

    if(refreshToken == null || !refreshTokens.includes(refreshToken)) return res.sendStatus(401);

    jwt.verify(refreshToken, process.env.SECRET_REFRESH_TOKEN, (err, user)=>{ // user will have username and other info 
        if(err) return res.sendStatus(401);
        
        const accessToken = generateAccessToken({name : user.name});

        res.json({name:user.name, accessToken:accessToken});
    })

})


function generateAccessToken(user){
    return jwt.sign(user, process.env.SECRET_ACCESS_TOKEN, {expiresIn:'30s'})
}

app.post('/login', (req, res)=>{
    const {username, password} = req.body;

    const person = users.find((person)=> person.username === username);
    if(!person) return res.status(404).send("User not found");

    if(person.password !== password) return res.status(401).send("Incorrect Password");

    const accessToken = generateAccessToken({name : username})
    const refreshToken = jwt.sign(
        {name:username},
        process.env.SECRET_REFRESH_TOKEN
    )
    refreshTokens.push(refreshToken);
    res.json({username:username, accessToken : accessToken, refreshToken:refreshToken});
})

app.delete('/logout', (req, res)=>{
    refreshTokens = refreshTokens.filter(token => token !== req.body.token);

    res.sendStatus(204);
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