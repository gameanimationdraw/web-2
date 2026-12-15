// ==================== 1. 技能清單 (DOM 渲染) ====================
const mySkills = [
  { name: "HTML/CSS", level: "熟練", category: "前端" },
  { name: "JavaScript", level: "學習中", category: "前端" },
  { name: "Supabase", level: "準備中", category: "後端" }
];

const listContainer = document.querySelector('#skill-list');
const frontendContainer = document.querySelector('#frontend-skill-list');

if (listContainer) {
  listContainer.innerHTML = mySkills.map(skill => `
    <div class="skill-card">
      <h3>${skill.name}</h3>
      <p>狀態：${skill.level} (${skill.category})</p>
    </div>
  `).join('');
}

if (frontendContainer) {
  const frontendSkills = mySkills.filter(skill => skill.category === '前端');
  frontendContainer.innerHTML = frontendSkills.map(skill => `
    <div class="frontend-skill-card">
      <h3>${skill.name}</h3>
    </div>
  `).join('');
}

// ==================== 2. 名言 API 串接 ====================
const quoteText = document.querySelector('#quote-text');
const quoteAuthor = document.querySelector('#quote-author');
const getQuoteBtn = document.querySelector('#get-quote-btn');

async function fetchQuote() {
  if (!quoteText || !quoteAuthor) return;
  try {
    quoteText.innerText = "載入中...";
    quoteAuthor.innerText = "";

    const response = await fetch('https://api.adviceslip.com/advice');
    const data = await response.json();

    quoteText.innerText = `"${data.slip.advice}"`;
    quoteAuthor.innerText = `— Wisdom`;
  } catch (error) {
    quoteText.innerText = "無法載入金句，請稍後再試。";
    console.error("抓取金句失敗：", error);
  }
}

if (getQuoteBtn) {
  getQuoteBtn.addEventListener('click', fetchQuote);
  fetchQuote();
}

// ==================== 3. Supabase 雲端資料庫 ====================
const SUPABASE_URL = 'https://dqufoketycmjlcherktq.supabase.co'; // 記得確認你的 URL
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRxdWZva2V0eWNtamxjaGVya3RxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAwMzcyMTYsImV4cCI6MjEwNTYxMzIxNn0.OZNpMljVt1TbgEL8KHVRVCUcFSloAHGItLYBsMRsMVs'; // 記得確認你的 Key

const supabaseLib = window.supabase || window.Supabase;

if (!supabaseLib) {
  console.error('Supabase SDK 載入失敗！請檢查 HTML 底部是否有引入 CDN script。');
} else {
  const supabase = supabaseLib.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // 讀取留言
  async function getMessages() {
    const messageList = document.querySelector('#message-list');
    if (!messageList) return;

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('讀取留言失敗:', error);
      messageList.innerHTML = '<p>讀取留言失敗，請確認 Supabase RLS 權限或金鑰。</p>';
      return;
    }

    if (data && data.length > 0) {
      messageList.innerHTML = data.map(msg => `
        <div class="message-card">
          <h4>${msg.name}</h4>
          <p>${msg.content}</p>
          <small>${new Date(msg.created_at).toLocaleString()}</small>
        </div>
      `).join('');
    } else {
      messageList.innerHTML = '<p>目前還沒有留言，來當第一個留言的人吧！</p>';
    }
  }

  getMessages();

  // 送出留言
  const messageForm = document.querySelector('#message-form');
  const userNameInput = document.querySelector('#user-name');
  const userContentInput = document.querySelector('#user-content');

  if (messageForm) {
    messageForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = userNameInput.value.trim();
      const content = userContentInput.value.trim();

      if (!name || !content) return;

      const { data, error } = await supabase
        .from('messages')
        .insert([{ name: name, content: content }]);

      if (error) {
        console.error('新增留言失敗:', error);
        alert('留言失敗：' + error.message);
      } else {
        userNameInput.value = '';
        userContentInput.value = '';
        getMessages();
      }

      const savedDraft = localStorage.getItem('message_draft');
        if (savedDraft && userContentInput) {
          userContentInput.value = savedDraft;
        }

// 2. 當使用者打字時，即時寫入 localStorage
        if (userContentInput) {
          userContentInput.addEventListener('input', (e) => {
          localStorage.setItem('message_draft', e.target.value);
          });
        }

// 3. 送出留言成功後，記得清除草稿
// (在原本 supabase.from('messages').insert(...) 成功的區塊補上這行)
        localStorage.removeItem('message_draft');
    });
  }
}