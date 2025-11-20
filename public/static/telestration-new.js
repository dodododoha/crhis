// ==========================================
// 텔레스트레이션 게임 - 실시간 멀티플레이
// ==========================================

// 게임 상태 관리
let telestrationPollInterval = null;

// ==========================================
// 텔레스트레이션 메인 페이지
// ==========================================
function renderTelestrationPage() {
    return `
        <div class="nav-bar">
            <div class="nav-title">📱 텔레스트레이션 게임</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('hero')">← 돌아가기</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">🎨 텔레스트레이션 게임</h2>
                <p class="mb-6">
                    친구들과 함께 그림과 글을 번갈아가며 만드는 재미있는 게임이에요!<br>
                    제시어가 어떻게 변형되는지 확인해보세요! 😄
                </p>
                
                <div class="card mb-6" style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);">
                    <h3 class="text-lg font-bold mb-3">📋 게임 룰</h3>
                    <ol class="list-decimal list-inside space-y-2 text-sm">
                        <li><strong>제시어 선택:</strong> 각자 하나씩 제시어를 입력해요</li>
                        <li><strong>그림 그리기:</strong> 제시어를 보고 그림을 그려요</li>
                        <li><strong>글 작성:</strong> 그림을 보고 무엇인지 추측해서 글로 적어요</li>
                        <li><strong>반복:</strong> 그림 → 글 → 그림 → 글 순서로 계속 진행돼요</li>
                        <li><strong>결과 확인:</strong> 모든 참여자가 한 바퀴 돌면 변천사를 확인할 수 있어요!</li>
                    </ol>
                    <p class="mt-3 text-xs text-gray-600">
                        💡 각 턴마다 제한 시간이 있어요. 시간 내에 완료해주세요!
                    </p>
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
    const currentUser = AppState.currentUser;
    const isHost = currentUser === '강예은' || currentUser === '예은';
    
    return `
        <div class="nav-bar">
            <div class="nav-title">📱 게임 설정</div>
            <div class="nav-buttons">
                <button class="btn btn-secondary" onclick="render('telestration')">← 취소</button>
            </div>
        </div>
        
        <div class="game-section fade-in">
            <div class="game-card">
                <h2 class="game-title">🎮 참여자 선택 및 순서 설정</h2>
                ${isHost ? `
                    <div class="card mb-4" style="background: linear-gradient(135deg, #fff9c4 0%, #ffccbc 100%);">
                        <p class="text-sm font-bold">👑 방장 권한: 참여자 ON/OFF를 제어할 수 있어요</p>
                    </div>
                ` : ''}
                <p class="mb-6">
                    ${isHost ? '게임에 참여할 사람을 선택하고,' : '게임에 참여할 사람을 확인하고,'}<br>
                    <strong>드래그 앤 드롭으로 순서를 정해주세요!</strong><br>
                    <small class="text-gray-600">💡 최소 2명 이상 필요해요!</small>
                </p>
                
                <div class="mb-6">
                    <h3 class="text-lg font-bold mb-3">1️⃣ 참여자 선택</h3>
                    <div id="usersList" class="space-y-3 mb-6">
                        ${allUsers.map((user, index) => {
                            const isOnline = user.name === currentUser; // 간단히 현재 로그인한 사용자만 온라인으로 표시
                            return `
                                <div class="card flex items-center justify-between p-4 ${!isOnline ? 'opacity-60' : ''}">
                                    <div class="flex items-center gap-3">
                                        <div class="text-2xl">${isOnline ? '🟢' : '⚪'} 👤</div>
                                        <div>
                                            <div class="font-bold">${user.name}${isOnline ? ' (나)' : ''}</div>
                                            <div class="text-sm text-gray-600">${isOnline ? '온라인' : '오프라인'}</div>
                                        </div>
                                    </div>
                                    ${isHost ? `
                                        <button 
                                            class="btn btn-toggle" 
                                            id="toggle-${index}"
                                            data-username="${user.name}"
                                            onclick="togglePlayer(${index}, '${user.name}', ${isOnline})"
                                            style="background: #ddd; color: #666;"
                                            ${!isOnline ? 'disabled title="로그인한 사용자만 ON 할 수 있어요"' : ''}>
                                            OFF
                                        </button>
                                    ` : `
                                        <span class="text-sm text-gray-500">${isOnline ? '참여 중' : '대기 중'}</span>
                                    `}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                
                <div class="mb-6">
                    <h3 class="text-lg font-bold mb-3">2️⃣ 참여자 순서 정하기</h3>
                    <p class="text-sm text-gray-600 mb-3">아래에서 선택한 참여자들을 드래그해서 순서를 정해주세요!</p>
                    <div id="playerOrderList" class="space-y-2 min-h-[100px] p-4 border-2 border-dashed border-gray-300 rounded-lg">
                        <p class="text-center text-gray-400">참여자를 선택하면 여기에 표시됩니다</p>
                    </div>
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
let playerOrder = [];
let playerActiveStatus = {}; // { username: isActive }

function togglePlayer(index, username, isOnline) {
    if (!isOnline) {
        alert('로그인한 사용자만 ON 할 수 있어요!');
        return;
    }
    
    const button = document.getElementById(`toggle-${index}`);
    const orderList = document.getElementById('playerOrderList');
    
    if (selectedPlayers.has(username)) {
        selectedPlayers.delete(username);
        playerActiveStatus[username] = false;
        button.textContent = 'OFF';
        button.style.background = '#ddd';
        button.style.color = '#666';
        
        // 순서 리스트에서 제거
        playerOrder = playerOrder.filter(p => p !== username);
        updatePlayerOrderList();
    } else {
        selectedPlayers.add(username);
        playerActiveStatus[username] = true;
        button.textContent = 'ON';
        button.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        button.style.color = 'white';
        
        // 순서 리스트에 추가
        playerOrder.push(username);
        updatePlayerOrderList();
    }
}

function updatePlayerOrderList() {
    const orderList = document.getElementById('playerOrderList');
    
    if (playerOrder.length === 0) {
        orderList.innerHTML = '<p class="text-center text-gray-400">참여자를 선택하면 여기에 표시됩니다</p>';
        return;
    }
    
    orderList.innerHTML = playerOrder.map((player, index) => `
        <div class="player-order-item card p-3 flex items-center justify-between cursor-move" 
             draggable="true" 
             data-index="${index}"
             data-player="${player}"
             ondragstart="handlePlayerDragStart(event)"
             ondragover="handlePlayerDragOver(event)"
             ondrop="handlePlayerDrop(event)"
             ondragend="handlePlayerDragEnd(event)">
            <div class="flex items-center gap-3">
                <div class="text-xl">${index + 1}.</div>
                <div class="font-bold">${player}</div>
            </div>
            <button class="btn btn-sm" onclick="removeFromOrder('${player}')" style="background: #f44336; color: white; padding: 4px 12px;">✕</button>
        </div>
    `).join('');
}

let draggedPlayerIndex = null;

function handlePlayerDragStart(e) {
    draggedPlayerIndex = parseInt(e.target.dataset.index);
    e.target.style.opacity = '0.5';
}

function handlePlayerDragOver(e) {
    e.preventDefault();
    e.target.closest('.player-order-item')?.classList.add('drag-over');
}

function handlePlayerDrop(e) {
    e.preventDefault();
    const targetItem = e.target.closest('.player-order-item');
    if (!targetItem) return;
    
    const targetIndex = parseInt(targetItem.dataset.index);
    
    if (draggedPlayerIndex !== null && draggedPlayerIndex !== targetIndex) {
        // 배열 순서 변경
        const [removed] = playerOrder.splice(draggedPlayerIndex, 1);
        playerOrder.splice(targetIndex, 0, removed);
        updatePlayerOrderList();
    }
    
    document.querySelectorAll('.player-order-item').forEach(item => {
        item.classList.remove('drag-over');
    });
}

function handlePlayerDragEnd(e) {
    e.target.style.opacity = '1';
    document.querySelectorAll('.player-order-item').forEach(item => {
        item.classList.remove('drag-over');
    });
    draggedPlayerIndex = null;
}

function removeFromOrder(player) {
    playerOrder = playerOrder.filter(p => p !== player);
    selectedPlayers.delete(player);
    
    // 토글 버튼도 업데이트
    const allUsers = Storage.getUsers();
    allUsers.forEach((user, index) => {
        if (user.name === player) {
            const button = document.getElementById(`toggle-${index}`);
            if (button) {
                button.textContent = 'OFF';
                button.style.background = '#ddd';
                button.style.color = '#666';
            }
        }
    });
    
    updatePlayerOrderList();
}

function startNewTelestrationGame() {
    if (playerOrder.length < 2) {
        alert('최소 2명 이상을 선택하고 순서를 정해주세요!');
        return;
    }
    
    const timerDuration = parseInt(document.querySelector('input[name="timerDuration"]:checked').value);
    const currentUser = AppState.currentUser;
    const isHost = currentUser === '강예은' || currentUser === '예은';
    
    // 플레이어 정보 생성
    const players = playerOrder.map((name, index) => ({
        id: `player_${index}`,
        name: name,
        isOnline: name === currentUser, // 간단히 현재 로그인한 사용자만 온라인
        isActive: playerActiveStatus[name] || false
    }));
    
    // 활성화된 플레이어만 필터링
    const activePlayers = players.filter(p => p.isActive);
    const activePlayerNames = activePlayers.map(p => p.name);
    
    if (activePlayerNames.length < 2) {
        alert('최소 2명 이상의 활성화된 참여자가 필요해요!');
        return;
    }
    
    // 게임 구조 생성
    const game = {
        id: `game_${Date.now()}`,
        playerOrder: activePlayerNames,  // 활성화된 플레이어 순서
        players: activePlayers,
        promptChains: [],  // PromptChain 배열
        currentTurnIndex: 0,
        totalTurns: 0,  // 나중에 계산
        status: 'waiting',  // 'waiting' | 'playing' | 'finished'
        turnTimeLimitSec: timerDuration,
        startedAt: new Date().toISOString(),
        host: isHost ? currentUser : null
    };
    
    // 각 활성 플레이어당 하나의 PromptChain 생성
    activePlayerNames.forEach((playerName, index) => {
        game.promptChains.push({
            id: `chain_${index}`,
            ownerPlayerId: playerName,
            promptText: '',  // 나중에 입력
            steps: []
        });
    });
    
    // 총 턴 수 계산: 각 체인당 (플레이어 수 * 2 - 1) 턴
    // 예: 4명이면 각 체인당 7턴 (그림4 + 글3)
    game.totalTurns = activePlayerNames.length * (activePlayerNames.length * 2 - 1);
    
    Storage.saveCurrentGame(game);
    selectedPlayers.clear();
    playerOrder = [];
    playerActiveStatus = {};
    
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
    
    // 현재 사용자의 체인 찾기
    const myChain = game.promptChains.find(chain => chain.ownerPlayerId === AppState.currentUser);
    
    if (!myChain) {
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
    
    if (myChain.promptText) {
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
    const myChain = game.promptChains.find(chain => chain.ownerPlayerId === AppState.currentUser);
    
    if (myChain) {
        myChain.promptText = prompt;
        Storage.saveCurrentGame(game);
        playSound('success');
        render('telestration-input-prompt');
    }
}

function checkAllPromptsReady() {
    const game = Storage.getCurrentGame();
    const allReady = game.promptChains.every(chain => chain.promptText !== '');
    
    if (allReady) {
        alert('모두 완료되었어요! 이제 게임을 시작할 수 있어요! 🎉');
        // 게임 시작
        game.status = 'playing';
        game.currentTurnIndex = 0;
        Storage.saveCurrentGame(game);
        
        // 폴링 시작
        startTelestrationPolling();
        
        render('telestration-play');
    } else {
        const notReady = game.promptChains.filter(chain => !chain.promptText).map(chain => chain.ownerPlayerId);
        alert(`아직 제시어를 입력하지 않은 사람:\n${notReady.join(', ')}`);
    }
}

// ==========================================
// 턴 계산 유틸리티 함수
// ==========================================
function calculateCurrentTurn(game) {
    if (game.status !== 'playing' || game.currentTurnIndex >= game.totalTurns) {
        return null;
    }
    
    const numPlayers = game.playerOrder.length;
    const turnsPerChain = numPlayers * 2 - 1; // 각 체인당 턴 수
    
    // 현재 턴이 어느 체인의 몇 번째 턴인지 계산
    const chainIndex = Math.floor(game.currentTurnIndex / turnsPerChain);
    const turnInChain = game.currentTurnIndex % turnsPerChain;
    
    const chain = game.promptChains[chainIndex];
    if (!chain) return null;
    
    // 체인 내에서 몇 번째 플레이어 차례인지 계산
    const playerIndexInChain = Math.floor(turnInChain / 2);
    const mode = turnInChain % 2 === 0 ? 'draw' : 'guess';
    
    // 플레이어 순서에 따라 현재 플레이어 결정
    const currentPlayerIndex = (chainIndex + playerIndexInChain) % numPlayers;
    const currentPlayer = game.playerOrder[currentPlayerIndex];
    
    // 이전 단계 찾기
    const lastStep = chain.steps.length > 0 ? chain.steps[chain.steps.length - 1] : null;
    
    return {
        chainIndex,
        chain,
        mode,
        currentPlayer,
        stepIndex: chain.steps.length,
        lastStep
    };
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
    
    if (game.status === 'waiting') {
        return `
            <div class="nav-bar">
                <div class="nav-title">📱 텔레스트레이션</div>
            </div>
            <div class="game-section fade-in">
                <div class="game-card text-center">
                    <h2 class="game-title">⏳ 대기 중...</h2>
                    <p class="mb-6">모든 참여자가 제시어를 입력할 때까지 기다려주세요!</p>
                    <button class="btn btn-success" onclick="checkAllPromptsReady()">
                        🔄 제시어 입력 확인
                    </button>
                    <button class="btn btn-secondary ml-2" onclick="render('telestration')">
                        ← 나가기
                    </button>
                </div>
            </div>
        `;
    }
    
    if (game.status === 'finished') {
        finishTelestrationGame(game);
        return '';
    }
    
    const turnInfo = calculateCurrentTurn(game);
    
    if (!turnInfo) {
        return `
            <div class="nav-bar">
                <div class="nav-title">📱 텔레스트레이션</div>
            </div>
            <div class="game-section fade-in">
                <div class="game-card text-center">
                    <h2 class="game-title">🎉 게임 완료!</h2>
                    <p class="mb-6">모든 턴이 완료되었어요!</p>
                    <button class="btn btn-primary" onclick="render('telestration-history')">
                        📚 변천사 보기
                    </button>
                </div>
            </div>
        `;
    }
    
    // 현재 사용자의 차례인지 확인
    if (turnInfo.currentPlayer !== AppState.currentUser) {
        return `
            <div class="nav-bar">
                <div class="nav-title">📱 텔레스트레이션</div>
            </div>
            <div class="game-section fade-in">
                <div class="game-card text-center">
                    <h2 class="game-title">⏳ 대기 중...</h2>
                    <p class="mb-6">
                        현재 <strong>${turnInfo.currentPlayer}</strong>님의 차례예요.<br>
                        다른 참여자들을 기다려주세요!
                    </p>
                    <p class="text-sm text-gray-500 mb-4">
                        턴 ${game.currentTurnIndex + 1} / ${game.totalTurns}
                    </p>
                    <button class="btn btn-success" onclick="render('telestration-play')">
                        🔄 새로고침
                    </button>
                    <button class="btn btn-secondary ml-2" onclick="render('telestration')">
                        ← 나가기
                    </button>
                </div>
            </div>
        `;
    }
    
    // 이미 제출했는지 확인
    const alreadySubmitted = turnInfo.chain.steps.some(
        step => step.stepIndex === turnInfo.stepIndex && step.toPlayerId === AppState.currentUser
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
                        이번 턴에 이미 제출했어요.<br>
                        다른 참여자들이 완료할 때까지 기다려주세요!
                    </p>
                    <p class="text-sm text-gray-500 mb-4">
                        턴 ${game.currentTurnIndex + 1} / ${game.totalTurns}
                    </p>
                    <button class="btn btn-success" onclick="render('telestration-play')">
                        🔄 새로고침
                    </button>
                    <button class="btn btn-secondary ml-2" onclick="render('telestration')">
                        ← 나가기
                    </button>
                </div>
            </div>
        `;
    }
    
    // 내 차례 - 그림 또는 글 입력
    if (turnInfo.mode === 'draw') {
        return renderDrawTurn(turnInfo, game);
    } else {
        return renderTextTurn(turnInfo, game);
    }
}

function renderDrawTurn(turnInfo, game) {
    const showPrompt = !turnInfo.lastStep;  // 첫 턴이면 제시어 보여주기
    const previousContent = turnInfo.lastStep ? turnInfo.lastStep.textGuess : null;
    const ownerName = turnInfo.chain.ownerPlayerId;
    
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
                        ${ownerName}님의 제시어 체인 | 턴 ${game.currentTurnIndex + 1} / ${game.totalTurns}
                    </div>
                </div>
                
                ${showPrompt ? `
                    <div class="card mb-6" style="background: linear-gradient(135deg, #fff9c4 0%, #ffccbc 100%);">
                        <h3 class="text-xl font-bold mb-2">📝 제시어</h3>
                        <p class="text-2xl font-bold">${turnInfo.chain.promptText}</p>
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
                    <button class="btn btn-primary ml-2" onclick="submitDrawing(${turnInfo.chainIndex})">✅ 그림 제출</button>
                </div>
            </div>
        </div>
    `;
}

function renderTextTurn(turnInfo, game) {
    const previousImage = turnInfo.lastStep ? turnInfo.lastStep.imageData : null;
    const ownerName = turnInfo.chain.ownerPlayerId;
    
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
                        ${ownerName}님의 제시어 체인 | 턴 ${game.currentTurnIndex + 1} / ${game.totalTurns}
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
                    <button class="btn btn-primary ml-2" onclick="submitText(${turnInfo.chainIndex})">✅ 문장 제출</button>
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

function submitDrawing(chainIndex) {
    if (!drawCanvas) {
        alert('그림을 그려주세요!');
        return;
    }
    
    const game = Storage.getCurrentGame();
    const turnInfo = calculateCurrentTurn(game);
    
    if (!turnInfo || turnInfo.chainIndex !== chainIndex) {
        alert('턴 정보가 변경되었어요. 페이지를 새로고침해주세요.');
        render('telestration-play');
        return;
    }
    
    const imageData = drawCanvas.toDataURL();
    
    // 단계 추가
    turnInfo.chain.steps.push({
        stepIndex: turnInfo.stepIndex,
        mode: 'draw',
        fromPlayerId: turnInfo.lastStep ? turnInfo.lastStep.toPlayerId : turnInfo.chain.ownerPlayerId,
        toPlayerId: AppState.currentUser,
        imageData: imageData,
        createdAt: new Date().toISOString()
    });
    
    // 다음 턴으로 진행
    game.currentTurnIndex++;
    
    // 게임 종료 확인
    if (game.currentTurnIndex >= game.totalTurns) {
        game.status = 'finished';
    }
    
    if (drawTimerInterval) clearInterval(drawTimerInterval);
    
    Storage.saveCurrentGame(game);
    playSound('success');
    alert('그림이 제출되었어요! ✨');
    render('telestration-play');
}

function submitText(chainIndex) {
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
    const turnInfo = calculateCurrentTurn(game);
    
    if (!turnInfo || turnInfo.chainIndex !== chainIndex) {
        alert('턴 정보가 변경되었어요. 페이지를 새로고침해주세요.');
        render('telestration-play');
        return;
    }
    
    // 단계 추가
    turnInfo.chain.steps.push({
        stepIndex: turnInfo.stepIndex,
        mode: 'guess',
        fromPlayerId: turnInfo.lastStep ? turnInfo.lastStep.toPlayerId : turnInfo.chain.ownerPlayerId,
        toPlayerId: AppState.currentUser,
        textGuess: text,
        createdAt: new Date().toISOString()
    });
    
    // 다음 턴으로 진행
    game.currentTurnIndex++;
    
    // 게임 종료 확인
    if (game.currentTurnIndex >= game.totalTurns) {
        game.status = 'finished';
    }
    
    if (drawTimerInterval) clearInterval(drawTimerInterval);
    
    Storage.saveCurrentGame(game);
    playSound('success');
    alert('문장이 제출되었어요! ✨');
    render('telestration-play');
}

// 폴링 함수
function startTelestrationPolling() {
    if (telestrationPollInterval) {
        clearInterval(telestrationPollInterval);
    }
    
    telestrationPollInterval = setInterval(() => {
        const game = Storage.getCurrentGame();
        if (!game || game.status === 'finished') {
            stopTelestrationPolling();
            return;
        }
        
        // 현재 페이지가 플레이 페이지면 새로고침
        if (AppState.currentPage === 'telestration-play') {
            render('telestration-play');
        }
    }, 2000); // 2초마다 폴링
}

function stopTelestrationPolling() {
    if (telestrationPollInterval) {
        clearInterval(telestrationPollInterval);
        telestrationPollInterval = null;
    }
}

// checkRoundComplete 함수는 더 이상 필요 없음 (currentTurnIndex로 관리)

function finishTelestrationGame(game) {
    stopTelestrationPolling();
    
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
        stopTelestrationPolling();
        Storage.clearCurrentGame();
        render('telestration');
    }
}

// ==========================================
// 변천사 보기 페이지
// ==========================================
function renderTelestrationHistoryPage() {
    const games = Storage.getTelestrationGames();
    const currentGame = Storage.getCurrentGame();
    
    // 현재 진행 중인 게임도 포함
    const allGames = currentGame && currentGame.completedAt ? [...games, currentGame] : games;
    
    if (allGames.length === 0) {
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
                <h2 class="game-title">🎨 내 제시어 변천사 보기</h2>
                <p class="mb-6">내가 만든 제시어가 어떻게 변천되었는지 확인해보세요!</p>
                
                ${allGames.map((game, gameIndex) => {
                    const myChain = game.promptChains.find(chain => chain.ownerPlayerId === AppState.currentUser);
                    if (!myChain) return '';
                    
                    return `
                        <div class="card mb-6" style="background: linear-gradient(135deg, #e3f2fd 0%, #fce4ec 100%);">
                            <div class="flex justify-between items-center mb-4">
                                <h3 class="text-xl font-bold">내 제시어 (${game.completedAt ? new Date(game.completedAt).toLocaleDateString('ko-KR') : '진행 중'})</h3>
                                <button class="btn btn-secondary" onclick="togglePromptReveal(${gameIndex}, '${myChain.id}')">
                                    <span id="reveal-btn-${gameIndex}-${myChain.id}">정답 보기</span>
                                </button>
                            </div>
                            
                            <div id="prompt-${gameIndex}-${myChain.id}" class="hidden mb-4">
                                <div class="card" style="background: linear-gradient(135deg, #fff9c4 0%, #ffccbc 100%);">
                                    <div class="text-2xl font-bold text-center">
                                        🎯 제시어: ${myChain.promptText}
                                    </div>
                                </div>
                            </div>
                            
                            <div class="timeline-container">
                                ${myChain.steps.map((step, stepIndex) => `
                                    <div class="timeline-item mb-4">
                                        <div class="flex items-start gap-4">
                                            <div class="timeline-number">${stepIndex + 1}</div>
                                            <div class="card flex-1" style="background: white;">
                                                <div class="flex items-center justify-between mb-2">
                                                    <span class="font-bold">${step.toPlayerId}</span>
                                                    <span class="text-sm text-gray-500">${step.mode === 'draw' ? '🎨 그림' : '💬 문장'}</span>
                                                </div>
                                                ${step.mode === 'draw' 
                                                    ? `<img src="${step.imageData}" style="width: 100%; max-width: 400px; border-radius: 8px;">`
                                                    : `<p class="text-lg">"${step.textGuess}"</p>`
                                                }
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
            
            <div class="game-card mt-6">
                <h2 class="game-title">📖 모든 제시어 변천사 보기</h2>
                <p class="mb-6">모든 게임의 변천사를 확인해보세요!</p>
                
                ${allGames.map((game, gameIndex) => `
                    <div class="mb-6">
                        <h3 class="text-xl font-bold mb-3">
                            게임 #${gameIndex + 1} (${game.completedAt ? new Date(game.completedAt).toLocaleString('ko-KR') : '진행 중'})
                        </h3>
                        
                        <div class="mb-4">
                            <label class="form-label mb-2">참여자 선택:</label>
                            <select id="player-select-${gameIndex}" class="input mb-3" onchange="showPlayerHistory(${gameIndex})">
                                <option value="">-- 참여자 선택 --</option>
                                ${game.players.map(player => `
                                    <option value="${player}">${player}</option>
                                `).join('')}
                            </select>
                        </div>
                        
                        <div id="player-history-${gameIndex}"></div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function showPlayerHistory(gameIndex) {
    const select = document.getElementById(`player-select-${gameIndex}`);
    const playerName = select.value;
    const historyDiv = document.getElementById(`player-history-${gameIndex}`);
    
    if (!playerName) {
        historyDiv.innerHTML = '';
        return;
    }
    
    const games = Storage.getTelestrationGames();
    const currentGame = Storage.getCurrentGame();
    const allGames = currentGame && currentGame.completedAt ? [...games, currentGame] : games;
    const game = allGames[gameIndex];
    
    const chain = game.promptChains.find(c => c.ownerPlayerId === playerName);
    if (!chain) {
        historyDiv.innerHTML = '<p class="text-gray-500">해당 참여자의 제시어를 찾을 수 없습니다.</p>';
        return;
    }
    
    historyDiv.innerHTML = `
        <div class="card" style="background: linear-gradient(135deg, #f3e5f5 0%, #fff9c4 100%);">
            <div class="flex justify-between items-center mb-4">
                <h4 class="text-lg font-bold">${chain.ownerPlayerId}님의 제시어</h4>
                <button class="btn btn-secondary" onclick="togglePromptRevealAll(${gameIndex}, '${chain.id}')">
                    <span id="reveal-all-btn-${gameIndex}-${chain.id}">정답 보기</span>
                </button>
            </div>
            
            <div id="prompt-all-${gameIndex}-${chain.id}" class="hidden mb-4">
                <div class="card" style="background: linear-gradient(135deg, #ffccbc 0%, #fff9c4 100%);">
                    <div class="text-xl font-bold text-center">
                        🎯 제시어: ${chain.promptText}
                    </div>
                </div>
            </div>
            
            <div class="timeline-container">
                ${chain.steps.map((step, stepIndex) => `
                    <div class="timeline-item mb-4">
                        <div class="flex items-start gap-4">
                            <div class="timeline-number">${stepIndex + 1}</div>
                            <div class="card flex-1" style="background: white;">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="font-bold">${step.toPlayerId}</span>
                                    <span class="text-sm text-gray-500">${step.mode === 'draw' ? '🎨 그림' : '💬 문장'}</span>
                                </div>
                                ${step.mode === 'draw' 
                                    ? `<img src="${step.imageData}" style="width: 100%; max-width: 400px; border-radius: 8px;">`
                                    : `<p class="text-lg">"${step.textGuess}"</p>`
                                }
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function togglePromptReveal(gameIndex, chainId) {
    const promptEl = document.getElementById(`prompt-${gameIndex}-${chainId}`);
    const btnEl = document.getElementById(`reveal-btn-${gameIndex}-${chainId}`);
    
    if (!promptEl || !btnEl) return;
    
    if (promptEl.classList.contains('hidden')) {
        promptEl.classList.remove('hidden');
        btnEl.textContent = '정답 숨기기';
    } else {
        promptEl.classList.add('hidden');
        btnEl.textContent = '정답 보기';
    }
}

function togglePromptRevealAll(gameIndex, chainId) {
    const promptEl = document.getElementById(`prompt-all-${gameIndex}-${chainId}`);
    const btnEl = document.getElementById(`reveal-all-btn-${gameIndex}-${chainId}`);
    
    if (!promptEl || !btnEl) return;
    
    if (promptEl.classList.contains('hidden')) {
        promptEl.classList.remove('hidden');
        btnEl.textContent = '정답 숨기기';
    } else {
        promptEl.classList.add('hidden');
        btnEl.textContent = '정답 보기';
    }
}
