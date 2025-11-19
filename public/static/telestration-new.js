// ==========================================
// 텔레스트레이션 - 완전 재구현
// 제시어가 플레이어를 순환하는 방식
// ==========================================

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
                    <strong>제시어 → 그림 → 문장 → 그림 → 문장</strong> 순서로 변천되는 재미있는 게임! 😄
                </p>
                
                <div class="card mb-6" style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);">
                    <h3 class="text-lg font-bold mb-2">📋 게임 방식</h3>
                    <ol class="list-decimal list-inside space-y-1 text-sm">
                        <li>방장이 참여자를 선택해요</li>
                        <li>각자 제시어를 직접 입력해요</li>
                        <li>제시어가 다음 사람에게 넘어가요</li>
                        <li>그림이 오면 → 글로 추측</li>
                        <li>글이 오면 → 그림으로 그리기</li>
                        <li>한 바퀴 돌면 변천사 확인!</li>
                    </ol>
                </div>
                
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
    const allUsers = Storage.getUsers();
    
    return `
        <div class="nav-bar">
            <div class="nav-title">📱 게임 설정</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('telestration')">← 취소</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">🎮 참여자 선택</h2>
                <p class="mb-6">
                    등록된 사용자 중 게임에 참여할 사람을 선택해주세요.<br>
                    <small class="text-gray-600">💡 최소 2명 이상 필요해요!</small>
                </p>
                
                <div id="usersList" class="space-y-3 mb-6">
                    ${allUsers.map((user, index) => `
                        <div class="card flex items-center justify-between p-4">
                            <div class="flex items-center gap-3">
                                <div class="text-2xl">👤</div>
                                <div>
                                    <div class="font-bold">${user.name}</div>
                                    <div class="text-sm text-gray-600">${user.birth}</div>
                                </div>
                            </div>
                            <button 
                                class="btn btn-toggle" 
                                id="toggle-${index}"
                                data-username="${user.name}"
                                onclick="togglePlayer(${index}, '${user.name}')"
                                style="background: #ddd; color: #666;">
                                OFF
                            </button>
                        </div>
                    `).join('')}
                </div>
                
                <div class="mb-6">
                    <h3 class="text-xl font-bold mb-3">⏱️ 타이머 설정</h3>
                    <div class="flex gap-4">
                        <label class="flex items-center gap-2">
                            <input type="radio" name="timerDuration" value="30" checked> 30초
                        </label>
                        <label class="flex items-center gap-2">
                            <input type="radio" name="timerDuration" value="60"> 60초
                        </label>
                        <label class="flex items-center gap-2">
                            <input type="radio" name="timerDuration" value="90"> 90초
                        </label>
                    </div>
                </div>
                
                <button class="btn btn-primary btn-lg w-full" onclick="startNewTelestrationGame()">
                    🎯 게임 시작!
                </button>
            </div>
        </div>
    `;
}

let selectedPlayers = new Set();

function togglePlayer(index, username) {
    const button = document.getElementById(`toggle-${index}`);
    
    if (selectedPlayers.has(username)) {
        selectedPlayers.delete(username);
        button.textContent = 'OFF';
        button.style.background = '#ddd';
        button.style.color = '#666';
    } else {
        selectedPlayers.add(username);
        button.textContent = 'ON';
        button.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        button.style.color = 'white';
    }
}

function startNewTelestrationGame() {
    const players = Array.from(selectedPlayers);
    
    if (players.length < 2) {
        alert('최소 2명 이상을 선택해주세요!');
        return;
    }
    
    const timerDuration = parseInt(document.querySelector('input[name="timerDuration"]:checked').value);
    
    // 새로운 게임 구조 - documents 기반
    const game = {
        players: players,
        documents: [],  // 각 플레이어당 1개의 제시어 문서
        currentRound: 0,  // 현재 라운드 (0: 제시어 입력, 1~n: 순환)
        timerDuration: timerDuration,
        startedAt: new Date().toISOString()
    };
    
    // 각 플레이어당 하나의 문서 생성
    players.forEach(player => {
        game.documents.push({
            origin: player,           // 제시어를 만든 사람
            prompt: '',               // 제시어 (비공개)
            promptRevealed: false,    // 정답 공개 여부
            currentHolder: player,    // 현재 문서를 가진 사람
            steps: []                 // 변천 과정
        });
    });
    
    Storage.saveCurrentGame(game);
    selectedPlayers.clear();
    
    render('telestration-input-prompt');
}

// ==========================================
// 제시어 입력 페이지
// ==========================================
function renderTelestrationInputPromptPage() {
    const game = Storage.getCurrentGame();
    if (!game) {
        render('telestration-setup');
        return;
    }
    
    // 현재 사용자의 문서 찾기
    const myDocument = game.documents.find(doc => doc.origin === AppState.currentUser);
    
    if (!myDocument) {
        return `
            <div class="nav-bar">
                <div class="nav-title">📱 제시어 입력</div>
            </div>
            <div class="game-section fade-in">
                <div class="game-card text-center">
                    <h2 class="game-title">❌ 참여자가 아닙니다</h2>
                    <p class="mb-6">이 게임에 참여하지 않았어요.</p>
                    <button class="btn btn-secondary" onclick="render('telestration')">← 돌아가기</button>
                </div>
            </div>
        `;
    }
    
    if (myDocument.prompt) {
        return `
            <div class="nav-bar">
                <div class="nav-title">📱 제시어 입력 완료</div>
            </div>
            <div class="game-section fade-in">
                <div class="game-card text-center">
                    <h2 class="game-title">✅ 제시어 입력 완료!</h2>
                    <p class="mb-6">
                        당신의 제시어가 저장되었어요.<br>
                        다른 참여자들이 모두 입력할 때까지 기다려주세요!
                    </p>
                    <button class="btn btn-success" onclick="checkAllPromptsReady()">
                        🔄 모두 완료했는지 확인
                    </button>
                    <button class="btn btn-secondary ml-2" onclick="render('telestration')">
                        ← 나가기
                    </button>
                </div>
            </div>
        `;
    }
    
    return `
        <div class="nav-bar">
            <div class="nav-title">📱 제시어 입력</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="confirmQuitGame()">게임 종료</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">✍️ ${AppState.currentUser}님의 제시어를 입력하세요</h2>
                <p class="mb-6">
                    이 제시어가 모든 참여자를 한 바퀴 돌며 변천돼요!<br>
                    <small class="text-gray-600">💡 너무 어렵거나 쉽지 않게, 적당히 재미있는 제시어를 만들어보세요!</small>
                </p>
                
                <div class="card mb-6" style="background: linear-gradient(135deg, #fff9c4 0%, #ffccbc 100%);">
                    <h3 class="text-lg font-bold mb-3">📝 제시어 예시</h3>
                    <div class="grid grid-cols-2 gap-2 text-sm">
                        <div>• 눈사람 가족</div>
                        <div>• 라면 끓이는 산타</div>
                        <div>• 침대에 누운 루돌프</div>
                        <div>• 써클 진행 중</div>
                        <div>• 선물 포장하는 엘프</div>
                        <div>• 스키 타는 펭귄</div>
                    </div>
                </div>
                
                <div class="form-group mb-6">
                    <label class="form-label text-xl">🎯 제시어</label>
                    <input 
                        type="text" 
                        id="promptInput" 
                        class="input text-lg" 
                        placeholder="제시어를 입력하세요..."
                        maxlength="50">
                    <small class="text-gray-500">최대 50자</small>
                </div>
                
                <button class="btn btn-primary btn-lg w-full" onclick="submitPrompt()">
                    ✅ 제시어 제출
                </button>
            </div>
        </div>
    `;
}

function submitPrompt() {
    const promptInput = document.getElementById('promptInput');
    const prompt = promptInput.value.trim();
    
    if (!prompt) {
        alert('제시어를 입력해주세요!');
        return;
    }
    
    if (prompt.length < 2) {
        alert('제시어는 최소 2글자 이상이어야 해요!');
        return;
    }
    
    const game = Storage.getCurrentGame();
    const myDocument = game.documents.find(doc => doc.origin === AppState.currentUser);
    
    if (myDocument) {
        myDocument.prompt = prompt;
        Storage.saveCurrentGame(game);
        playSound('success');
        render('telestration-input-prompt');
    }
}

function checkAllPromptsReady() {
    const game = Storage.getCurrentGame();
    const allReady = game.documents.every(doc => doc.prompt !== '');
    
    if (allReady) {
        alert('모두 완료되었어요! 이제 첫 번째 라운드를 시작할 수 있어요! 🎉');
        // 문서 순환 시작 - 각 문서를 다음 사람에게 전달
        game.documents.forEach((doc, index) => {
            const currentIndex = game.players.indexOf(doc.currentHolder);
            const nextIndex = (currentIndex + 1) % game.players.length;
            doc.currentHolder = game.players[nextIndex];
        });
        game.currentRound = 1;
        Storage.saveCurrentGame(game);
        render('telestration-play');
    } else {
        const notReady = game.documents.filter(doc => !doc.prompt).map(doc => doc.origin);
        alert(`아직 제시어를 입력하지 않은 사람:\n${notReady.join(', ')}`);
    }
}

// ==========================================
// 게임 플레이 페이지
// ==========================================
function renderTelestrationPlayPage() {
    const game = Storage.getCurrentGame();
    if (!game) {
        render('telestration-setup');
        return;
    }
    
    // 현재 사용자가 가진 문서 찾기
    const myDocument = game.documents.find(doc => doc.currentHolder === AppState.currentUser);
    
    if (!myDocument) {
        return `
            <div class="nav-bar">
                <div class="nav-title">📱 텔레스트레이션</div>
            </div>
            <div class="game-section fade-in">
                <div class="game-card text-center">
                    <h2 class="game-title">⏳ 대기 중...</h2>
                    <p class="mb-6">현재 차례가 아니에요. 다른 참여자들을 기다려주세요!</p>
                    <button class="btn btn-secondary" onclick="render('telestration')">← 나가기</button>
                </div>
            </div>
        `;
    }
    
    // 현재 문서의 마지막 단계 확인
    const lastStep = myDocument.steps[myDocument.steps.length - 1];
    const isFirstTurn = myDocument.steps.length === 0;
    
    // 첫 턴이면 무조건 그림
    // 아니면 마지막이 'draw'면 'text', 'text'면 'draw'
    const currentType = isFirstTurn ? 'draw' : (lastStep.type === 'draw' ? 'text' : 'draw');
    
    // 이미 이번 라운드에 제출했는지 확인
    const alreadySubmitted = myDocument.steps.some(
        step => step.user === AppState.currentUser && step.round === game.currentRound
    );
    
    if (alreadySubmitted) {
        return `
            <div class="nav-bar">
                <div class="nav-title">📱 제출 완료</div>
            </div>
            <div class="game-section fade-in">
                <div class="game-card text-center">
                    <h2 class="game-title">✅ 제출 완료!</h2>
                    <p class="mb-6">
                        이번 라운드에 이미 제출했어요.<br>
                        다른 참여자들이 완료할 때까지 기다려주세요!
                    </p>
                    <button class="btn btn-success" onclick="checkRoundComplete()">
                        🔄 다음 라운드 확인
                    </button>
                    <button class="btn btn-secondary ml-2" onclick="render('telestration')">
                        ← 나가기
                    </button>
                </div>
            </div>
        `;
    }
    
    if (currentType === 'draw') {
        return renderDrawTurn(myDocument, lastStep, game);
    } else {
        return renderTextTurn(myDocument, lastStep, game);
    }
}

function renderDrawTurn(document, lastStep, game) {
    const previousContent = lastStep ? lastStep.data : `제시어: ${document.prompt}`;
    const showPrompt = !lastStep;  // 첫 턴이면 제시어 보여주기
    
    return `
        <div class="nav-bar">
            <div class="nav-title">🎨 그림 그리기</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="confirmQuitGame()">게임 종료</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <div class="mb-6 text-center">
                    <div class="text-2xl font-bold mb-2" style="color: #667eea;">
                        ${AppState.currentUser}님의 차례 - 그림 그리기
                    </div>
                    <div class="text-gray-600">
                        라운드 ${game.currentRound} / ${game.players.length}
                    </div>
                </div>
                
                ${showPrompt ? `
                    <div class="card mb-6" style="background: linear-gradient(135deg, #fff9c4 0%, #ffccbc 100%);">
                        <h3 class="text-xl font-bold mb-2">📝 제시어</h3>
                        <p class="text-2xl font-bold">${document.prompt}</p>
                        <p class="text-sm text-gray-600 mt-2">이 제시어를 그림으로 표현해주세요!</p>
                    </div>
                ` : `
                    <div class="card mb-6" style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);">
                        <h3 class="text-xl font-bold mb-2">💬 이전 문장</h3>
                        <p class="text-xl">"${previousContent}"</p>
                        <p class="text-sm text-gray-600 mt-2">이 문장을 그림으로 그려주세요!</p>
                    </div>
                `}
                
                <div class="canvas-container">
                    <canvas id="drawCanvas" width="600" height="400"></canvas>
                    <div class="canvas-tools">
                        <button class="color-btn active" style="background: #000;" onclick="setDrawColor('#000')"></button>
                        <button class="color-btn" style="background: #f44336;" onclick="setDrawColor('#f44336')"></button>
                        <button class="color-btn" style="background: #4caf50;" onclick="setDrawColor('#4caf50')"></button>
                        <button class="color-btn" style="background: #2196f3;" onclick="setDrawColor('#2196f3')"></button>
                        <button class="color-btn" style="background: #ff9800;" onclick="setDrawColor('#ff9800')"></button>
                        <button class="btn btn-secondary" onclick="setDrawEraser()">🧹 지우개</button>
                        <button class="btn btn-secondary" onclick="clearDrawCanvas()">🗑️ 전체 삭제</button>
                    </div>
                </div>
                
                <div id="timer" class="timer hidden">00</div>
                
                <div class="text-center mt-4">
                    <button class="btn btn-success" onclick="startDrawTimer()">⏱️ 타이머 시작</button>
                    <button class="btn btn-primary ml-2" onclick="submitDrawing()">✅ 그림 제출</button>
                </div>
            </div>
        </div>
    `;
}

function renderTextTurn(document, lastStep, game) {
    const previousImage = lastStep.data;
    
    return `
        <div class="nav-bar">
            <div class="nav-title">✍️ 문장 작성</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="confirmQuitGame()">게임 종료</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <div class="mb-6 text-center">
                    <div class="text-2xl font-bold mb-2" style="color: #667eea;">
                        ${AppState.currentUser}님의 차례 - 문장 작성
                    </div>
                    <div class="text-gray-600">
                        라운드 ${game.currentRound} / ${game.players.length}
                    </div>
                </div>
                
                <div class="card mb-6 text-center">
                    <h3 class="text-xl font-bold mb-3">🎨 이전 그림</h3>
                    <img src="${previousImage}" style="max-width: 100%; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                    <p class="text-sm text-gray-600 mt-3">이 그림이 무엇인지 추측해서 문장으로 작성해주세요!</p>
                </div>
                
                <div class="form-group mb-6">
                    <label class="form-label text-xl">💬 이게 무엇일까요?</label>
                    <textarea 
                        id="textInput" 
                        class="input text-lg" 
                        rows="3" 
                        placeholder="그림을 보고 추측한 내용을 적어주세요..."
                        maxlength="100"></textarea>
                    <small class="text-gray-500">최대 100자</small>
                </div>
                
                <div id="timer" class="timer hidden">00</div>
                
                <div class="text-center mt-4">
                    <button class="btn btn-success" onclick="startDrawTimer()">⏱️ 타이머 시작</button>
                    <button class="btn btn-primary ml-2" onclick="submitText()">✅ 문장 제출</button>
                </div>
            </div>
        </div>
    `;
}

// ==========================================
// Canvas 그리기 함수들
// ==========================================
let drawCanvas = null;
let drawCtx = null;
let isDrawing = false;
let currentDrawColor = '#000';
let drawTimerInterval = null;

function initDrawCanvas() {
    drawCanvas = document.getElementById('drawCanvas');
    if (!drawCanvas) return;
    
    drawCtx = drawCanvas.getContext('2d');
    drawCtx.lineWidth = 3;
    drawCtx.lineCap = 'round';
    drawCtx.strokeStyle = currentDrawColor;
    drawCtx.fillStyle = 'white';
    drawCtx.fillRect(0, 0, drawCanvas.width, drawCanvas.height);
    
    drawCanvas.addEventListener('mousedown', startDrawing);
    drawCanvas.addEventListener('mousemove', drawOnCanvas);
    drawCanvas.addEventListener('mouseup', stopDrawing);
    drawCanvas.addEventListener('mouseout', stopDrawing);
    
    drawCanvas.addEventListener('touchstart', handleDrawTouchStart);
    drawCanvas.addEventListener('touchmove', handleDrawTouchMove);
    drawCanvas.addEventListener('touchend', stopDrawing);
}

function startDrawing(e) {
    isDrawing = true;
    const rect = drawCanvas.getBoundingClientRect();
    const scaleX = drawCanvas.width / rect.width;
    const scaleY = drawCanvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    drawCtx.beginPath();
    drawCtx.moveTo(x, y);
}

function drawOnCanvas(e) {
    if (!isDrawing) return;
    const rect = drawCanvas.getBoundingClientRect();
    const scaleX = drawCanvas.width / rect.width;
    const scaleY = drawCanvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    drawCtx.lineTo(x, y);
    drawCtx.stroke();
}

function stopDrawing() {
    isDrawing = false;
}

function handleDrawTouchStart(e) {
    e.preventDefault();
    isDrawing = true;
    const rect = drawCanvas.getBoundingClientRect();
    const touch = e.touches[0];
    const scaleX = drawCanvas.width / rect.width;
    const scaleY = drawCanvas.height / rect.height;
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;
    drawCtx.beginPath();
    drawCtx.moveTo(x, y);
}

function handleDrawTouchMove(e) {
    e.preventDefault();
    if (!isDrawing) return;
    const rect = drawCanvas.getBoundingClientRect();
    const touch = e.touches[0];
    const scaleX = drawCanvas.width / rect.width;
    const scaleY = drawCanvas.height / rect.height;
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;
    drawCtx.lineTo(x, y);
    drawCtx.stroke();
}

function setDrawColor(color) {
    currentDrawColor = color;
    drawCtx.strokeStyle = color;
    drawCtx.lineWidth = 3;
    
    document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function setDrawEraser() {
    drawCtx.strokeStyle = '#fff';
    drawCtx.lineWidth = 20;
}

function clearDrawCanvas() {
    drawCtx.fillStyle = 'white';
    drawCtx.fillRect(0, 0, drawCanvas.width, drawCanvas.height);
}

function startDrawTimer() {
    const game = Storage.getCurrentGame();
    const timerEl = document.getElementById('timer');
    let timeLeft = game.timerDuration;
    
    timerEl.classList.remove('hidden');
    timerEl.textContent = timeLeft;
    timerEl.classList.remove('warning');
    
    if (drawTimerInterval) clearInterval(drawTimerInterval);
    
    drawTimerInterval = setInterval(() => {
        timeLeft--;
        timerEl.textContent = timeLeft;
        
        if (timeLeft <= 10) {
            timerEl.classList.add('warning');
        }
        
        if (timeLeft <= 0) {
            clearInterval(drawTimerInterval);
            playSound('success');
            alert('⏰ 시간이 끝났어요!');
        }
    }, 1000);
}

function submitDrawing() {
    if (!drawCanvas) {
        alert('그림을 그려주세요!');
        return;
    }
    
    const game = Storage.getCurrentGame();
    const myDocument = game.documents.find(doc => doc.currentHolder === AppState.currentUser);
    
    if (!myDocument) return;
    
    const imageData = drawCanvas.toDataURL();
    
    myDocument.steps.push({
        user: AppState.currentUser,
        type: 'draw',
        data: imageData,
        round: game.currentRound,
        timestamp: new Date().toISOString()
    });
    
    if (drawTimerInterval) clearInterval(drawTimerInterval);
    
    Storage.saveCurrentGame(game);
    playSound('success');
    alert('그림이 제출되었어요! ✨');
    render('telestration-play');
}

function submitText() {
    const textInput = document.getElementById('textInput');
    const text = textInput.value.trim();
    
    if (!text) {
        alert('문장을 입력해주세요!');
        return;
    }
    
    if (text.length < 2) {
        alert('최소 2글자 이상 입력해주세요!');
        return;
    }
    
    const game = Storage.getCurrentGame();
    const myDocument = game.documents.find(doc => doc.currentHolder === AppState.currentUser);
    
    if (!myDocument) return;
    
    myDocument.steps.push({
        user: AppState.currentUser,
        type: 'text',
        data: text,
        round: game.currentRound,
        timestamp: new Date().toISOString()
    });
    
    if (drawTimerInterval) clearInterval(drawTimerInterval);
    
    Storage.saveCurrentGame(game);
    playSound('success');
    alert('문장이 제출되었어요! ✨');
    render('telestration-play');
}

function checkRoundComplete() {
    const game = Storage.getCurrentGame();
    
    // 모든 문서가 이번 라운드에 제출했는지 확인
    const allComplete = game.documents.every(doc => 
        doc.steps.some(step => step.round === game.currentRound)
    );
    
    if (allComplete) {
        // 게임 종료 조건: 모든 문서가 원래 주인에게 돌아왔을 때
        const gameComplete = game.currentRound >= game.players.length;
        
        if (gameComplete) {
            finishTelestrationGame(game);
        } else {
            // 다음 라운드로
            game.documents.forEach(doc => {
                const currentIndex = game.players.indexOf(doc.currentHolder);
                const nextIndex = (currentIndex + 1) % game.players.length;
                doc.currentHolder = game.players[nextIndex];
            });
            game.currentRound++;
            Storage.saveCurrentGame(game);
            
            alert(`✅ 라운드 ${game.currentRound - 1} 완료! 다음 라운드를 시작해요!`);
            render('telestration-play');
        }
    } else {
        alert('아직 모든 참여자가 제출하지 않았어요. 조금만 더 기다려주세요!');
    }
}

function finishTelestrationGame(game) {
    const games = Storage.getTelestrationGames();
    game.completedAt = new Date().toISOString();
    games.push(game);
    Storage.saveTelestrationGames(games);
    Storage.clearCurrentGame();
    
    playSound('success');
    createConfetti();
    alert('🎉 게임이 완료되었어요! 변천사를 확인해보세요!');
    render('telestration-history');
}

function confirmQuitGame() {
    if (confirm('정말 게임을 종료하시겠습니까? 진행 중인 게임은 저장되지 않습니다.')) {
        Storage.clearCurrentGame();
        render('telestration');
    }
}

// ==========================================
// 변천사 보기 페이지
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
                    <h2 class="game-title">📚 아직 완료된 게임이 없어요</h2>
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
                <p class="mb-6">내가 만든 제시어가 어떻게 변천되었는지 확인해보세요!</p>
                
                ${games.map((game, gameIndex) => {
                    const myDocuments = game.documents.filter(doc => doc.origin === AppState.currentUser);
                    if (myDocuments.length === 0) return '';
                    
                    return myDocuments.map((doc, docIndex) => `
                        <div class="card mb-6" style="background: linear-gradient(135deg, #e3f2fd 0%, #fce4ec 100%);">
                            <div class="flex justify-between items-center mb-4">
                                <h3 class="text-xl font-bold">내 제시어 (${new Date(game.completedAt).toLocaleDateString('ko-KR')})</h3>
                                <button class="btn btn-secondary" onclick="togglePromptReveal(${gameIndex}, ${docIndex})">
                                    <span id="reveal-btn-${gameIndex}-${docIndex}">정답 보기</span>
                                </button>
                            </div>
                            
                            <div id="prompt-${gameIndex}-${docIndex}" class="hidden mb-4">
                                <div class="card" style="background: linear-gradient(135deg, #fff9c4 0%, #ffccbc 100%);">
                                    <div class="text-2xl font-bold text-center">
                                        🎯 제시어: ${doc.prompt}
                                    </div>
                                </div>
                            </div>
                            
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                ${doc.steps.map((step, stepIndex) => `
                                    <div class="card" style="background: white;">
                                        <div class="flex items-center justify-between mb-2">
                                            <span class="font-bold">${step.user}</span>
                                            <span class="text-sm text-gray-500">${step.type === 'draw' ? '🎨 그림' : '💬 문장'}</span>
                                        </div>
                                        ${step.type === 'draw' 
                                            ? `<img src="${step.data}" style="width: 100%; border-radius: 8px;">`
                                            : `<p class="text-lg">"${step.data}"</p>`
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
                <p class="mb-6">모든 게임의 변천사를 확인해보세요!</p>
                
                ${games.map((game, gameIndex) => `
                    <div class="mb-6">
                        <h3 class="text-xl font-bold mb-3">
                            게임 #${gameIndex + 1} (${new Date(game.completedAt).toLocaleString('ko-KR')})
                        </h3>
                        
                        ${game.documents.map((doc, docIndex) => `
                            <div class="card mb-4" style="background: linear-gradient(135deg, #f3e5f5 0%, #fff9c4 100%);">
                                <div class="flex justify-between items-center mb-4">
                                    <h4 class="text-lg font-bold">${doc.origin}님의 제시어</h4>
                                    <button class="btn btn-secondary" onclick="togglePromptRevealAll(${gameIndex}, ${docIndex})">
                                        <span id="reveal-all-btn-${gameIndex}-${docIndex}">정답 보기</span>
                                    </button>
                                </div>
                                
                                <div id="prompt-all-${gameIndex}-${docIndex}" class="hidden mb-4">
                                    <div class="card" style="background: linear-gradient(135deg, #ffccbc 0%, #fff9c4 100%);">
                                        <div class="text-xl font-bold text-center">
                                            🎯 제시어: ${doc.prompt}
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    ${doc.steps.map((step, stepIndex) => `
                                        <div class="card" style="background: white;">
                                            <div class="flex items-center justify-between mb-2">
                                                <span class="font-bold">${step.user}</span>
                                                <span class="text-sm text-gray-500">${step.type === 'draw' ? '🎨 그림' : '💬 문장'}</span>
                                            </div>
                                            ${step.type === 'draw' 
                                                ? `<img src="${step.data}" style="width: 100%; border-radius: 8px;">`
                                                : `<p class="text-lg">"${step.data}"</p>`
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

function togglePromptReveal(gameIndex, docIndex) {
    const promptEl = document.getElementById(`prompt-${gameIndex}-${docIndex}`);
    const btnEl = document.getElementById(`reveal-btn-${gameIndex}-${docIndex}`);
    
    if (promptEl.classList.contains('hidden')) {
        promptEl.classList.remove('hidden');
        btnEl.textContent = '정답 숨기기';
    } else {
        promptEl.classList.add('hidden');
        btnEl.textContent = '정답 보기';
    }
}

function togglePromptRevealAll(gameIndex, docIndex) {
    const promptEl = document.getElementById(`prompt-all-${gameIndex}-${docIndex}`);
    const btnEl = document.getElementById(`reveal-all-btn-${gameIndex}-${docIndex}`);
    
    if (promptEl.classList.contains('hidden')) {
        promptEl.classList.remove('hidden');
        btnEl.textContent = '정답 숨기기';
    } else {
        promptEl.classList.add('hidden');
        btnEl.textContent = '정답 보기';
    }
}
