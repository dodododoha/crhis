// ==========================================
// 전역 상태 관리
// ==========================================
const AppState = {
    currentUser: null,
    soundEnabled: true,
    currentPage: 'login',
    // 텔레스트레이션 게임 상태
    telestrationGame: null,
    telestrationCurrentTurn: 0,
    telestrationPlayers: []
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
    
    // 텔레스트레이션 게임 데이터
    getTelestrationGames: () => JSON.parse(localStorage.getItem('telestration_games') || '[]'),
    saveTelestrationGames: (games) => localStorage.setItem('telestration_games', JSON.stringify(games)),
    
    getCurrentGame: () => JSON.parse(localStorage.getItem('current_telestration_game') || 'null'),
    saveCurrentGame: (game) => localStorage.setItem('current_telestration_game', JSON.stringify(game)),
    clearCurrentGame: () => localStorage.removeItem('current_telestration_game'),
    
    // 사진 갤러리
    getPhotos: () => JSON.parse(localStorage.getItem('party_photos') || '[]'),
    savePhotos: (photos) => localStorage.setItem('party_photos', JSON.stringify(photos))
};

// ==========================================
// 효과음 재생
// ==========================================
function playSound(type = 'bell') {
    if (!AppState.soundEnabled) return;
    
    try {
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
    } catch (e) {
        console.log('Sound not supported');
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
        case 'telestration-setup':
            app.innerHTML = renderTelestrationSetupPage();
            break;
        case 'telestration-play':
            app.innerHTML = renderTelestrationPlayPage();
            break;
        case 'telestration-history':
            app.innerHTML = renderTelestrationHistoryPage();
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
        case 'gallery':
            app.innerHTML = renderGalleryPage();
            break;
        default:
            app.innerHTML = renderLoginPage();
    }
    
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
                <p class="mb-4">그림 전화 게임! 제시어 → 그림 → 문장 → 그림 순서로 진행돼요.</p>
                <button class="btn btn-success" onclick="render('telestration')">게임하기</button>
            </div>
            
            <div class="game-card">
                <h3 class="game-title">🏗️ 마시멜로 탑쌓기</h3>
                <p class="mb-4">튼튼하고 높은 구조물을 만드는 챌린지!</p>
                <button class="btn btn-success" onclick="render('marshmallow')">시작하기</button>
            </div>
            
            <div class="game-card">
                <h3 class="game-title">🎁 선물 교환 매칭</h3>
                <p class="mb-4">누가 누구에게 선물을 줄지 매칭해요!</p>
                <button class="btn btn-success" onclick="render('gift')">매칭하기</button>
            </div>
            
            <div class="game-card">
                <h3 class="game-title">📸 사진 순서 맞추기 퍼즐</h3>
                <p class="mb-4">2020~2023년 풍선 앞 단체사진을 순서대로 정렬해보세요!</p>
                <button class="btn btn-success" onclick="render('puzzle')">퍼즐 풀기</button>
            </div>
            
            <div class="game-card">
                <h3 class="game-title">📷 연말 파티 사진 갤러리</h3>
                <p class="mb-4">역대 모임 사진을 보고, 새로운 사진도 업로드해요!</p>
                <button class="btn btn-success" onclick="render('gallery')">갤러리 보기</button>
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
    const people = [
        { name: '현준', color: '#ffcdd2', decoration: '🎄' },
        { name: '민지', color: '#f8bbd0', decoration: '⭐' },
        { name: '민경', color: '#e1bee7', decoration: '🎁' },
        { name: '지영', color: '#d1c4e9', decoration: '🔔' },
        { name: '예은', color: '#c5cae9', decoration: '❄️' },
        { name: '수인', color: '#bbdefb', decoration: '🎅' },
        { name: '재우', color: '#b3e5fc', decoration: '🌟' },
        { name: '여민', color: '#b2dfdb', decoration: '🕯️' },
        { name: '지윤', color: '#c8e6c9', decoration: '🎀' },
        { name: '정환', color: '#fff9c4', decoration: '🦌' },
        { name: '지헌', color: '#ffccbc', decoration: '🎊' }
    ];
    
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
                    <div class="house" onclick="render('room', { personName: '${person.name}' })" style="background: linear-gradient(135deg, ${person.color} 0%, white 100%);">
                        <div class="house-decoration">${person.decoration}</div>
                        <div class="house-icon">🏠</div>
                        <div class="house-name">${person.name}</div>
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

const NOTE_POSITIONS = [
    { x: 50, y: 150 }, { x: 120, y: 80 }, { x: 200, y: 200 }, { x: 350, y: 100 },
    { x: 280, y: 300 }, { x: 450, y: 150 }, { x: 150, y: 400 }, { x: 380, y: 350 },
    { x: 100, y: 500 }, { x: 400, y: 450 }, { x: 250, y: 150 }, { x: 500, y: 250 },
    { x: 180, y: 320 }, { x: 320, y: 180 }, { x: 420, y: 280 }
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
// 텔레스트레이션 메인 페이지
// ==========================================
function renderTelestrationPage() {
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
                <p class="mb-6">
                    각자 제시어를 하나씩 만들고, 그 제시어가 모든 사람을 한 바퀴 돌아요!<br>
                    제시어 → 그림 → 문장 → 그림 → 문장 순서로 변천되는 재미있는 게임이에요! 😄
                </p>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button class="btn btn-primary btn-lg" onclick="render('telestration-setup')">
                        🎮 새 게임 시작
                    </button>
                    <button class="btn btn-success btn-lg" onclick="render('telestration-history')">
                        📚 변천사 보기
                    </button>
                </div>
            </div>
        </div>
    `;
}

// ==========================================
// 텔레스트레이션 게임 설정 페이지
// ==========================================
function renderTelestrationSetupPage() {
    return `
        <div class="nav-bar">
            <div class="nav-title">📱 게임 설정</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('telestration')">← 취소</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">🎮 참여자 설정</h2>
                <p class="mb-6">
                    게임에 참여할 사람들의 이름을 순서대로 입력해주세요.<br>
                    <small class="text-gray-600">
                        💡 각자 제시어를 1개씩 만들고, 그 제시어가 모든 사람을 한 바퀴 돌아요!
                    </small>
                </p>
                
                <div id="playersList" class="space-y-2 mb-6">
                    <div class="flex items-center gap-2">
                        <input type="text" class="input flex-1" placeholder="참여자 이름" id="player0">
                        <button class="btn btn-secondary" onclick="removePlayer(0)">❌</button>
                    </div>
                </div>
                
                <button class="btn btn-success mb-6" onclick="addPlayer()">➕ 참여자 추가</button>
                
                <div class="mb-6">
                    <h3 class="text-xl font-bold mb-3">타이머 설정</h3>
                    <div class="flex gap-4">
                        <label class="flex items-center gap-2">
                            <input type="radio" name="timerDuration" value="30" checked> 30초
                        </label>
                        <label class="flex items-center gap-2">
                            <input type="radio" name="timerDuration" value="60"> 60초
                        </label>
                    </div>
                </div>
                
                <button class="btn btn-primary btn-lg w-full" onclick="startTelestrationGame()">
                    🎯 게임 시작!
                </button>
            </div>
        </div>
    `;
}

let playerCount = 1;

function addPlayer() {
    const playersList = document.getElementById('playersList');
    const newIndex = playerCount++;
    
    const div = document.createElement('div');
    div.className = 'flex items-center gap-2';
    div.innerHTML = `
        <input type="text" class="input flex-1" placeholder="참여자 이름" id="player${newIndex}">
        <button class="btn btn-secondary" onclick="removePlayer(${newIndex})">❌</button>
    `;
    
    playersList.appendChild(div);
}

function removePlayer(index) {
    const input = document.getElementById(`player${index}`);
    if (input) {
        input.parentElement.remove();
    }
}

function startTelestrationGame() {
    const inputs = document.querySelectorAll('#playersList input');
    const players = Array.from(inputs)
        .map(input => input.value.trim())
        .filter(name => name !== '');
    
    if (players.length < 2) {
        alert('최소 2명 이상이 필요해요!');
        return;
    }
    
    const timerDuration = parseInt(document.querySelector('input[name="timerDuration"]:checked').value);
    
    // 게임 초기화
    const game = {
        players: players,
        rounds: [],
        currentRound: 0,
        currentTurn: 0,
        timerDuration: timerDuration,
        startedAt: new Date().toISOString()
    };
    
    // 각 플레이어당 하나의 라운드 생성
    players.forEach((player, index) => {
        game.rounds.push({
            starter: player,
            topic: '',
            topicRevealed: false,
            entries: []
        });
    });
    
    Storage.saveCurrentGame(game);
    AppState.telestrationGame = game;
    
    render('telestration-play');
}

// ==========================================
// 텔레스트레이션 게임 플레이 페이지
// ==========================================
function renderTelestrationPlayPage() {
    const game = Storage.getCurrentGame();
    if (!game) {
        render('telestration-setup');
        return;
    }
    
    const currentRound = game.rounds[game.currentRound];
    const currentPlayer = game.players[game.currentTurn];
    const isFirstTurn = currentRound.entries.length === 0;
    const isDrawTurn = isFirstTurn || currentRound.entries.length % 2 === 1;
    
    // 이전 엔트리 가져오기
    const previousEntry = currentRound.entries.length > 0 
        ? currentRound.entries[currentRound.entries.length - 1] 
        : null;
    
    return `
        <div class="nav-bar">
            <div class="nav-title">📱 ${currentPlayer}의 차례</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="confirmQuitGame()">게임 종료</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <div class="mb-6 text-center">
                    <div class="text-lg mb-2">라운드 ${game.currentRound + 1} / ${game.rounds.length}</div>
                    <div class="text-2xl font-bold" style="color: #667eea;">${currentPlayer}님의 차례</div>
                    <div class="text-gray-600 mt-2">
                        ${isFirstTurn ? '제시어를 뽑고 그림을 그려주세요' : 
                          isDrawTurn ? '문장을 보고 그림을 그려주세요' : 
                          '그림을 보고 문장을 작성해주세요'}
                    </div>
                </div>
                
                ${isFirstTurn ? renderTopicSelection() : 
                  isDrawTurn ? renderDrawingCanvas(previousEntry) : 
                  renderTextInput(previousEntry)}
                
                <div id="timer" class="timer hidden">00</div>
            </div>
        </div>
    `;
}

function renderTopicSelection() {
    const topics = [
        '크리스마스 트리', '루돌프', '눈사람', '선물상자', '산타클로스',
        '우리 모임의 밈', '올해의 TMI', '가장 기억에 남는 순간', '내년 목표', '연말 파티'
    ];
    
    return `
        <div class="mb-6">
            <button class="btn btn-primary mb-4" onclick="selectRandomTopic()">🎲 랜덤 제시어 뽑기</button>
            <div id="selectedTopic" class="text-2xl font-bold text-center mb-4" style="color: #667eea;"></div>
        </div>
        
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
            <button class="btn btn-success" onclick="startTurnTimer()">⏱️ 타이머 시작</button>
            <button class="btn btn-primary ml-2" onclick="submitFirstTurn()">✅ 완료</button>
        </div>
    `;
}

function renderDrawingCanvas(previousEntry) {
    return `
        <div class="mb-6">
            <h3 class="text-xl font-bold mb-3">이전 문장:</h3>
            <div class="card" style="background: #f3e5f5;">
                <p class="text-lg">${previousEntry.content}</p>
            </div>
        </div>
        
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
            <button class="btn btn-success" onclick="startTurnTimer()">⏱️ 타이머 시작</button>
            <button class="btn btn-primary ml-2" onclick="submitDrawing()">✅ 완료</button>
        </div>
    `;
}

function renderTextInput(previousEntry) {
    return `
        <div class="mb-6">
            <h3 class="text-xl font-bold mb-3">이전 그림:</h3>
            <div class="card text-center">
                <img src="${previousEntry.content}" style="max-width: 100%; border-radius: 12px;">
            </div>
        </div>
        
        <div class="mb-6">
            <h3 class="text-xl font-bold mb-3">이게 무엇일까요?</h3>
            <textarea id="textInput" class="input" rows="3" placeholder="그림을 보고 생각나는 것을 문장으로 적어주세요..."></textarea>
        </div>
        
        <div class="text-center mt-4">
            <button class="btn btn-success" onclick="startTurnTimer()">⏱️ 타이머 시작</button>
            <button class="btn btn-primary ml-2" onclick="submitText()">✅ 완료</button>
        </div>
    `;
}

const TOPICS = [
    '크리스마스 트리', '루돌프', '눈사람', '선물상자', '산타클로스',
    '우리 모임의 밈', '올해의 TMI', '가장 기억에 남는 순간', '내년 목표', '연말 파티'
];

let selectedTopic = '';
let turnTimerInterval = null;
let canvas = null;
let ctx = null;
let isDrawing = false;
let currentColor = '#000';

function selectRandomTopic() {
    selectedTopic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    document.getElementById('selectedTopic').textContent = `제시어: ${selectedTopic}`;
    playSound('bell');
}

function initCanvas() {
    canvas = document.getElementById('drawCanvas');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = currentColor;
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);
    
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
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;
    ctx.beginPath();
    ctx.moveTo(x, y);
}

function handleTouchMove(e) {
    e.preventDefault();
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;
    ctx.lineTo(x, y);
    ctx.stroke();
}

function setColor(color) {
    currentColor = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    
    document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function setEraser() {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 20;
}

function clearCanvas() {
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function startTurnTimer() {
    const game = Storage.getCurrentGame();
    const timerEl = document.getElementById('timer');
    let timeLeft = game.timerDuration;
    
    timerEl.classList.remove('hidden');
    timerEl.textContent = timeLeft;
    timerEl.classList.remove('warning');
    
    if (turnTimerInterval) clearInterval(turnTimerInterval);
    
    turnTimerInterval = setInterval(() => {
        timeLeft--;
        timerEl.textContent = timeLeft;
        
        if (timeLeft <= 10) {
            timerEl.classList.add('warning');
        }
        
        if (timeLeft <= 0) {
            clearInterval(turnTimerInterval);
            playSound('success');
            alert('⏰ 시간이 끝났어요! 다음 사람에게 넘어갑니다.');
        }
    }, 1000);
}

function submitFirstTurn() {
    if (!selectedTopic) {
        alert('먼저 제시어를 뽑아주세요!');
        return;
    }
    
    if (!canvas) {
        alert('그림을 그려주세요!');
        return;
    }
    
    const game = Storage.getCurrentGame();
    const currentRound = game.rounds[game.currentRound];
    
    // 제시어 저장
    currentRound.topic = selectedTopic;
    
    // 그림 저장
    const imageData = canvas.toDataURL();
    currentRound.entries.push({
        player: game.players[game.currentTurn],
        type: 'draw',
        content: imageData,
        timestamp: new Date().toISOString()
    });
    
    advanceToNextTurn(game);
}

function submitDrawing() {
    if (!canvas) {
        alert('그림을 그려주세요!');
        return;
    }
    
    const game = Storage.getCurrentGame();
    const currentRound = game.rounds[game.currentRound];
    
    const imageData = canvas.toDataURL();
    currentRound.entries.push({
        player: game.players[game.currentTurn],
        type: 'draw',
        content: imageData,
        timestamp: new Date().toISOString()
    });
    
    advanceToNextTurn(game);
}

function submitText() {
    const text = document.getElementById('textInput').value.trim();
    
    if (!text) {
        alert('문장을 입력해주세요!');
        return;
    }
    
    const game = Storage.getCurrentGame();
    const currentRound = game.rounds[game.currentRound];
    
    currentRound.entries.push({
        player: game.players[game.currentTurn],
        type: 'text',
        content: text,
        timestamp: new Date().toISOString()
    });
    
    advanceToNextTurn(game);
}

function advanceToNextTurn(game) {
    if (turnTimerInterval) clearInterval(turnTimerInterval);
    
    // 다음 턴으로
    game.currentTurn++;
    
    // 한 바퀴 돌았으면 다음 라운드로
    if (game.currentTurn >= game.players.length) {
        game.currentTurn = 0;
        game.currentRound++;
        
        // 모든 라운드 완료
        if (game.currentRound >= game.rounds.length) {
            finishGame(game);
            return;
        }
    }
    
    // 현재 라운드의 시작자 차례면 건너뛰기 (이미 제시어 냄)
    const currentRound = game.rounds[game.currentRound];
    const starterIndex = game.players.indexOf(currentRound.starter);
    
    if (game.currentTurn === starterIndex && currentRound.entries.length > 0) {
        game.currentTurn++;
        if (game.currentTurn >= game.players.length) {
            game.currentTurn = 0;
            game.currentRound++;
            
            if (game.currentRound >= game.rounds.length) {
                finishGame(game);
                return;
            }
        }
    }
    
    Storage.saveCurrentGame(game);
    playSound('success');
    render('telestration-play');
}

function finishGame(game) {
    // 완료된 게임을 히스토리에 저장
    const games = Storage.getTelestrationGames();
    game.completedAt = new Date().toISOString();
    games.push(game);
    Storage.saveTelestrationGames(games);
    Storage.clearCurrentGame();
    
    playSound('success');
    createConfetti();
    alert('🎉 모든 라운드가 완료되었어요! 변천사를 확인해보세요!');
    render('telestration-history');
}

function confirmQuitGame() {
    if (confirm('정말 게임을 종료하시겠습니까? 진행 중인 게임은 저장되지 않습니다.')) {
        Storage.clearCurrentGame();
        render('telestration');
    }
}

// ==========================================
// 텔레스트레이션 변천사 페이지
// ==========================================
function renderTelestrationHistoryPage() {
    const games = Storage.getTelestrationGames();
    
    if (games.length === 0) {
        return `
            <div class="nav-bar">
                <div class="nav-title">📚 변천사</div>
                <div class="nav-buttons">
                    <button class="btn btn-secondary" onclick="render('telestration')">← 돌아가기</button>
                </div>
            </div>
            
            <div class="game-section fade-in">
                <div class="game-card text-center">
                    <h2 class="game-title">아직 완료된 게임이 없어요</h2>
                    <p class="mb-6">게임을 시작해서 재미있는 변천사를 만들어보세요!</p>
                    <button class="btn btn-primary" onclick="render('telestration-setup')">새 게임 시작</button>
                </div>
            </div>
        `;
    }
    
    return `
        <div class="nav-bar">
            <div class="nav-title">📚 변천사</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('telestration')">← 돌아가기</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">🎨 내 제시어 변천사</h2>
                <p class="mb-6">내가 시작한 라운드들을 확인해보세요!</p>
                
                ${games.map((game, gameIndex) => {
                    const myRounds = game.rounds.filter(r => r.starter === AppState.currentUser);
                    if (myRounds.length === 0) return '';
                    
                    return myRounds.map((round, roundIndex) => `
                        <div class="card mb-6" style="background: linear-gradient(135deg, #e3f2fd 0%, #fce4ec 100%);">
                            <div class="flex justify-between items-center mb-4">
                                <h3 class="text-xl font-bold">내 제시어 #${roundIndex + 1}</h3>
                                <button class="btn btn-secondary" onclick="toggleTopic(${gameIndex}, '${round.starter}', ${roundIndex})">
                                    ${round.topicRevealed ? '정답 숨기기' : '정답 보기'}
                                </button>
                            </div>
                            
                            <div id="topic-${gameIndex}-${roundIndex}" class="${round.topicRevealed ? '' : 'hidden'}">
                                <div class="text-2xl font-bold mb-4 text-center" style="color: #667eea;">
                                    제시어: ${round.topic}
                                </div>
                            </div>
                            
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                ${round.entries.map((entry, entryIndex) => `
                                    <div class="card">
                                        <div class="font-bold mb-2">${entry.player}</div>
                                        ${entry.type === 'draw' 
                                            ? `<img src="${entry.content}" style="width: 100%; border-radius: 8px;">`
                                            : `<p class="text-lg">${entry.content}</p>`
                                        }
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('');
                }).join('')}
            </div>
            
            <div class="game-card">
                <h2 class="game-title">📖 모든 제시어 변천사</h2>
                <p class="mb-6">모든 게임의 라운드를 확인해보세요!</p>
                
                ${games.map((game, gameIndex) => `
                    <div class="mb-6">
                        <h3 class="text-xl font-bold mb-3">게임 #${gameIndex + 1} (${new Date(game.completedAt).toLocaleDateString('ko-KR')})</h3>
                        
                        ${game.rounds.map((round, roundIndex) => `
                            <div class="card mb-4" style="background: linear-gradient(135deg, #fff9c4 0%, #ffccbc 100%);">
                                <div class="flex justify-between items-center mb-4">
                                    <h4 class="text-lg font-bold">${round.starter}의 제시어 #${roundIndex + 1}</h4>
                                    <button class="btn btn-secondary" onclick="toggleTopicAll(${gameIndex}, ${roundIndex})">
                                        정답 보기
                                    </button>
                                </div>
                                
                                <div id="topic-all-${gameIndex}-${roundIndex}" class="hidden">
                                    <div class="text-xl font-bold mb-4 text-center" style="color: #667eea;">
                                        제시어: ${round.topic}
                                    </div>
                                </div>
                                
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    ${round.entries.map((entry, entryIndex) => `
                                        <div class="card" style="background: white;">
                                            <div class="font-bold mb-2">${entry.player}</div>
                                            ${entry.type === 'draw' 
                                                ? `<img src="${entry.content}" style="width: 100%; border-radius: 8px;">`
                                                : `<p class="text-lg">${entry.content}</p>`
                                            }
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function toggleTopic(gameIndex, starter, roundIndex) {
    const games = Storage.getTelestrationGames();
    const game = games[gameIndex];
    const round = game.rounds.find(r => r.starter === starter);
    
    const element = document.getElementById(`topic-${gameIndex}-${roundIndex}`);
    element.classList.toggle('hidden');
}

function toggleTopicAll(gameIndex, roundIndex) {
    const element = document.getElementById(`topic-all-${gameIndex}-${roundIndex}`);
    element.classList.toggle('hidden');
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
                        <strong>누가 더 튼튼하고 안정적으로 높은 구조물을 만들었는가를 겨룹니다!</strong><br>
                        스파게티면과 마시멜로만으로 구조공학자의 마음으로 도전해 보세요 😆
                    </p>
                </div>
                
                <div class="card mb-6" style="background: #e3f2fd;">
                    <h3 class="text-xl font-bold mb-3" style="color: #667eea;">✔ 준비물</h3>
                    <ul class="list-disc list-inside space-y-2">
                        <li>마시멜로 30개</li>
                        <li>스파게티면 50개</li>
                    </ul>
                </div>
                
                <div class="card mb-6" style="background: #fce4ec;">
                    <h3 class="text-xl font-bold mb-3" style="color: #667eea;">✔ 제한 시간</h3>
                    <p class="text-lg">10분 (기본)</p>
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
                
                <div id="marshmallowTimer" class="timer hidden">10:00</div>
                
                <div class="text-center mb-4">
                    <button class="btn btn-success btn-lg" onclick="startMarshmallowTimer()">⏱️ 타이머 시작</button>
                    <button class="btn btn-secondary ml-2" onclick="pauseMarshmallowTimer()">⏸️ 일시정지</button>
                    <button class="btn btn-secondary ml-2" onclick="resetMarshmallowTimer()">🔄 리셋</button>
                </div>
                
                <div class="text-center">
                    <button class="btn btn-primary" onclick="addMarshmallowTime()">⏰ +5분 추가</button>
                </div>
            </div>
        </div>
    `;
}

let marshmallowInterval = null;
let marshmallowTimeLeft = 600; // 10분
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
    marshmallowTimeLeft = 600;
    marshmallowPaused = false;
    const timerEl = document.getElementById('marshmallowTimer');
    timerEl.textContent = '10:00';
    timerEl.classList.remove('warning');
}

function addMarshmallowTime() {
    marshmallowTimeLeft += 300; // 5분 추가
    const minutes = Math.floor(marshmallowTimeLeft / 60);
    const seconds = marshmallowTimeLeft % 60;
    document.getElementById('marshmallowTimer').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    playSound('success');
}

// ==========================================
// 선물교환 페이지 (원형 매칭)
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
                <h2 class="game-title">🎁 선물 교환 매칭</h2>
                <p class="mb-6">A → B → C 방식으로 원형 매칭이 이루어져요!</p>
                
                <div class="mb-6">
                    <h3 class="text-xl font-bold mb-3">참가자 목록</h3>
                    <div id="peopleList" class="space-y-2">
                        ${defaultPeople.map((person, index) => `
                            <div class="flex items-center gap-2">
                                <input type="text" class="input flex-1" value="${person}" id="giftPerson${index}">
                                <button class="btn btn-secondary" onclick="removeGiftPerson(${index})">❌</button>
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn btn-success mt-4" onclick="addGiftPerson()">➕ 참가자 추가</button>
                </div>
                
                <div class="text-center mb-6">
                    <button class="btn btn-primary btn-lg" onclick="createGiftMatching()">🎲 매칭 생성</button>
                </div>
                
                <div id="giftResult" class="hidden">
                    <h3 class="text-xl font-bold mb-4 text-center" style="color: #667eea;">🎉 선물 교환 매칭</h3>
                    <div id="giftMatchingList" class="space-y-3"></div>
                </div>
            </div>
        </div>
    `;
}

let giftPersonCount = 11;

function addGiftPerson() {
    const peopleList = document.getElementById('peopleList');
    const newIndex = giftPersonCount++;
    
    const div = document.createElement('div');
    div.className = 'flex items-center gap-2';
    div.innerHTML = `
        <input type="text" class="input flex-1" value="" id="giftPerson${newIndex}" placeholder="이름을 입력하세요">
        <button class="btn btn-secondary" onclick="removeGiftPerson(${newIndex})">❌</button>
    `;
    
    peopleList.appendChild(div);
}

function removeGiftPerson(index) {
    const input = document.getElementById(`giftPerson${index}`);
    if (input) {
        input.parentElement.remove();
    }
}

function createGiftMatching() {
    const inputs = document.querySelectorAll('#peopleList input');
    const people = Array.from(inputs)
        .map(input => input.value.trim())
        .filter(name => name !== '');
    
    if (people.length < 2) {
        alert('최소 2명 이상이 필요해요!');
        return;
    }
    
    // Fisher-Yates 셔플로 원형 매칭 생성
    const shuffled = [...people];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    const resultDiv = document.getElementById('giftResult');
    const matchingList = document.getElementById('giftMatchingList');
    
    matchingList.innerHTML = shuffled.map((person, index) => {
        const nextPerson = shuffled[(index + 1) % shuffled.length];
        const color = getRandomPastelColor();
        
        return `
            <div class="card" style="background: linear-gradient(135deg, ${color} 0%, white 100%);">
                <div class="text-xl font-bold text-center">
                    ${person} → ${nextPerson}
                </div>
            </div>
        `;
    }).join('');
    
    resultDiv.classList.remove('hidden');
    resultDiv.scrollIntoView({ behavior: 'smooth' });
    playSound('success');
    createConfetti();
}

function getRandomPastelColor() {
    const pastels = ['#ffcdd2', '#f8bbd0', '#e1bee7', '#d1c4e9', '#c5cae9', '#bbdefb', '#b3e5fc', '#b2dfdb', '#c8e6c9', '#fff9c4', '#ffccbc'];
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
// 사진 갤러리 페이지
// ==========================================
function renderGalleryPage() {
    const photos = Storage.getPhotos();
    
    return `
        <div class="nav-bar">
            <div class="nav-title">📷 사진 갤러리</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('hero')">← 돌아가기</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">📷 연말 파티 사진 갤러리</h2>
                <p class="mb-6">역대 모임 사진을 감상하고, 새로운 사진도 업로드해보세요!</p>
                
                <div class="mb-6">
                    <h3 class="text-xl font-bold mb-3">사진 업로드</h3>
                    <input type="file" id="photoUpload" accept="image/*" class="input mb-2">
                    <input type="text" id="photoCaption" class="input mb-2" placeholder="사진 설명을 입력하세요...">
                    <button class="btn btn-primary" onclick="uploadPhoto()">📸 사진 업로드</button>
                </div>
                
                <div class="mb-6">
                    <h3 class="text-xl font-bold mb-3">역대 모임 사진</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        ${renderDefaultPhotos()}
                    </div>
                </div>
                
                ${photos.length > 0 ? `
                    <div class="mb-6">
                        <h3 class="text-xl font-bold mb-3">업로드된 사진 (${photos.length})</h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            ${photos.map((photo, index) => `
                                <div class="card">
                                    <img src="${photo.data}" alt="${photo.caption}" style="width: 100%; border-radius: 8px; margin-bottom: 0.5rem;">
                                    <p class="font-bold">${photo.caption}</p>
                                    <small class="text-gray-500">${new Date(photo.timestamp).toLocaleDateString('ko-KR')}</small>
                                    <button class="btn btn-secondary mt-2 w-full" onclick="deletePhoto(${index})">🗑️ 삭제</button>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

function renderDefaultPhotos() {
    const defaultPhotos = [
        { year: 2020, emoji: '🎈', color: '#ffcdd2' },
        { year: 2021, emoji: '🎊', color: '#f8bbd0' },
        { year: 2022, emoji: '🎉', color: '#e1bee7' },
        { year: 2023, emoji: '🎁', color: '#d1c4e9' }
    ];
    
    return defaultPhotos.map(photo => `
        <div class="card" style="background: ${photo.color};">
            <div class="text-center">
                <div class="text-8xl mb-4">${photo.emoji}</div>
                <div class="text-2xl font-bold">${photo.year}년 파티</div>
                <div class="text-gray-600 mt-2">풍선 앞 단체 사진</div>
            </div>
        </div>
    `).join('');
}

function uploadPhoto() {
    const fileInput = document.getElementById('photoUpload');
    const caption = document.getElementById('photoCaption').value.trim();
    
    if (!fileInput.files || !fileInput.files[0]) {
        alert('사진을 선택해주세요.');
        return;
    }
    
    if (!caption) {
        alert('사진 설명을 입력해주세요.');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const photos = Storage.getPhotos();
        photos.push({
            data: e.target.result,
            caption: caption,
            uploader: AppState.currentUser,
            timestamp: new Date().toISOString()
        });
        Storage.savePhotos(photos);
        
        playSound('success');
        alert('사진이 업로드되었어요! 🎉');
        render('gallery');
    };
    
    reader.readAsDataURL(fileInput.files[0]);
}

function deletePhoto(index) {
    if (confirm('이 사진을 삭제하시겠습니까?')) {
        const photos = Storage.getPhotos();
        photos.splice(index, 1);
        Storage.savePhotos(photos);
        
        playSound('bell');
        render('gallery');
    }
}

// ==========================================
// 페이지 초기화
// ==========================================
function initializePage(page, data) {
    switch (page) {
        case 'telestration-setup':
            playerCount = 1;
            break;
        case 'telestration-play':
            setTimeout(() => {
                const game = Storage.getCurrentGame();
                if (game) {
                    const currentRound = game.rounds[game.currentRound];
                    const isFirstTurn = currentRound.entries.length === 0;
                    const isDrawTurn = isFirstTurn || currentRound.entries.length % 2 === 1;
                    
                    if (isDrawTurn) {
                        initCanvas();
                    }
                }
            }, 100);
            break;
        case 'puzzle':
            setTimeout(() => {
                initPuzzleDragDrop();
            }, 100);
            break;
        case 'gift':
            giftPersonCount = 11;
            break;
    }
}

// ==========================================
// 앱 초기화
// ==========================================
function initApp() {
    createSnowflakes();
    
    document.getElementById('soundToggle').addEventListener('click', () => {
        AppState.soundEnabled = !AppState.soundEnabled;
        document.getElementById('soundToggle').classList.toggle('muted');
    });
    
    const currentUser = Storage.getCurrentUser();
    if (currentUser) {
        AppState.currentUser = currentUser;
        render('hero');
    } else {
        render('login');
    }
}

window.addEventListener('DOMContentLoaded', initApp);
