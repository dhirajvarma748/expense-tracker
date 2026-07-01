const express=require('express');
const mongoose=require('mongoose');
const bodyParser=require('body-parser');
const path=require('path');
const Expense=require('./models/Expense');

const app=express();

const PORT=3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Inside server.js, change this line:
mongoose.connect('mongodb://127.0.0.1:27017/expenseDB')
.then(() => console.log("Connected to MongoDB successfully!"))
.catch(err => console.error("Could not connect to MongoDB:", err));


app.get('/api/expenses',async(req,res)=>{
    try{
       const expenses = await Expense.find().sort({ date: -1 });
        res.json(expenses);
    }
    catch (err){
        res.status(500).json({error:err.message})
    }
});

// Add this right below your app.get block in server.js
app.post('/api/expenses', async (req, res) => {
    try {
        const { title, amount, category, date } = req.body;
        
        const newExpense = new Expense({
            title,
            amount,
            category,
            date: date || new Date()
        });

        await newExpense.save();
        res.status(201).json(newExpense);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/expenses/:id', async (req, res) => {
    try {
        const updatedExpense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedExpense);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});


app.delete('/api/expenses/:id', async (req, res) => {
    try {
        await Expense.findByIdAndDelete(req.params.id);
        res.json({ message: "Expense deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running smoothly on http://localhost:${PORT}`);
});

