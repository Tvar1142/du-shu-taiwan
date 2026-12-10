export interface Passage {
  id: string
  level: number
  category: 'sign' | 'message' | 'food' | 'news' | 'shop'
  title: string
  englishTitle: string
  setting: string
  preview: string
  englishLines: string[]
  lines: string[]
}

export const passages: Passage[] = [
  { id: 'station-sign', level: 1, category: 'sign', title: '捷運站的出口', englishTitle: 'Metro station exits', setting: 'Metro sign',
    preview: 'Find the right exit at a metro station.',
    englishLines: ['Exit 1: School', 'Exit 2: Train station', 'Please leave through the door on the right.'],
    lines: ['一|號|出口|：|學校', '二|號|出口|：|車站', '請|從|右邊|的|門|出去|。'] },
  { id: 'after-school', level: 1, category: 'message', title: '下課後見', englishTitle: 'See you after class', setting: 'LINE messages',
    preview: 'Make plans to eat with a friend after class.',
    englishLines: ['I’m at school. Where are you?', 'I’m heading out now.', 'Great, let’s eat together!'],
    lines: ['我|在|學校|。|你|在哪裡|？', '我|現在|出去|。', '好|，|我們|一起|吃飯|！'] },
  { id: 'night-market', level: 2, category: 'food', title: '夜市小吃菜單', englishTitle: 'Night market menu', setting: 'Night market',
    preview: 'Read the prices and decide what to order.',
    englishLines: ['Today’s menu', 'Rice ball: NT$40', 'Soy milk: NT$25', 'You can add chili to the noodles. For here or to go?'],
    lines: ['今天|的|菜單', '飯糰|：|四十|元', '豆漿|：|二十五|元', '麵|可以|加辣|。|請問|內用|還是|外帶|？'] },
  { id: 'store-note', level: 2, category: 'shop', title: '回家前幫我買晚餐', englishTitle: 'Pick up dinner on the way home', setting: 'Convenience store',
    preview: 'Find the two items on a dinner shopping list.',
    englishLines: ['Can you stop by the convenience store after work?', 'Please buy a rice ball and a cup of soy milk.', 'Text me after you’ve bought them.'],
    lines: ['你|下班|後|，|可以|去|便利商店|嗎|？', '請|買|一個|飯糰|和|一杯|豆漿|。', '買|好|後|，|傳|訊息|給|我|。'] },
  { id: 'transfer', level: 3, category: 'sign', title: '下一站轉乘', englishTitle: 'Transfer at the next stop', setting: 'Metro announcement',
    preview: 'Find the right platform for your next train.',
    englishLines: ['Transfer at the next stop and wait on platform 2.', 'If you need to add value to your card, use the machines at the station.', 'The elevator is out of service. Please use the accessible route.'],
    lines: ['請|在|下一站|轉乘|，|到|二|號|月臺|候車|。', '如果|需要|加值|，|請|使用|車站|的|機器|。', '電梯|暫停|使用|，|請|走|無障礙|通道|。'] },
  { id: 'library', level: 3, category: 'message', title: '圖書館的週末活動', englishTitle: 'Weekend event at the library', setting: 'Event notice',
    preview: 'Find out where to go, how to sign up, and what happens if it rains.',
    englishLines: ['The weekend reading event is at the library.', 'Reserve a spot in advance to attend.', 'If it rains, the event will be rescheduled. Watch for updates.'],
    lines: ['週末|的|閱讀|活動|在|圖書館|。', '參加|活動|要|先|預約|。', '如果|下雨|，|活動|會|改期|。|請|留意|最新|公告|。'] },
  { id: 'street-works', level: 4, category: 'news', title: '施工期間公車改道', englishTitle: 'Bus detour during roadwork', setting: 'Transit brief',
    preview: 'Find out why certain buses will change routes.',
    englishLines: ['The city announced that some bus routes will be detoured because of roadwork.', 'Traffic restrictions start Monday and may affect the morning commute.', 'The metro is running as usual. Check notices at the station.'],
    lines: ['市府|宣布|，|因應|道路|施工|，|部分|公車|路線|將|改道|。', '交通|管制|從|週一|開始|，|可能|影響|早上|通勤|。', '捷運|照常|營運|，|請|民眾|留意|車站|公告|。'] },
  { id: 'storm', level: 4, category: 'news', title: '大雨影響通勤', englishTitle: 'Heavy rain disrupts commutes', setting: 'Local news',
    preview: 'Find out how the city is handling heavy rain.',
    englishLines: ['Heavy rain affected traffic this morning, and the city announced new measures.', 'Some roads are temporarily restricted and buses will take detours.', 'Check current routes before leaving and allow extra time for your commute.'],
    lines: ['今天|早上|大雨|影響|交通|，|市府|公布|新的|措施|。', '部分|路段|暫時|管制|，|公車|將|改道|行駛|。', '請|民眾|出門|前|查看|最新|路線|，|提早|安排|通勤|。'] },
]
