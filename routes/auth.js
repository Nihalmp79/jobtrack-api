const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Register
router.post('/register', async (req, res) => {
    try {

        const { email, password} = req.body

        if(!email || !password){
            return res.status(400).json({ error: "Email and Password required"})
        }

        const existing = await prisma.user.findUnique({ where: { email }})

        if(existing){
            return res.status(400).json({ error: "Email already registered"})
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await prisma.user.create({
            data:{ email, password: hashedPassword } 
        })

        const token = jwt.sign({ userId : user.id }, process.env.JWT_SECRET, { expiresIn: "7d" })

        res.status(201).json({ token, email: user.email })
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Registration failed"})
        
    }
    
})



// login

router.post('/login', async (req, res) => {
    try {
        const { email, password} = req.body

        if(!email || !password){
            return res.status(400).json({ error: "Email and Password required"})
        }

        const user = await prisma.user.findUnique({ where: { email }})

        if(!user){
            return res.status(400).json({ error: "Invalid creadentials"})
        }

        const isValid = await bcrypt.compare(password, user.password)
        if(!isValid){
            return res.status(401).json({ error: "Invalid creadentials"})
        }


        const token = jwt.sign(
            { userId : user.id },
            process.env.JWT_SECRET,
            { expiresIn: "7d"}
        )

        res.json({ token, emial: user.email})
    } catch(error){
        console.log(error)
        res.status(500).json({ error: "Login failed"})
    }
})

module.exports = router