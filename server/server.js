import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { initDb } from './database.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let db;

// Initialize Database
initDb().then((database) => {
  db = database;
  console.log('Database connected');
});

// Routes

// Get all groups
app.get('/api/groups', async (req, res) => {
  try {
    const groups = await db.all('SELECT * FROM groups ORDER BY created_at DESC');
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a group
app.post('/api/groups', async (req, res) => {
  const { name, members } = req.body;
  const groupId = uuidv4();
  try {
    await db.run('INSERT INTO groups (id, name) VALUES (?, ?)', [groupId, name]);
    
    for (const memberName of members) {
      await db.run('INSERT INTO members (id, group_id, name) VALUES (?, ?, ?)', [uuidv4(), groupId, memberName]);
    }
    
    res.status(201).json({ id: groupId, name });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get group details (including members and expenses)
app.get('/api/groups/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const group = await db.get('SELECT * FROM groups WHERE id = ?', [id]);
    if (!group) return res.status(404).json({ error: 'Group not found' });

    const members = await db.all('SELECT * FROM members WHERE group_id = ?', [id]);
    const expenses = await db.all(`
      SELECT e.*, m.name as payer_name 
      FROM expenses e 
      JOIN members m ON e.payer_id = m.id 
      WHERE e.group_id = ? 
      ORDER BY e.date DESC
    `, [id]);

    // Fetch splits for each expense
    for (const expense of expenses) {
      expense.splits = await db.all('SELECT * FROM splits WHERE expense_id = ?', [expense.id]);
    }

    // Calculate balances
    const balances = {};
    members.forEach(m => balances[m.id] = { id: m.id, name: m.name, net: 0 });

    for (const expense of expenses) {
      // Payer gets back the full amount (minus their own split, but it's easier to just add total and subtract splits)
      balances[expense.payer_id].net += expense.amount;
      
      const splits = await db.all('SELECT * FROM splits WHERE expense_id = ?', [expense.id]);
      splits.forEach(split => {
        if (balances[split.member_id]) {
          balances[split.member_id].net -= split.amount;
        }
      });
    }

    // Simplify debts (who owes whom)
    const creditors = [];
    const debtors = [];
    
    Object.values(balances).forEach(b => {
      if (b.net > 0.01) creditors.push({ ...b });
      else if (b.net < -0.01) debtors.push({ ...b, net: Math.abs(b.net) });
    });

    const settlements = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const amount = Math.min(debtors[i].net, creditors[j].net);
      settlements.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: parseFloat(amount.toFixed(2))
      });
      debtors[i].net -= amount;
      creditors[j].net -= amount;
      if (debtors[i].net < 0.01) i++;
      if (creditors[j].net < 0.01) j++;
    }

    res.json({ group, members, expenses, balances: Object.values(balances), settlements });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add an expense
app.post('/api/expenses', async (req, res) => {
  const { group_id, description, amount, payer_id, split_member_ids } = req.body;
  const expenseId = uuidv4();
  try {
    await db.run(
      'INSERT INTO expenses (id, group_id, description, amount, payer_id) VALUES (?, ?, ?, ?, ?)',
      [expenseId, group_id, description, amount, payer_id]
    );

    const splitAmount = amount / split_member_ids.length;
    for (const memberId of split_member_ids) {
      await db.run(
        'INSERT INTO splits (id, expense_id, member_id, amount) VALUES (?, ?, ?, ?)',
        [uuidv4(), expenseId, memberId, splitAmount]
      );
    }

    res.status(201).json({ id: expenseId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
