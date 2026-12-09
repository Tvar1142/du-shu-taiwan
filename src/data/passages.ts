export interface Passage {
  id: string
  level: number
  category: 'sign' | 'message' | 'food' | 'news' | 'shop'
  title: string
  englishTitle: string
  setting: string
  preview: string
  lines: string[]
}

export const passages: Passage[] = [
  { id: 'station-sign', level: 1, category: 'sign', title: '捷運站的出口', englishTitle: 'Metro station exits', setting: '捷運標示',
    preview: '在捷運站找出口，看看標示怎麼寫。',
    lines: ['一|號|出口|：|學校', '二|號|出口|：|車站', '請|從|右邊|的|門|出去|。'] },
  { id: 'after-school', level: 1, category: 'message', title: '下課後見', englishTitle: 'See you after class', setting: 'LINE 訊息',
    preview: '朋友傳來訊息，約你下課後一起吃飯。',
    lines: ['我|在|學校|。|你|在哪裡|？', '我|現在|出去|。', '好|，|我們|一起|吃飯|！'] },
  { id: 'night-market', level: 2, category: 'food', title: '夜市小吃菜單', englishTitle: 'Night market menu', setting: '夜市菜單',
    preview: '看看攤位賣什麼、多少錢，能不能加辣。',
    lines: ['今天|的|菜單', '飯糰|：|四十|元', '豆漿|：|二十五|元', '麵|可以|加辣|。|請問|內用|還是|外帶|？'] },
  { id: 'store-note', level: 2, category: 'shop', title: '回家前幫我買晚餐', englishTitle: 'Pick up dinner on the way home', setting: '便利商店',
    preview: '讀一張購物清單，找出要買的兩樣東西。',
    lines: ['你|下班|後|，|可以|去|便利商店|嗎|？', '請|買|一個|飯糰|和|一杯|豆漿|。', '買|好|後|，|傳|訊息|給|我|。'] },
  { id: 'transfer', level: 3, category: 'sign', title: '下一站轉乘', englishTitle: 'Transfer at the next stop', setting: '捷運公告',
    preview: '依照月臺和轉乘資訊，找到下一班車。',
    lines: ['請|在|下一站|轉乘|，|到|二|號|月臺|候車|。', '如果|需要|加值|，|請|使用|車站|的|機器|。', '電梯|暫停|使用|，|請|走|無障礙|通道|。'] },
  { id: 'library', level: 3, category: 'message', title: '圖書館的週末活動', englishTitle: 'Weekend event at the library', setting: '活動公告',
    preview: '讀出活動地點、報名方式與改期的原因。',
    lines: ['週末|的|閱讀|活動|在|圖書館|。', '參加|活動|要|先|預約|。', '如果|下雨|，|活動|會|改期|。|請|留意|最新|公告|。'] },
  { id: 'street-works', level: 4, category: 'news', title: '施工期間公車改道', englishTitle: 'Bus detour during roadwork', setting: '交通短訊',
    preview: '一則短訊說明公車路線為何調整。',
    lines: ['市府|宣布|，|因應|道路|施工|，|部分|公車|路線|將|改道|。', '交通|管制|從|週一|開始|，|可能|影響|早上|通勤|。', '捷運|照常|營運|，|請|民眾|留意|車站|公告|。'] },
  { id: 'storm', level: 4, category: 'news', title: '大雨影響通勤', englishTitle: 'Heavy rain disrupts commutes', setting: '生活新聞',
    preview: '從生活短訊找出下雨天的交通措施。',
    lines: ['今天|早上|大雨|影響|交通|，|市府|公布|新的|措施|。', '部分|路段|暫時|管制|，|公車|將|改道|行駛|。', '請|民眾|出門|前|查看|最新|路線|，|提早|安排|通勤|。'] },
]
