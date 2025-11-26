const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost/investment-gh';

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  balance: { type: Number, default: 0 },
  productBought: { type: Boolean, default: false },
  dailyIncome: { type: Number, default: 0 },
});

const User = mongoose.model('User', userSchema);

app.post('/api/register', async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = new User({ name, email });
    await user.save();
    res.status(201).json({ message: 'User registered', userId: user._id });
  } catch (err) {
    res.status(400).json({ error: 'Email already registered or invalid data' });
  }
});

app.post('/api/buy-product', async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.productBought) {
      return res.status(400).json({ error: 'Product already bought' });
    }

    user.productBought = true;
    user.dailyIncome = 10; // Daily income value in GHS
    await user.save();

    res.json({ message: 'Product bought, daily income started' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/credit-daily-income', async (req, res) => {
  try {
    const users = await User.find({ productBought: true });
    for (const user of users) {
      user.balance += user.dailyIncome;
      await user.save();
    }
    res.json({ message: 'Daily incomes credited' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/user/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
