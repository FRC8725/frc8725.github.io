document.addEventListener('DOMContentLoaded', () => {
  if (window.location.href.includes('demo=1')) {
    
    // 1. 動態注入轉場用的 CSS 樣式
    const style = document.createElement('style');
    style.innerHTML = `
      .demo-transition {
        transition: opacity 0.5s ease-in-out !important;
      }
      .demo-fade-out {
        opacity: 0 !important;
      }
    `;
    document.head.appendChild(style);

    // 2. 只讓路由內容轉場，導覽列維持可見以避免切換時跳動
    const targetElement = document.getElementById('app-content');
    if (!targetElement) return;
    targetElement.classList.add('demo-transition');

    // 3. 讀取設定檔並執行邏輯
    fetch('./data/demo.json') 
      .then(response => response.json())
      .then(config => {
        if (!config.tabs || config.tabs.length === 0) return;

        let currentIndex = 0;

        function navigateToNextTab() {
          const currentTab = config.tabs[currentIndex];
          
          // 步驟 A：開始淡出
          targetElement.classList.add('demo-fade-out');

          // 步驟 B：等待淡出動畫完成（500 毫秒）後，切換頁面
          setTimeout(() => {
            window.location.hash = currentTab.path;
            
            // 計算下一個標籤的索引
            currentIndex = (currentIndex + 1) % config.tabs.length;

            // 步驟 C：稍微延遲一點點確保 DOM 已經更新，然後開始淡入
            setTimeout(() => {
              targetElement.classList.remove('demo-fade-out');
            }, 50);

            // 步驟 D：根據設定的時間，排定下一次的切換
            // 注意：如果希望 duration 是「純展示時間」，這裡就不需要扣除轉場時間
            setTimeout(navigateToNextTab, currentTab.duration);

          }, 500); // 這裡的 500 毫秒必須與 CSS 的 0.5s 一致
        }

        // 啟動自動循環：先停留第一個頁面的指定時間，再開始切換
        setTimeout(navigateToNextTab, config.tabs[0].duration);
      })
      .catch(error => console.error('無法載入 Demo 設定檔:', error));
  }
});
