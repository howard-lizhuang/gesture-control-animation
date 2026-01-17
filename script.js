class GestureControlApp {
    constructor() {
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.startBtn = document.getElementById('start-btn');
        this.stopBtn = document.getElementById('stop-btn');
        this.calibrateBtn = document.getElementById('calibrate-btn');
        this.loading = document.getElementById('loading');
        this.animatedObject = document.getElementById('animated-object');
        this.currentGestureDisplay = document.getElementById('current-gesture');
        this.cameraStatus = document.getElementById('camera-status');
        this.statusText = document.getElementById('status-text');
        
        this.camera = null;
        this.hands = null;
        this.isRunning = false;
        this.currentGesture = 'none';
        this.gestureConfidence = 0;
        this.lastGestureTime = 0;
        this.gestureHistory = [];
        
        this.fps = 0;
        this.frameCount = 0;
        this.lastFpsTime = Date.now();
        this.latency = 0;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupMediaPipe();
        this.updateStats();
    }
    
    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startCamera());
        this.stopBtn.addEventListener('click', () => this.stopCamera());
        this.calibrateBtn.addEventListener('click', () => this.calibrateGestures());
    }
    
    setupMediaPipe() {
        this.hands = new Hands({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            }
        });
        
        this.hands.setOptions({
            maxNumHands: 1,
            modelComplexity: 1,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });
        
        this.hands.onResults((results) => this.onHandResults(results));
    }
    
    async startCamera() {
        try {
            this.loading.style.display = 'block';
            this.updateCameraStatus('connecting', '正在连接摄像头...');
            
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: 640,
                    height: 480,
                    facingMode: 'user'
                }
            });
            
            this.video.srcObject = stream;
            
            this.camera = new Camera(this.video, {
                onFrame: async () => {
                    if (this.hands && this.isRunning) {
                        const startTime = Date.now();
                        await this.hands.send({image: this.video});
                        this.latency = Date.now() - startTime;
                    }
                },
                width: 640,
                height: 480
            });
            
            await this.camera.start();
            this.isRunning = true;
            
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
            this.calibrateBtn.disabled = false;
            this.loading.style.display = 'none';
            
            this.updateCameraStatus('online', '摄像头已连接');
            this.showNotification('摄像头启动成功！', 'success');
            
        } catch (error) {
            console.error('摄像头启动失败:', error);
            this.loading.style.display = 'none';
            this.updateCameraStatus('offline', '摄像头连接失败');
            this.showNotification('无法访问摄像头，请检查权限设置', 'error');
        }
    }
    
    stopCamera() {
        if (this.camera) {
            this.camera.stop();
            this.camera = null;
        }
        
        if (this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.video.srcObject = null;
        }
        
        this.isRunning = false;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.calibrateBtn.disabled = true;
        
        this.updateCameraStatus('offline', '摄像头未连接');
        this.currentGestureDisplay.textContent = '等待手势输入...';
        this.resetAnimation();
        
        this.showNotification('摄像头已停止', 'info');
    }
    
    onHandResults(results) {
        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            this.drawHandLandmarks(landmarks);
            this.recognizeGesture(landmarks);
            this.gestureConfidence = Math.round((1 - results.multiHandedness[0].score) * 100);
        } else {
            this.currentGesture = 'none';
            this.gestureConfidence = 0;
        }
        
        this.updateFps();
    }
    
    drawHandLandmarks(landmarks) {
        this.ctx.fillStyle = '#00ff00';
        this.ctx.strokeStyle = '#00ff00';
        this.ctx.lineWidth = 2;
        
        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4],
            [0, 5], [5, 6], [6, 7], [7, 8],
            [5, 9], [9, 10], [10, 11], [11, 12],
            [9, 13], [13, 14], [14, 15], [15, 16],
            [13, 17], [17, 18], [18, 19], [19, 20],
            [0, 17]
        ];
        
        connections.forEach(([start, end]) => {
            const startPoint = landmarks[start];
            const endPoint = landmarks[end];
            
            this.ctx.beginPath();
            this.ctx.moveTo(startPoint.x * this.canvas.width, startPoint.y * this.canvas.height);
            this.ctx.lineTo(endPoint.x * this.canvas.width, endPoint.y * this.canvas.height);
            this.ctx.stroke();
        });
        
        landmarks.forEach(landmark => {
            this.ctx.beginPath();
            this.ctx.arc(
                landmark.x * this.canvas.width,
                landmark.y * this.canvas.height,
                5, 0, 2 * Math.PI
            );
            this.ctx.fill();
        });
    }
    
    recognizeGesture(landmarks) {
        const gesture = this.analyzeHandGesture(landmarks);
        
        if (gesture !== this.currentGesture) {
            const now = Date.now();
            if (now - this.lastGestureTime > 500) {
                this.currentGesture = gesture;
                this.lastGestureTime = now;
                this.updateGestureDisplay(gesture);
                this.controlAnimation(gesture);
            }
        }
    }
    
    analyzeHandGesture(landmarks) {
        const thumbTip = landmarks[4];
        const thumbIP = landmarks[3];
        const indexTip = landmarks[8];
        const indexPIP = landmarks[6];
        const middleTip = landmarks[12];
        const middlePIP = landmarks[10];
        const ringTip = landmarks[16];
        const ringPIP = landmarks[14];
        const pinkyTip = landmarks[20];
        const pinkyPIP = landmarks[18];
        
        const thumbUp = thumbTip.y < thumbIP.y;
        const indexUp = indexTip.y < indexPIP.y;
        const middleUp = middleTip.y < middlePIP.y;
        const ringUp = ringTip.y < ringPIP.y;
        const pinkyUp = pinkyTip.y < pinkyPIP.y;
        
        const extendedFingers = [thumbUp, indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length;
        
        if (extendedFingers === 0) {
            return 'fist';
        } else if (extendedFingers === 5) {
            return 'open_palm';
        } else if (indexUp && middleUp && !ringUp && !pinkyUp && !thumbUp) {
            return 'victory';
        } else if (thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp) {
            return 'thumbs_up';
        } else if (indexUp && !middleUp && !ringUp && !pinkyUp && !thumbUp) {
            return 'pointing';
        } else if (thumbUp && indexUp && !middleUp && !ringUp && !pinkyUp) {
            return 'ok';
        } else {
            return 'unknown';
        }
    }
    
    updateGestureDisplay(gesture) {
        const gestureNames = {
            'none': '等待手势输入...',
            'fist': '✊ 握拳',
            'open_palm': '✋ 张开手掌',
            'victory': '✌️ 胜利手势',
            'thumbs_up': '👍 大拇指向上',
            'pointing': '☝️ 食指指向',
            'ok': '👌 OK手势',
            'unknown': '🤔 未知手势'
        };
        
        this.currentGestureDisplay.textContent = gestureNames[gesture] || gestureNames['unknown'];
        
        this.gestureHistory.push({
            gesture: gesture,
            timestamp: Date.now(),
            confidence: this.gestureConfidence
        });
        
        if (this.gestureHistory.length > 10) {
            this.gestureHistory.shift();
        }
    }
    
    controlAnimation(gesture) {
        this.animatedObject.className = 'animated-object';
        
        switch (gesture) {
            case 'fist':
                this.resetAnimation();
                break;
            case 'open_palm':
                this.pauseAnimation();
                break;
            case 'victory':
                this.speedUpAnimation();
                break;
            case 'thumbs_up':
                this.scaleUpAnimation();
                break;
            case 'ok':
                this.scaleDownAnimation();
                break;
            case 'pointing':
                this.changeColor();
                break;
            default:
                break;
        }
    }
    
    resetAnimation() {
        this.animatedObject.className = 'animated-object';
        this.animatedObject.style.transform = 'scale(1)';
        this.animatedObject.style.filter = 'hue-rotate(0deg)';
    }
    
    pauseAnimation() {
        this.animatedObject.classList.add('paused');
    }
    
    speedUpAnimation() {
        this.animatedObject.classList.add('fast');
    }
    
    scaleUpAnimation() {
        this.animatedObject.classList.add('large');
    }
    
    scaleDownAnimation() {
        this.animatedObject.classList.add('small');
    }
    
    changeColor() {
        const hue = Math.random() * 360;
        this.animatedObject.style.filter = `hue-rotate(${hue}deg)`;
    }
    
    calibrateGestures() {
        this.showNotification('手势校准功能开发中...', 'info');
    }
    
    updateCameraStatus(status, text) {
        this.cameraStatus.className = `status-dot ${status}`;
        this.statusText.textContent = text;
    }
    
    updateFps() {
        this.frameCount++;
        const now = Date.now();
        const elapsed = now - this.lastFpsTime;
        
        if (elapsed >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / elapsed);
            this.frameCount = 0;
            this.lastFpsTime = now;
        }
    }
    
    updateStats() {
        setInterval(() => {
            document.getElementById('fps').textContent = this.fps;
            document.getElementById('latency').textContent = `${this.latency}ms`;
            document.getElementById('confidence').textContent = `${this.gestureConfidence}%`;
        }, 100);
    }
    
    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        
        const colors = {
            success: 'linear-gradient(135deg, #4caf50, #45a049)',
            error: 'linear-gradient(135deg, #f44336, #da190b)',
            info: 'linear-gradient(135deg, #2196f3, #1976d2)'
        };
        
        notification.style.background = colors[type] || colors.info;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    new GestureControlApp();
});