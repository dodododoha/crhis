import { Hono } from 'hono'

const app = new Hono()

app.get('/', async (c) => {
  try {
    return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🎄 2025 YEAR-END PARTY 초대장</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    <link href="/static/styles.css" rel="stylesheet">
</head>
<body>
    <!-- 눈 내리는 배경 -->
    <div class="snow-container"></div>
    
    <!-- 루돌프 썰매 애니메이션 -->
    <div class="rudolf-sleigh" id="rudolfSleigh">🦌🛷</div>
    
    <!-- 효과음 토글 버튼 -->
    <button class="sound-toggle" id="soundToggle">
        🔔
    </button>
    
    <!-- 메인 컨테이너 -->
    <div id="app"></div>
    
    <script src="/static/app.js"></script>
    <script src="/static/telestration-new.js"></script>
</body>
</html>`)
  } catch (error) {
    console.error('Error in route handler:', error)
    return c.text(`Error: ${error instanceof Error ? error.message : String(error)}`, 500)
  }
})

app.onError((err, c) => {
  console.error('Error:', err)
  return c.text(`Internal Server Error: ${err.message}`, 500)
})

export default app
