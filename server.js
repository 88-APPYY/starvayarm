// WebSocket服务器 - 用于手机和游戏之间的通信
const WebSocket = require('ws');
const http = require('http');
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

const PORT = 8081;
const server = http.createServer();
const wss = new WebSocket.Server({ server });

const clients = new Map(); // 存储连接的客户端
let gameClient = null;
let controllerClient = null;

wss.on('connection', (ws, req) => {
    const clientIP = req.socket.remoteAddress;
    console.log(`新连接: ${clientIP}`);

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            
            // 客户端注册
            if (data.type === 'register') {
                if (data.role === 'game') {
                    gameClient = ws;
                    ws.role = 'game';
                    console.log('游戏客户端已连接');
                    ws.send(JSON.stringify({ type: 'registered', role: 'game' }));
                } else if (data.role === 'controller') {
                    controllerClient = ws;
                    ws.role = 'controller';
                    console.log('控制器客户端已连接');
                    ws.send(JSON.stringify({ type: 'registered', role: 'controller' }));
                    
                    // 通知游戏有控制器连接
                    if (gameClient && gameClient.readyState === WebSocket.OPEN) {
                        gameClient.send(JSON.stringify({ type: 'controller_connected' }));
                    }
                }
            }
            
            // 转发控制指令到游戏
            else if (data.type === 'control' && ws.role === 'controller') {
                if (gameClient && gameClient.readyState === WebSocket.OPEN) {
                    gameClient.send(JSON.stringify(data));
                }
            }
            
            // 转发游戏状态到控制器
            else if (data.type === 'game_state' && ws.role === 'game') {
                if (controllerClient && controllerClient.readyState === WebSocket.OPEN) {
                    controllerClient.send(JSON.stringify(data));
                }
            }
            
        } catch (e) {
            console.error('消息解析错误:', e);
        }
    });

    ws.on('close', () => {
        console.log(`连接断开: ${clientIP}`);
        if (ws === gameClient) {
            gameClient = null;
            console.log('游戏客户端已断开');
        } else if (ws === controllerClient) {
            controllerClient = null;
            console.log('控制器客户端已断开');
            // 通知游戏控制器断开
            if (gameClient && gameClient.readyState === WebSocket.OPEN) {
                gameClient.send(JSON.stringify({ type: 'controller_disconnected' }));
            }
        }
    });

    ws.on('error', (error) => {
        console.error('WebSocket错误:', error);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    const localIP = getLocalIP();
    console.log('=================================');
    console.log('WebSocket服务器已启动');
    console.log(`本机IP: ${localIP}`);
    console.log(`端口: ${PORT}`);
    console.log('=================================');
    console.log(`游戏端访问: http://${localIP}:${PORT}/game.html`);
    console.log(`手机端访问: http://${localIP}:${PORT}/controller.html`);
    console.log('=================================');
});
