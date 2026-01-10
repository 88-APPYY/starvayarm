// 简单的HTTP服务器 - 用于托管游戏和控制器页面
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

// 获取本机IP地址 - 优先获取WiFi网卡IP
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    
    // 优先查找WLAN（WiFi）接口
    if (interfaces['WLAN'] || interfaces['wlan'] || interfaces['Wi-Fi']) {
        const wlanInterface = interfaces['WLAN'] || interfaces['wlan'] || interfaces['Wi-Fi'];
        for (const iface of wlanInterface) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    
    // 如果没有WiFi，查找以太网
    for (const name of Object.keys(interfaces)) {
        // 跳过虚拟网卡
        if (name.includes('VMware') || name.includes('VirtualBox') || name.includes('Hyper-V')) {
            continue;
        }
        
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    
    return 'localhost';
}

const PORT = 3000;

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    console.log(`${req.method} ${req.url}`);

    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './launch.html';
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - 文件未找到</h1>', 'utf-8');
            } else {
                res.writeHead(500);
                res.end('服务器错误: ' + error.code, 'utf-8');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, '0.0.0.0', () => {
    const localIP = getLocalIP();
    console.log('=================================');
    console.log('HTTP服务器已启动');
    console.log(`本机IP: ${localIP}`);
    console.log(`端口: ${PORT}`);
    console.log('=================================');
    console.log(`启动中心: http://${localIP}:${PORT}/`);
    console.log(`游戏端: http://${localIP}:${PORT}/gamenew0110.html`);
    console.log(`手机端: http://${localIP}:${PORT}/controller.html`);
    console.log('=================================');
    console.log('请确保WebSocket服务器(server.js)也在运行!');
    console.log('=================================');
});
