import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const MOCK_USER = {
    acc_id: 1,
    ukh_id: 1,
    dep_id: 1,
    acc_user: 'dev.user',
    acc_fname: 'Developer',
    acc_lname: 'User',
    nickname: 'Dev',
    department: 'Development',
    role_codes: ['SUPER_ADMIN'],
};

const MOCK_MENUS = [
    {
        menu_code: 'dashboard',
        menu_name: 'Dashboard',
        route_path: '/dashboard',
        permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'],
    },
    {
        menu_code: 'sales',
        menu_name: 'Sales',
        route_path: '/sales',
        permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'],
    },
];

const handleProfile = (req, res) => {
    res.json({
        acc_id: MOCK_USER.acc_id,
        ukh_id: MOCK_USER.ukh_id,
        dep_id: MOCK_USER.dep_id,
        acc_user: MOCK_USER.acc_user,
        acc_fname: MOCK_USER.acc_fname,
        acc_lname: MOCK_USER.acc_lname,
        nickname: MOCK_USER.nickname,
        department: MOCK_USER.department,
        role_codes: MOCK_USER.role_codes,
    });
};

const handleAccessibleMenus = (req, res) => {
    res.json({
        ukh_id: MOCK_USER.ukh_id,
        role_codes: MOCK_USER.role_codes,
        menus: MOCK_MENUS,
    });
};

app.post('/api/auth/login', (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    res.json({
        token: 'mock-dev-token',
        user: {
            user_id: MOCK_USER.acc_id,
            username: MOCK_USER.acc_user,
            first_name: MOCK_USER.acc_fname,
            last_name: MOCK_USER.acc_lname,
            branch_id: null,
            branch_name: null,
        },
        role_codes: MOCK_USER.role_codes,
        modules: [],
    });
});

app.post('/api/auth/logout', (req, res) => {
    res.json({ success: true });
});

app.get('/api/auth/profile', handleProfile);
app.get('/api/auth/accessible-menus', handleAccessibleMenus);

app.get('/auth/profile', handleProfile);

app.get('/auth/accessible-menus', handleAccessibleMenus);

const PORT = process.env.MOCK_BACKEND_PORT || 3008;

app.listen(PORT, () => {
    console.log(`Mock backend listening on http://localhost:${PORT}`);
});
