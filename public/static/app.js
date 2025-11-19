// ==========================================
// 전역 상태 관리
// ==========================================
const AppState = {
    currentUser: null,
    soundEnabled: true,
    currentPage: 'login'
};

// ==========================================
// localStorage 유틸리티
// ==========================================
const Storage = {
    getUsers: () => JSON.parse(localStorage.getItem('users') || '[]'),
    saveUsers: (users) => localStorage.setItem('users', JSON.stringify(users)),
    
    getCurrentUser: () => localStorage.getItem('currentUser'),
    setCurrentUser: (username) => localStorage.setItem('currentUser', username),
    clearCurrentUser: () => localStorage.removeItem('currentUser'),
    
    getNotes: (personName) => JSON.parse(localStorage.getItem(`room_${personName}`) || '[]'),
    saveNotes: (personName, notes) => localStorage.setItem(`room_${personName}`, JSON.stringify(notes)),
    
    getDrawings: (username) => JSON.parse(localStorage.getItem(`telenote_${username}`) || '[]'),
    saveDrawings: (username, drawings) => localStorage.setItem(`telenote_${username}`, JSON.stringify(drawings))
};

// ==========================================
// 효과음 재생
// ==========================================
function playSound(type = 'bell') {
    if (!AppState.soundEnabled) return;
    
    // Web Audio API를 사용한 간단한 벨소리
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'bell') {
        oscillator.frequency.value = 880;
        gainNode.gain.value = 0.3;
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.1);
    } else if (type === 'success') {
        oscillator.frequency.value = 1047;
        gainNode.gain.value = 0.3;
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.2);
    }
}

// ==========================================
// 눈 내리는 애니메이션
// ==========================================
function createSnowflakes() {
    const container = document.querySelector('.snow-container');
    const snowflakeCount = 50;
    
    for (let i = 0; i < snowflakeCount; i++) {
        const snowflake = document.createElement('div');
        snowflake.className = 'snowflake';
        snowflake.innerHTML = '❄';
        snowflake.style.left = Math.random() * 100 + '%';
        snowflake.style.animationDuration = (Math.random() * 3 + 5) + 's';
        snowflake.style.animationDelay = Math.random() * 5 + 's';
        snowflake.style.fontSize = (Math.random() * 10 + 10) + 'px';
        snowflake.style.opacity = Math.random();
        container.appendChild(snowflake);
    }
}

// ==========================================
// 컨페티 애니메이션
// ==========================================
function createConfetti() {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f093fb', '#ffd93d'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = (Math.random() * 0.5) + 's';
        document.body.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 3000);
    }
}

// ==========================================
// 페이지 렌더링
// ==========================================
function render(page, data = {}) {
    playSound('bell');
    AppState.currentPage = page;
    const app = document.getElementById('app');
    
    switch (page) {
        case 'login':
            app.innerHTML = renderLoginPage();
            break;
        case 'signup':
            app.innerHTML = renderSignupPage();
            break;
        case 'hero':
            app.innerHTML = renderHeroPage();
            break;
        case 'village':
            app.innerHTML = renderVillagePage();
            break;
        case 'room':
            app.innerHTML = renderRoomPage(data.personName);
            break;
        case 'telestration':
            app.innerHTML = renderTelestrationPage();
            break;
        case 'marshmallow':
            app.innerHTML = renderMarshmallowPage();
            break;
        case 'gift':
            app.innerHTML = renderGiftExchangePage();
            break;
        case 'puzzle':
            app.innerHTML = renderPuzzlePage();
            break;
        default:
            app.innerHTML = renderLoginPage();
    }
    
    // 페이지별 초기화
    initializePage(page, data);
}

// ==========================================
// 로그인 페이지
// ==========================================
function renderLoginPage() {
    return `
        <div class="auth-container fade-in">
            <div class="card auth-card">
                <h1 class="auth-title">🎄 2025 YEAR-END PARTY</h1>
                <div class="form-group">
                    <label class="form-label">이름</label>
                    <input type="text" id="loginName" class="input" placeholder="이름을 입력하세요">
                </div>
                <div class="form-group">
                    <label class="form-label">비밀번호</label>
                    <input type="password" id="loginPassword" class="input" placeholder="비밀번호를 입력하세요">
                </div>
                <button class="btn btn-primary w-full mb-4" onclick="handleLogin()">로그인</button>
                <div class="text-center">
                    <a href="#" class="text-purple-600" onclick="render('signup'); return false;">회원가입하기</a>
                </div>
            </div>
        </div>
    `;
}

function handleLogin() {
    const name = document.getElementById('loginName').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!name || !password) {
        alert('모든 필드를 입력해주세요.');
        return;
    }
    
    const users = Storage.getUsers();
    const user = users.find(u => u.name === name && u.password === password);
    
    if (user) {
        Storage.setCurrentUser(name);
        AppState.currentUser = name;
        alert(`${name}님, 환영해요! 🎉`);
        render('hero');
    } else {
        alert('이름 또는 비밀번호가 올바르지 않습니다.');
    }
}

// ==========================================
// 회원가입 페이지
// ==========================================
function renderSignupPage() {
    return `
        <div class="auth-container fade-in">
            <div class="card auth-card">
                <h1 class="auth-title">🎄 회원가입</h1>
                <div class="form-group">
                    <label class="form-label">이름</label>
                    <input type="text" id="signupName" class="input" placeholder="이름을 입력하세요">
                </div>
                <div class="form-group">
                    <label class="form-label">생년월일</label>
                    <input type="date" id="signupBirth" class="input">
                </div>
                <div class="form-group">
                    <label class="form-label">비밀번호</label>
                    <input type="password" id="signupPassword" class="input" placeholder="비밀번호를 입력하세요">
                </div>
                <button class="btn btn-primary w-full mb-4" onclick="handleSignup()">가입하기</button>
                <div class="text-center">
                    <a href="#" class="text-purple-600" onclick="render('login'); return false;">로그인하기</a>
                </div>
            </div>
        </div>
    `;
}

function handleSignup() {
    const name = document.getElementById('signupName').value.trim();
    const birth = document.getElementById('signupBirth').value;
    const password = document.getElementById('signupPassword').value;
    
    if (!name || !birth || !password) {
        alert('모든 필드를 입력해주세요.');
        return;
    }
    
    const users = Storage.getUsers();
    
    if (users.find(u => u.name === name)) {
        alert('이미 존재하는 이름입니다.');
        return;
    }
    
    users.push({ name, birth, password });
    Storage.saveUsers(users);
    
    alert('회원가입이 완료되었습니다! 🎉');
    render('login');
}

// ==========================================
// 히어로 페이지
// ==========================================
function renderHeroPage() {
    return `
        <div class="nav-bar">
            <div class="nav-title">🎄 ${AppState.currentUser}님 환영해요!</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="handleLogout()">로그아웃</button>
            </div>
        </div>
        
        <div class="hero fade-in">
            <h1 class="hero-title">🎄 2025 YEAR-END PARTY</h1>
            <p class="hero-subtitle">당신을 초대합니다 ✨</p>
            
            <div class="info-grid">
                <div class="info-card">
                    <div class="info-icon">📅</div>
                    <div class="info-title">날짜</div>
                    <div class="info-content">2025년 12월 6일(토)<br>~ 12월 7일(일)</div>
                </div>
                <div class="info-card">
                    <div class="info-icon">📍</div>
                    <div class="info-title">장소</div>
                    <div class="info-content">합정역 인근<br>주택형 에어비앤비<br>(상세 주소는 비공개)</div>
                </div>
                <div class="info-card">
                    <div class="info-icon">👥</div>
                    <div class="info-title">인원</div>
                    <div class="info-content">예상 9명 ~ 12명</div>
                </div>
                <div class="info-card">
                    <div class="info-icon">👗</div>
                    <div class="info-title">드레스코드</div>
                    <div class="info-content">자유롭게 ✨</div>
                </div>
                <div class="info-card">
                    <div class="info-icon">🎁</div>
                    <div class="info-title">준비물</div>
                    <div class="info-content">성별 상관 없이<br>모두가 쓸 수 있는<br>랜덤 선물 1개</div>
                </div>
            </div>
            
            <div class="flex gap-4 justify-center mt-8 flex-wrap">
                <button class="btn btn-primary" onclick="render('village')">🏘️ 눈 덮인 마을로 가기</button>
                <button class="btn btn-secondary" onclick="scrollToGames()">🎮 게임·미션 살펴보기</button>
            </div>
        </div>
        
        <!-- 게임 섹션 -->
        <div class="game-section" id="gamesSection">
            <h2 class="text-center text-4xl font-bold mb-8" style="color: #667eea;">🎮 게임 & 미션</h2>
            
            <div class="game-card">
                <h3 class="game-title">📱 휴대폰 텔레스트레이션</h3>
                <p class="mb-4">그림 전화 게임! 제시어를 보고 그림을 그려보세요.</p>
                <button class="btn btn-success" onclick="render('telestration')">게임하기</button>
            </div>
            
            <div class="game-card">
                <h3 class="game-title">🏗️ 마시멜로 탑쌓기</h3>
                <p class="mb-4">튼튼하고 높은 구조물을 만드는 챌린지!</p>
                <button class="btn btn-success" onclick="render('marshmallow')">시작하기</button>
            </div>
            
            <div class="game-card">
                <h3 class="game-title">🎁 선물 교환 랜덤 순서</h3>
                <p class="mb-4">선물 교환 순서를 랜덤으로 정해요!</p>
                <button class="btn btn-success" onclick="render('gift')">순서 뽑기</button>
            </div>
            
            <div class="game-card">
                <h3 class="game-title">📸 사진 순서 맞추기 퍼즐</h3>
                <p class="mb-4">2020~2023년 풍선 앞 단체사진을 순서대로 정렬해보세요!</p>
                <button class="btn btn-success" onclick="render('puzzle')">퍼즐 풀기</button>
            </div>
        </div>
        
        <div class="text-center py-12">
            <p class="text-xl text-gray-600">끝까지 읽어줘서 고마워요.</p>
            <p class="text-2xl font-bold mt-4" style="color: #667eea;">12월 6일 밤, 눈 덮인 마을에서 만나요 🎄✨</p>
        </div>
    `;
}

function scrollToGames() {
    const gamesSection = document.getElementById('gamesSection');
    gamesSection.scrollIntoView({ behavior: 'smooth' });
}

function handleLogout() {
    if (confirm('로그아웃 하시겠습니까?')) {
        Storage.clearCurrentUser();
        AppState.currentUser = null;
        render('login');
    }
}

// ==========================================
// 마을 페이지
// ==========================================
function renderVillagePage() {
    const people = ['현준', '민지', '민경', '지영', '예은', '수인', '재우', '여민', '지윤', '정환', '지헌'];
    
    return `
        <div class="nav-bar">
            <div class="nav-title">🏘️ 눈 덮인 마을</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('hero')">← 돌아가기</button>
            </div>
        </div>
        
        <div class="village-container fade-in">
            <h1 class="village-title">❄️ 눈 덮인 마을 ❄️</h1>
            <p class="text-center text-gray-600 mb-8">집을 클릭하면 그 사람의 방으로 이동해요!</p>
            
            <div class="village-grid">
                ${people.map((person, index) => `
                    <div class="house" onclick="render('room', { personName: '${person}' })">
                        <div class="house-icon">🏠</div>
                        <div class="house-name">${person}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// ==========================================
// 개인 방 페이지
// ==========================================
function renderRoomPage(personName) {
    const notes = Storage.getNotes(personName);
    
    return `
        <div class="nav-bar">
            <div class="nav-title">🏠 ${personName}의 방</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('village')">← 마을로</button>
            </div>
        </div>
        
        <div class="room-container fade-in">
            <div class="room-header">
                <h1 class="room-title">📝 ${personName}에게 보내는 롤링페이퍼</h1>
                <p class="room-description">
                    이곳은 ${personName}님에게 보내는 롤링페이퍼 방입니다.<br>
                    메시지를 남기면 방 안 어딘가에 작은 쪽지가 숨어 나타나요.<br>
                    의자 아래, 책상 밑, 창틀 위 등 다양한 위치에 몰래 숨겨져 있어요! ❄️
                </p>
            </div>
            
            <div class="room-scene" id="roomScene">
                <!-- 방 배경 -->
                <div style="position: absolute; bottom: 20px; left: 50px; font-size: 4rem;">🛏️</div>
                <div style="position: absolute; bottom: 20px; right: 50px; font-size: 3rem;">🪑</div>
                <div style="position: absolute; top: 20px; left: 20px; font-size: 3rem;">🪟</div>
                <div style="position: absolute; top: 20px; right: 20px; font-size: 3rem;">📚</div>
                <div style="position: absolute; bottom: 100px; left: 300px; font-size: 3rem;">🕯️</div>
                <div style="position: absolute; top: 200px; right: 100px; font-size: 3rem;">🪴</div>
                
                <!-- 쪽지들 -->
                ${notes.map((note, index) => `
                    <div class="note" style="left: ${note.x}px; top: ${note.y}px;" onclick="showNote(${index}, '${personName}')">
                        📄
                    </div>
                `).join('')}
            </div>
            
            <div class="note-form card">
                <h3 class="text-xl font-bold mb-4" style="color: #667eea;">✉️ 쪽지 남기기</h3>
                <div class="form-group">
                    <label class="form-label">작성자</label>
                    <input type="text" id="noteAuthor" class="input" value="${AppState.currentUser}" readonly>
                </div>
                <div class="form-group">
                    <label class="form-label">메시지</label>
                    <textarea id="noteMessage" class="input" rows="4" placeholder="${personName}님에게 전하고 싶은 메시지를 적어주세요..."></textarea>
                </div>
                <button class="btn btn-primary" onclick="addNote('${personName}')">쪽지 남기기</button>
                <button class="btn btn-secondary ml-2" onclick="showAllNotes('${personName}')">모든 쪽지 보기</button>
            </div>
        </div>
        
        <!-- 쪽지 모달 -->
        <div class="modal" id="noteModal">
            <div class="modal-content">
                <span class="modal-close" onclick="closeModal('noteModal')">&times;</span>
                <div id="noteContent"></div>
            </div>
        </div>
    `;
}

// 쪽지 위치 미리 정의 (랜덤하게 선택)
const NOTE_POSITIONS = [
    { x: 50, y: 150 },
    { x: 120, y: 80 },
    { x: 200, y: 200 },
    { x: 350, y: 100 },
    { x: 280, y: 300 },
    { x: 450, y: 150 },
    { x: 150, y: 400 },
    { x: 380, y: 350 },
    { x: 100, y: 500 },
    { x: 400, y: 450 },
    { x: 250, y: 150 },
    { x: 500, y: 250 },
    { x: 180, y: 320 },
    { x: 320, y: 180 },
    { x: 420, y: 280 }
];

function addNote(personName) {
    const message = document.getElementById('noteMessage').value.trim();
    
    if (!message) {
        alert('메시지를 입력해주세요.');
        return;
    }
    
    const notes = Storage.getNotes(personName);
    const position = NOTE_POSITIONS[notes.length % NOTE_POSITIONS.length];
    
    notes.push({
        author: AppState.currentUser,
        message: message,
        x: position.x,
        y: position.y,
        timestamp: new Date().toISOString()
    });
    
    Storage.saveNotes(personName, notes);
    playSound('success');
    alert('쪽지가 방 안에 숨겨졌어요! 🎉');
    render('room', { personName });
}

function showNote(index, personName) {
    const notes = Storage.getNotes(personName);
    const note = notes[index];
    
    document.getElementById('noteContent').innerHTML = `
        <h3 class="text-xl font-bold mb-2" style="color: #667eea;">From: ${note.author}</h3>
        <p class="text-gray-700 mb-4">${note.message}</p>
        <small class="text-gray-500">${new Date(note.timestamp).toLocaleString('ko-KR')}</small>
    `;
    
    document.getElementById('noteModal').classList.add('active');
}

function showAllNotes(personName) {
    const notes = Storage.getNotes(personName);
    
    if (notes.length === 0) {
        alert('아직 쪽지가 없어요.');
        return;
    }
    
    const content = notes.map((note, index) => `
        <div class="card mb-4">
            <strong style="color: #667eea;">${note.author}</strong>
            <p class="mt-2">${note.message}</p>
            <small class="text-gray-500">${new Date(note.timestamp).toLocaleString('ko-KR')}</small>
        </div>
    `).join('');
    
    document.getElementById('noteContent').innerHTML = `
        <h3 class="text-2xl font-bold mb-4" style="color: #667eea;">모든 쪽지 (${notes.length}개)</h3>
        ${content}
    `;
    
    document.getElementById('noteModal').classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// ==========================================
// 텔레스트레이션 페이지
// ==========================================
function renderTelestrationPage() {
    const topics = [
        '크리스마스 트리', '루돌프', '눈사람', '선물상자', '산타클로스',
        '우리 모임의 밈', '올해의 TMI', '가장 기억에 남는 순간', '내년 목표', '연말 파티'
    ];
    
    return `
        <div class="nav-bar">
            <div class="nav-title">📱 텔레스트레이션</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('hero')">← 돌아가기</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">🎨 그림 전화 게임</h2>
                <p class="mb-4">제시어를 보고 그림을 그려보세요! 시간 제한 안에 완성해야 해요.</p>
                
                <div class="mb-4">
                    <button class="btn btn-primary" onclick="getRandomTopic()">🎲 랜덤 제시어 뽑기</button>
                    <div id="currentTopic" class="text-2xl font-bold mt-4 text-center" style="color: #667eea;"></div>
                </div>
                
                <div class="mb-4 text-center">
                    <label class="mr-4">
                        <input type="radio" name="timerDuration" value="60" checked> 60초
                    </label>
                    <label>
                        <input type="radio" name="timerDuration" value="90"> 90초
                    </label>
                </div>
                
                <div id="timer" class="timer hidden">60</div>
                
                <div class="canvas-container">
                    <canvas id="drawCanvas" width="600" height="400"></canvas>
                    <div class="canvas-tools">
                        <button class="color-btn active" style="background: #000;" onclick="setColor('#000')"></button>
                        <button class="color-btn" style="background: #f44336;" onclick="setColor('#f44336')"></button>
                        <button class="color-btn" style="background: #4caf50;" onclick="setColor('#4caf50')"></button>
                        <button class="color-btn" style="background: #2196f3;" onclick="setColor('#2196f3')"></button>
                        <button class="color-btn" style="background: #ff9800;" onclick="setColor('#ff9800')"></button>
                        <button class="btn btn-secondary" onclick="setEraser()">🧹 지우개</button>
                        <button class="btn btn-secondary" onclick="clearCanvas()">🗑️ 전체 삭제</button>
                    </div>
                </div>
                
                <div class="text-center mt-4">
                    <button class="btn btn-success" onclick="startTimer()">⏱️ 타이머 시작</button>
                    <button class="btn btn-primary ml-2" onclick="saveDrawing()">💾 그림 저장</button>
                    <button class="btn btn-secondary ml-2" onclick="viewDrawings()">🖼️ 내 그림 모음</button>
                </div>
            </div>
            
            <div id="drawingsGallery" class="hidden">
                <div class="game-card">
                    <h3 class="game-title">🖼️ 내 그림 모음</h3>
                    <div id="galleryContent" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>
                </div>
            </div>
        </div>
    `;
}

const TOPICS = [
    '크리스마스 트리', '루돌프', '눈사람', '선물상자', '산타클로스',
    '우리 모임의 밈', '올해의 TMI', '가장 기억에 남는 순간', '내년 목표', '연말 파티'
];

let currentTopic = '';
let timerInterval = null;
let canvas = null;
let ctx = null;
let isDrawing = false;
let currentColor = '#000';
let isEraser = false;

function getRandomTopic() {
    currentTopic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    document.getElementById('currentTopic').textContent = `제시어: ${currentTopic}`;
    playSound('bell');
}

function initCanvas() {
    canvas = document.getElementById('drawCanvas');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = currentColor;
    
    // 마우스 이벤트
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);
    
    // 터치 이벤트
    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchmove', handleTouchMove);
    canvas.addEventListener('touchend', stopDrawing);
}

function startDrawing(e) {
    isDrawing = true;
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
}

function draw(e) {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
}

function stopDrawing() {
    isDrawing = false;
}

function handleTouchStart(e) {
    e.preventDefault();
    isDrawing = true;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    ctx.beginPath();
    ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
}

function handleTouchMove(e) {
    e.preventDefault();
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
    ctx.stroke();
}

function setColor(color) {
    currentColor = color;
    isEraser = false;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    
    document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function setEraser() {
    isEraser = true;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 20;
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function startTimer() {
    if (!currentTopic) {
        alert('먼저 제시어를 뽑아주세요!');
        return;
    }
    
    const timerEl = document.getElementById('timer');
    const duration = parseInt(document.querySelector('input[name="timerDuration"]:checked').value);
    let timeLeft = duration;
    
    timerEl.classList.remove('hidden');
    timerEl.textContent = timeLeft;
    timerEl.classList.remove('warning');
    
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(() => {
        timeLeft--;
        timerEl.textContent = timeLeft;
        
        if (timeLeft <= 10) {
            timerEl.classList.add('warning');
        }
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            playSound('success');
            alert('⏰ TIME OVER! 다음 사람에게 넘겨주세요!');
            timerEl.classList.add('hidden');
        }
    }, 1000);
}

function saveDrawing() {
    if (!currentTopic) {
        alert('먼저 제시어를 뽑아주세요!');
        return;
    }
    
    const dataURL = canvas.toDataURL();
    const drawings = Storage.getDrawings(AppState.currentUser);
    
    drawings.push({
        topic: currentTopic,
        image: dataURL,
        timestamp: new Date().toISOString()
    });
    
    Storage.saveDrawings(AppState.currentUser, drawings);
    playSound('success');
    alert('그림이 저장되었어요! 🎨');
}

function viewDrawings() {
    const drawings = Storage.getDrawings(AppState.currentUser);
    const gallery = document.getElementById('drawingsGallery');
    const content = document.getElementById('galleryContent');
    
    if (drawings.length === 0) {
        alert('아직 저장된 그림이 없어요.');
        return;
    }
    
    content.innerHTML = drawings.map((drawing, index) => `
        <div class="card">
            <h4 class="font-bold mb-2" style="color: #667eea;">${drawing.topic}</h4>
            <img src="${drawing.image}" alt="${drawing.topic}" style="width: 100%; border-radius: 8px;">
            <small class="text-gray-500">${new Date(drawing.timestamp).toLocaleString('ko-KR')}</small>
        </div>
    `).join('');
    
    gallery.classList.remove('hidden');
    gallery.scrollIntoView({ behavior: 'smooth' });
}

// ==========================================
// 마시멜로 챌린지 페이지
// ==========================================
function renderMarshmallowPage() {
    return `
        <div class="nav-bar">
            <div class="nav-title">🏗️ 마시멜로 탑쌓기</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('hero')">← 돌아가기</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">🏗️ 마시멜로 탑쌓기 – 튼튼함 & 높이 챌린지</h2>
                
                <div class="mb-6">
                    <p class="text-lg mb-4">
                        누가 가장 빠른 사람이 아니라,<br>
                        <strong>누가 더 튼튼하고 안정적으로 높은 구조물을 만들었는가를 겨룹니다!</strong><br>
                        스파게티면과 마시멜로만으로 구조공학자의 마음으로 도전해 보세요 😆
                    </p>
                </div>
                
                <div class="card mb-6" style="background: #e3f2fd;">
                    <h3 class="text-xl font-bold mb-3" style="color: #667eea;">✔ 준비물</h3>
                    <ul class="list-disc list-inside space-y-2">
                        <li>마시멜로 30개</li>
                        <li>스파게티면 50개</li>
                        <li>자/줄자</li>
                        <li>테이프 약간 (선택)</li>
                    </ul>
                </div>
                
                <div class="card mb-6" style="background: #fce4ec;">
                    <h3 class="text-xl font-bold mb-3" style="color: #667eea;">✔ 제한 시간</h3>
                    <p class="text-lg">15분</p>
                </div>
                
                <div class="card mb-6" style="background: #f3e5f5;">
                    <h3 class="text-xl font-bold mb-3" style="color: #667eea;">✔ 우승 기준</h3>
                    <ol class="list-decimal list-inside space-y-2">
                        <li><strong>안정성 테스트 통과</strong>
                            <ul class="list-disc list-inside ml-6 mt-2">
                                <li>부채질 테스트: 3초간 살살 바람 불기 → 쓰러지면 탈락</li>
                                <li>살짝 눌러보기 테스트: 손가락 두 개로 가볍게 눌러보기 → 구조가 유지되면 통과</li>
                            </ul>
                        </li>
                        <li class="mt-2">안정성 통과 팀 중 <strong>가장 높은 탑</strong>이 우승!</li>
                    </ol>
                </div>
                
                <div id="marshmallowTimer" class="timer hidden">15:00</div>
                
                <div class="text-center">
                    <button class="btn btn-success btn-lg" onclick="startMarshmallowTimer()">⏱️ 타이머 시작</button>
                    <button class="btn btn-secondary ml-2" onclick="pauseMarshmallowTimer()">⏸️ 일시정지</button>
                    <button class="btn btn-secondary ml-2" onclick="resetMarshmallowTimer()">🔄 리셋</button>
                </div>
            </div>
        </div>
    `;
}

let marshmallowInterval = null;
let marshmallowTimeLeft = 900; // 15분 = 900초
let marshmallowPaused = false;

function startMarshmallowTimer() {
    const timerEl = document.getElementById('marshmallowTimer');
    timerEl.classList.remove('hidden');
    marshmallowPaused = false;
    
    if (marshmallowInterval) clearInterval(marshmallowInterval);
    
    marshmallowInterval = setInterval(() => {
        if (marshmallowPaused) return;
        
        marshmallowTimeLeft--;
        const minutes = Math.floor(marshmallowTimeLeft / 60);
        const seconds = marshmallowTimeLeft % 60;
        timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        if (marshmallowTimeLeft <= 60) {
            timerEl.classList.add('warning');
        }
        
        if (marshmallowTimeLeft <= 0) {
            clearInterval(marshmallowInterval);
            playSound('success');
            alert('⏰ TIME OVER! 이제 안정성 테스트를 시작해 주세요!');
            createConfetti();
        }
    }, 1000);
}

function pauseMarshmallowTimer() {
    marshmallowPaused = !marshmallowPaused;
}

function resetMarshmallowTimer() {
    if (marshmallowInterval) clearInterval(marshmallowInterval);
    marshmallowTimeLeft = 900;
    marshmallowPaused = false;
    const timerEl = document.getElementById('marshmallowTimer');
    timerEl.textContent = '15:00';
    timerEl.classList.remove('warning');
}

// ==========================================
// 선물교환 페이지
// ==========================================
function renderGiftExchangePage() {
    const defaultPeople = ['현준', '민지', '민경', '지영', '예은', '수인', '재우', '여민', '지윤', '정환', '지헌'];
    
    return `
        <div class="nav-bar">
            <div class="nav-title">🎁 선물 교환</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('hero')">← 돌아가기</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">🎁 선물 교환 랜덤 순서 뽑기</h2>
                
                <div class="mb-6">
                    <h3 class="text-xl font-bold mb-3">참가자 목록</h3>
                    <div id="peopleList" class="space-y-2">
                        ${defaultPeople.map((person, index) => `
                            <div class="flex items-center gap-2">
                                <input type="text" class="input flex-1" value="${person}" id="person${index}">
                                <button class="btn btn-secondary" onclick="removePerson(${index})">❌</button>
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn btn-success mt-4" onclick="addPerson()">➕ 참가자 추가</button>
                </div>
                
                <div class="text-center mb-6">
                    <button class="btn btn-primary btn-lg" onclick="shuffleGiftOrder()">🎲 랜덤 순서 뽑기</button>
                </div>
                
                <div id="giftResult" class="hidden">
                    <h3 class="text-xl font-bold mb-4 text-center" style="color: #667eea;">🎉 선물 교환 순서</h3>
                    <div id="giftOrderList" class="space-y-3"></div>
                </div>
            </div>
        </div>
    `;
}

let personCount = 11;

function addPerson() {
    const peopleList = document.getElementById('peopleList');
    const newIndex = personCount++;
    
    const div = document.createElement('div');
    div.className = 'flex items-center gap-2';
    div.innerHTML = `
        <input type="text" class="input flex-1" value="" id="person${newIndex}" placeholder="이름을 입력하세요">
        <button class="btn btn-secondary" onclick="removePerson(${newIndex})">❌</button>
    `;
    
    peopleList.appendChild(div);
}

function removePerson(index) {
    const input = document.getElementById(`person${index}`);
    if (input) {
        input.parentElement.remove();
    }
}

function shuffleGiftOrder() {
    const inputs = document.querySelectorAll('#peopleList input');
    const people = Array.from(inputs)
        .map(input => input.value.trim())
        .filter(name => name !== '');
    
    if (people.length < 2) {
        alert('최소 2명 이상이 필요해요!');
        return;
    }
    
    // Fisher-Yates 셔플
    const shuffled = [...people];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    const resultDiv = document.getElementById('giftResult');
    const orderList = document.getElementById('giftOrderList');
    
    orderList.innerHTML = shuffled.map((person, index) => `
        <div class="card" style="background: linear-gradient(135deg, ${getRandomPastelColor()} 0%, ${getRandomPastelColor()} 100%);">
            <div class="text-2xl font-bold">${index + 1}번째</div>
            <div class="text-xl">${person}</div>
        </div>
    `).join('');
    
    resultDiv.classList.remove('hidden');
    resultDiv.scrollIntoView({ behavior: 'smooth' });
    playSound('success');
    createConfetti();
}

function getRandomPastelColor() {
    const pastels = ['#ffcccc', '#ccffcc', '#ccccff', '#ffffcc', '#ffccff', '#ccffff'];
    return pastels[Math.floor(Math.random() * pastels.length)];
}

// ==========================================
// 퍼즐 페이지
// ==========================================
function renderPuzzlePage() {
    return `
        <div class="nav-bar">
            <div class="nav-title">📸 사진 퍼즐</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('hero')">← 돌아가기</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">📸 사진 순서 맞추기 퍼즐</h2>
                <p class="mb-6">2020~2023년 풍선 앞 단체사진을 순서대로 정렬해보세요!<br>드래그 앤 드롭으로 순서를 바꿀 수 있어요.</p>
                
                <div class="puzzle-container" id="puzzleContainer">
                    <div class="puzzle-item" draggable="true" data-year="2022">
                        <div class="text-center">
                            <div class="text-6xl mb-2">🎈</div>
                            <div class="text-xl font-bold">2022</div>
                        </div>
                    </div>
                    <div class="puzzle-item" draggable="true" data-year="2020">
                        <div class="text-center">
                            <div class="text-6xl mb-2">🎈</div>
                            <div class="text-xl font-bold">2020</div>
                        </div>
                    </div>
                    <div class="puzzle-item" draggable="true" data-year="2023">
                        <div class="text-center">
                            <div class="text-6xl mb-2">🎈</div>
                            <div class="text-xl font-bold">2023</div>
                        </div>
                    </div>
                    <div class="puzzle-item" draggable="true" data-year="2021">
                        <div class="text-center">
                            <div class="text-6xl mb-2">🎈</div>
                            <div class="text-xl font-bold">2021</div>
                        </div>
                    </div>
                </div>
                
                <div class="text-center mt-6">
                    <button class="btn btn-primary btn-lg" onclick="checkPuzzleAnswer()">✅ 정답 확인</button>
                </div>
            </div>
        </div>
    `;
}

let draggedElement = null;

function initPuzzleDragDrop() {
    const items = document.querySelectorAll('.puzzle-item');
    
    items.forEach(item => {
        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragover', handleDragOver);
        item.addEventListener('drop', handleDrop);
        item.addEventListener('dragend', handleDragEnd);
    });
}

function handleDragStart(e) {
    draggedElement = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDrop(e) {
    e.stopPropagation();
    e.preventDefault();
    
    if (draggedElement !== this) {
        const container = document.getElementById('puzzleContainer');
        const allItems = [...container.children];
        const draggedIndex = allItems.indexOf(draggedElement);
        const targetIndex = allItems.indexOf(this);
        
        if (draggedIndex < targetIndex) {
            container.insertBefore(draggedElement, this.nextSibling);
        } else {
            container.insertBefore(draggedElement, this);
        }
    }
    
    return false;
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
}

function checkPuzzleAnswer() {
    const items = document.querySelectorAll('.puzzle-item');
    const currentOrder = Array.from(items).map(item => item.dataset.year);
    const correctOrder = ['2020', '2021', '2022', '2023'];
    
    const isCorrect = currentOrder.every((year, index) => year === correctOrder[index]);
    
    if (isCorrect) {
        playSound('success');
        createConfetti();
        alert('🎉 정답입니다! 완벽해요!');
    } else {
        alert('뭔가 섞였어요! 다시 도전해 볼까요? 🤔');
    }
}

// ==========================================
// 페이지 초기화
// ==========================================
function initializePage(page, data) {
    switch (page) {
        case 'telestration':
            setTimeout(() => {
                initCanvas();
            }, 100);
            break;
        case 'puzzle':
            setTimeout(() => {
                initPuzzleDragDrop();
            }, 100);
            break;
    }
}

// ==========================================
// 앱 초기화
// ==========================================
function initApp() {
    // 눈 내리는 효과
    createSnowflakes();
    
    // 효과음 토글
    document.getElementById('soundToggle').addEventListener('click', () => {
        AppState.soundEnabled = !AppState.soundEnabled;
        document.getElementById('soundToggle').classList.toggle('muted');
    });
    
    // 로그인 상태 확인
    const currentUser = Storage.getCurrentUser();
    if (currentUser) {
        AppState.currentUser = currentUser;
        render('hero');
    } else {
        render('login');
    }
}

// 앱 시작
window.addEventListener('DOMContentLoaded', initApp);
