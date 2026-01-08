const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const os = require('os');
const { exec } = require('child_process');
const fs = require('fs');

// Middleware
app.use(express.static('public'));
app.use(express.json());

// متغيرات النظام
let serverStartTime = new Date();
let commandHistory = [];

// API Routes
app.get('/api/ping', (req, res) => {
    res.json({ 
        message: 'pong', 
        timestamp: new Date(),
        uptime: process.uptime()
    });
});

app.get('/api/status', (req, res) => {
    res.json({
        status: 'online',
        serverTime: new Date(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        platform: os.platform(),
        totalMemory: os.totalmem(),
        freeMemory: os.freemem(),
        loadAvg: os.loadavg()
    });
});

app.get('/api/time', (req, res) => {
    res.json({
        serverTime: new Date(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        timestamp: Date.now()
    });
});

app.get('/api/systemInfo', (req, res) => {
    res.json({
        platform: os.platform(),
        arch: os.arch(),
        release: os.release(),
        hostname: os.hostname(),
        cpus: os.cpus().length,
        networkInterfaces: os.networkInterfaces()
    });
});

app.get('/api/diskSpace', (req, res) => {
    exec('df -h', (error, stdout, stderr) => {
        if (error) {
            res.json({ error: error.message });
        } else {
            res.json({ diskSpace: stdout });
        }
    });
});

app.get('/api/memoryUsage', (req, res) => {
    res.json({
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem(),
        percentage: ((os.totalmem() - os.freemem()) / os.totalmem() * 100).toFixed(2)
    });
});

app.get('/api/listFiles', (req, res) => {
    fs.readdir('.', (err, files) => {
        if (err) {
            res.json({ error: err.message });
        } else {
            res.json({ files });
        }
    });
});

app.get('/api/custom', (req, res) => {
    const command = req.query.cmd;
    
    if (!command) {
        return res.json({ error: 'No command provided' });
    }
    
    // قائمة الأوامر المسموحة (للسلامة)
    const allowedCommands = ['ls', 'pwd', 'whoami', 'date', 'uptime'];
    
    if (!allowedCommands.includes(command.split(' ')[0])) {
        return res.json({ error: 'Command not allowed' });
    }
    
    exec(command, (error, stdout, stderr) => {
        commandHistory.push({
            command,
            time: new Date(),
            output: stdout || stderr,
            error: error ? error.message : null
        });
        
        // حفظ آخر 50 أمر فقط
        if (commandHistory.length > 50) commandHistory.shift();
        
        res.json({
            command,
            output: stdout || stderr,
            error: error ? error.message : null,
            timestamp: new Date()
        });
    });
});

app.get('/api/serverInfo', (req, res) => {
    res.json({
        platform: os.platform(),
        arch: os.arch(),
        memory: {
            total: os.totalmem(),
            free: os.freemem(),
            used: os.totalmem() - os.freemem()
        },
        uptime: process.uptime(),
        userInfo: os.userInfo(),
        serverStartTime: serverStartTime
    });
});

app.get('/api/keepalive', (req, res) => {
    res.json({ 
        status: 'alive',
        timestamp: new Date()
    });
});

app.get('/api/startup', (req, res) => {
    res.json({
        message: 'Server started successfully',
        startTime: serverStartTime,
        version: '1.0.0'
    });
});

app.get('/api/clearLogs', (req, res) => {
    commandHistory = [];
    res.json({ message: 'Logs cleared' });
});

// خلفية تعمل 24/7
setInterval(() => {
    console.log(`[${new Date().toISOString()}] ✅ Background task running`);
    
    // يمكنك إضافة مهام خلفية هنا مثل:
    // - تنظيف ملفات مؤقتة
    // - تحديث البيانات
    // - فحص النظام
}, 30000); // كل 30 ثانية

// بدء السيرفر
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 Open: http://localhost:${PORT}`);
    console.log(`⏰ Server started at: ${serverStartTime}`);
});
