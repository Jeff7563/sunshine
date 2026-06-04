import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/auth/profile', (req, res) => {
    res.json({
        id: 1,
        username: 'dev.user',
        name: 'Developer User',
        roles: ['user']
    });
});

app.get('/auth/accessible-menus', (req, res) => {
    res.json({
        menus: [
            { id: 'dashboard', title: 'Dashboard', path: '/dashboard' },
            { id: 'sales', title: 'Sales', path: '/sales' }
        ]
    });
});

const PORT = process.env.MOCK_BACKEND_PORT || 3008;

app.listen(PORT, () => {
    console.log(`Mock backend listening on http://localhost:${PORT}`);
});
