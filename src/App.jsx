import React, { useState, useMemo } from 'react';
import { Calendar, MapPin, Coffee, Utensils, Hotel, Ship, Search, List, CheckSquare, Settings, Info, Briefcase, ChevronRight, X } from 'lucide-react';

// --- 資料區 (模擬後端與AI分析結果) ---

const ITINERARY = [
  {
    date: '2/15 (日)',
    title: '抵達與小豆島',
    events: [
      { time: '12:20', type: 'transport', title: '抵達高松機場 (JX300)', icon: 'plane' },
      { time: '13:30', type: 'transport', title: 'Times租車 取車', icon: 'car' },
      { time: '16:10', type: 'transport', title: '高松港搭乘渡輪', icon: 'ship' },
      { time: '18:00', type: 'hotel', title: 'Check-in 小豆島国際ホテル', icon: 'hotel', note: '記得確認晚餐時間' },
    ]
  },
  {
    date: '2/16 (一)',
    title: '寒霞溪與醬油巡禮',
    events: [
      { time: '上午', type: 'sight', title: '寒霞溪 纜車', icon: 'mountain' },
      { time: '下午', type: 'sight', title: '丸金醬油紀念館', icon: 'map-pin', note: '必吃醬油霜淇淋' },
      { time: '17:00', type: 'hotel', title: 'Check-in 海音真里', icon: 'hotel', note: '奢華溫泉體驗' },
      { time: '19:30', type: 'food', title: '海音真里 晚餐', icon: 'utensils' },
    ]
  },
  {
    date: '2/17 (二)',
    title: '魔女宅急便與栗林公園',
    events: [
      { time: '上午', type: 'sight', title: '小豆島橄欖公園', icon: 'camera', note: '尋找白色風車與掃把' },
      { time: '12:20', type: 'transport', title: '土庄港搭乘渡輪', icon: 'ship' },
      { time: '下午', type: 'sight', title: '栗林公園', icon: 'tree', note: '米其林三星景點' },
      { time: '晚上', type: 'hotel', title: '住宿 JR Clement Inn Takamatsu', icon: 'hotel' },
    ]
  },
  {
    date: '2/18 (三)',
    title: '鳴門漩渦藝術之旅',
    events: [
      { time: '12:00', type: 'sight', title: '觀賞鳴門漩渦 (高速観潮船)', icon: 'waves' },
      { time: '下午', type: 'sight', title: '大塚國際美術館', icon: 'palette', note: '預留至少3小時' },
      { time: '晚上', type: 'hotel', title: '住宿 JR Clement Inn Takamatsu', icon: 'hotel' },
    ]
  },
  {
    date: '2/19 (四)',
    title: '歸途',
    events: [
      { time: '13:00前', type: 'transport', title: '高松機場 Times還車', icon: 'car' },
      { time: '13:20', type: 'transport', title: '搭乘 JX301 返台', icon: 'plane' },
    ]
  }
];

const PLACES = {
  sights: [
    { name: '四國民家博物館「四國村」', area: '高松' },
    { name: '屋島', area: '高松' },
    { name: '天使之路', area: '小豆島', note: '需查詢退潮時間' },
    { name: '二十四之瞳電影村', area: '小豆島' },
    { name: '道の駅 くるくるなると', area: '鳴門', note: '極細地瓜甜點' },
  ],
  food: [
    { name: 'Minori Gelato', type: '甜點', area: '小豆島' },
    { name: 'こまめ食堂', type: '食堂', area: '小豆島', note: '梯田風景' },
    { name: '井上誠耕園 忠左衛門', type: '義式', area: '小豆島' },
    { name: '骨付鳥 一鶴 高松店', type: '名物', area: '高松' },
    { name: '烏龍麵 川福 本店', type: '烏龍麵', area: '高松' },
    { name: '活魚料理 びんび家', type: '海鮮', area: '鳴門', note: '排隊名店' },
    // ... (為節省篇幅，此處僅列出部分，實際開發可放入完整清單)
  ]
};

// AI 導遊分析結果 (模擬)
const AI_GUIDE = [
  {
    category: '美食攻略',
    content: '來到香川縣（烏龍麵縣），除了「川福」外，也推薦嘗試自助式烏龍麵體驗。小豆島名產為「橄欖牛」與「素麵」，在「井上誠耕園」可品嘗高品質橄欖油料理。鳴門海鮮首推「びんび家」的ハマチ（鰤魚）。',
    tags: ['烏龍麵', '橄欖牛', '海鮮']
  },
  {
    category: '重要提醒',
    content: '天使之路（Angel Road）每天只有兩次退潮時間能走過沙洲，請務必當天早上查詢潮汐表。小豆島渡輪若有車輛隨行，建議提前網路預約。',
    tags: ['潮汐', '渡輪預約']
  },
  {
    category: '伴手禮',
    content: '1. 丸金醬油紀念館的「醬油」。 2. 橄欖公園的「橄欖油」與「香草鹽」。 3. 高松的「和三盆糖」。',
    tags: ['購物']
  }
];

const PACKING_LIST = [
  { id: 1, item: '護照', checked: false },
  { id: 2, item: '日幣現金 (小店多)', checked: false },
  { id: 3, item: '駕照日文譯本 + 台灣駕照', checked: false, important: true },
  { id: 4, item: 'e-SIM / 網卡', checked: false },
  { id: 5, item: '個人藥品', checked: false },
  { id: 6, item: '暈船藥 (渡輪用)', checked: false },
];

// --- 元件區 ---

const TabButton = ({ active, onClick, icon: Icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full py-3 transition-all duration-300 ${active ? 'text-olive-green scale-110' : 'text-gray-400'}`}
  >
    <Icon size={24} strokeWidth={active ? 2.5 : 2} />
    <span className="text-[10px] mt-1 font-medium">{label}</span>
  </button>
);

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-soft p-5 mb-4 border border-stone-100 ${className}`}>
    {children}
  </div>
);

const Tag = ({ text, color = 'bg-stone-100 text-stone-600' }) => (
  <span className={`px-2 py-1 rounded-md text-xs font-bold mr-2 ${color}`}>
    {text}
  </span>
);

// --- 頁面視圖 ---

const ItineraryView = () => {
  return (
    <div className="pb-24 space-y-6">
      <h2 className="text-2xl font-bold text-ink pl-2 border-l-4 border-olive-green">每日行程</h2>
      {ITINERARY.map((day, index) => (
        <div key={index}>
          <div className="sticky top-0 z-10 bg-paper/95 backdrop-blur-sm py-2 mb-2 flex items-baseline">
            <span className="text-xl font-bold text-olive-green mr-2">{day.date}</span>
            <span className="text-sm text-gray-500">{day.title}</span>
          </div>
          <div className="space-y-3 relative">
            <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-stone-200"></div>
            {day.events.map((evt, i) => (
              <Card key={i} className="ml-0 relative overflow-hidden group">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-olive-green z-10 relative border-2 border-white shadow-sm mr-3">
                    {evt.icon === 'plane' && <Briefcase size={18} />}
                    {evt.icon === 'car' && <div className="text-xs font-bold">CAR</div>}
                    {evt.icon === 'ship' && <Ship size={18} />}
                    {evt.icon === 'hotel' && <Hotel size={18} />}
                    {evt.icon === 'utensils' && <Utensils size={18} />}
                    {evt.icon === 'sight' || evt.icon === 'mountain' || evt.icon === 'camera' ? <MapPin size={18} /> : null}
                    {evt.icon === 'palette' && <Search size={18} />}
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-bold text-bean-red mb-0.5">{evt.time}</div>
                    <h3 className="text-ink font-bold text-lg leading-tight">{evt.title}</h3>
                    {evt.note && (
                      <div className="mt-2 bg-yellow-50 text-yellow-800 text-xs p-2 rounded-lg inline-block">
                        💡 {evt.note}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const ExploreView = () => {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const [filter, setFilter] = useState('all');

  return (
    <div className="pb-24 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-ink pl-2 border-l-4 border-bean-red">探索清單</h2>
        <div className="bg-white rounded-lg p-1 shadow-sm border border-stone-100">
          <button 
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${viewMode === 'list' ? 'bg-ink text-white' : 'text-gray-400'}`}
          >
            列表
          </button>
          <button 
             onClick={() => setViewMode('map')}
             className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${viewMode === 'map' ? 'bg-ink text-white' : 'text-gray-400'}`}
          >
            地圖
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="space-y-6">
          {/* 餐廳區塊 */}
          <div>
            <h3 className="text-lg font-bold text-gray-400 mb-3 flex items-center"><Utensils size={18} className="mr-2"/> 餐廳口袋名單</h3>
            <div className="grid grid-cols-1 gap-3">
              {PLACES.food.map((place, i) => (
                <Card key={i} className="py-3 px-4 mb-2 flex justify-between items-center">
                  <div>
                    <div className="font-bold text-ink">{place.name}</div>
                    <div className="flex mt-1">
                      <Tag text={place.area} color="bg-olive-green/10 text-olive-green" />
                      <Tag text={place.type} />
                    </div>
                  </div>
                  {place.note && <Info size={18} className="text-bean-red" />}
                </Card>
              ))}
            </div>
          </div>
          {/* 景點區塊 */}
          <div>
            <h3 className="text-lg font-bold text-gray-400 mb-3 flex items-center"><MapPin size={18} className="mr-2"/> 景點口袋名單</h3>
            <div className="grid grid-cols-1 gap-3">
              {PLACES.sights.map((place, i) => (
                <Card key={i} className="py-3 px-4 mb-2">
                  <div className="font-bold text-ink">{place.name}</div>
                  <div className="flex mt-1 items-center justify-between">
                    <Tag text={place.area} color="bg-blue-50 text-blue-600" />
                    {place.note && <span className="text-xs text-gray-400">{place.note}</span>}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 bg-stone-200 rounded-2xl flex items-center justify-center relative overflow-hidden border-4 border-white shadow-inner">
          <div className="text-center p-6">
            <MapPin size={48} className="mx-auto text-gray-400 mb-2" />
            <p className="text-gray-500 font-bold">地圖模式</p>
            <p className="text-xs text-gray-400 mt-2">
              (實際開發時建議整合 Leaflet.js 或 Google Maps API)
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-left opacity-60">
               {/* 模擬地圖上的點 */}
               <div className="bg-white p-2 rounded shadow text-xs">📍 海音真里</div>
               <div className="bg-white p-2 rounded shadow text-xs">📍 丸金醬油</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const GuideView = () => (
  <div className="pb-24 space-y-4">
    <div className="bg-gradient-to-r from-olive-green to-emerald-600 rounded-2xl p-6 text-white shadow-float mb-6">
      <h2 className="text-2xl font-bold mb-1">AI 隨身導遊</h2>
      <p className="text-white/80 text-sm">已為您分析行程，整理出以下重點攻略</p>
    </div>

    {AI_GUIDE.map((guide, i) => (
      <Card key={i}>
        <h3 className="font-bold text-lg text-ink mb-3 flex items-center">
          {guide.category === '美食攻略' && <Utensils className="mr-2 text-bean-red" size={20}/>}
          {guide.category === '重要提醒' && <Info className="mr-2 text-bean-red" size={20}/>}
          {guide.category === '伴手禮' && <Briefcase className="mr-2 text-bean-red" size={20}/>}
          {guide.category}
        </h3>
        <p className="text-gray-600 text-sm leading-relaxed mb-3">
          {guide.content}
        </p>
        <div className="flex flex-wrap gap-2">
          {guide.tags.map(tag => <Tag key={tag} text={`#${tag}`} />)}
        </div>
      </Card>
    ))}
  </div>
);

const ToolsView = () => {
  const [jpy, setJpy] = useState(1000);
  const rate = 0.22; // 假設匯率
  const [todos, setTodos] = useState(PACKING_LIST);

  const toggleTodo = (id) => {
    setTodos(todos.map(t => t.id === id ? {...t, checked: !t.checked} : t));
  };

  return (
    <div className="pb-24 space-y-6">
       <h2 className="text-2xl font-bold text-ink pl-2 border-l-4 border-gray-400">實用工具</h2>
       
       {/* 匯率計算 */}
       <Card className="bg-stone-800 text-white border-none">
          <h3 className="text-sm text-stone-400 mb-4 uppercase tracking-wider">匯率換算 (約 0.22)</h3>
          <div className="flex items-center justify-between mb-4">
            <div className="text-right flex-1">
              <span className="text-xs text-stone-400 mr-2">JPY</span>
              <input 
                type="number" 
                value={jpy} 
                onChange={(e) => setJpy(e.target.value)}
                className="bg-transparent text-3xl font-mono font-bold text-right w-full outline-none border-b border-stone-600 focus:border-olive-green transition-colors"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-stone-700">
             <span className="text-xs text-stone-400">TWD</span>
             <span className="text-3xl font-mono font-bold text-olive-green">
               {(jpy * rate).toFixed(0)}
             </span>
          </div>
       </Card>

       {/* 行李清單 */}
       <div>
         <h3 className="font-bold text-ink mb-3 ml-1">行前準備清單</h3>
         <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
            {todos.map((todo) => (
              <div 
                key={todo.id} 
                onClick={() => toggleTodo(todo.id)}
                className={`p-4 border-b border-stone-100 flex items-center cursor-pointer transition-colors hover:bg-stone-50 ${todo.checked ? 'bg-stone-50' : ''}`}
              >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 transition-colors ${todo.checked ? 'bg-olive-green border-olive-green' : 'border-gray-300'}`}>
                   {todo.checked && <CheckSquare size={14} className="text-white" />}
                </div>
                <span className={`${todo.checked ? 'text-gray-400 line-through' : 'text-gray-700'} ${todo.important ? 'font-bold' : ''}`}>
                  {todo.item}
                </span>
                {todo.important && !todo.checked && <span className="ml-auto text-xs text-bean-red font-bold">重要</span>}
              </div>
            ))}
         </div>
       </div>
    </div>
  );
};

// --- 主程式框架 ---

function App() {
  const [activeTab, setActiveTab] = useState('itinerary');

  return (
    <div className="min-h-screen bg-paper font-sans text-ink selection:bg-olive-green selection:text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-paper/80 backdrop-blur-md z-50 px-6 py-4 border-b border-stone-200/50">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-tight flex items-center">
            <span className="w-2 h-2 rounded-full bg-olive-green mr-2"></span>
            Setouchi Techo
          </h1>
          <span className="text-xs font-mono text-gray-400 bg-stone-100 px-2 py-1 rounded">2026.02.15-19</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-6 pt-20 min-h-screen">
        {activeTab === 'itinerary' && <ItineraryView />}
        {activeTab === 'explore' && <ExploreView />}
        {activeTab === 'guide' && <GuideView />}
        {activeTab === 'tools' && <ToolsView />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 pb-safe z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.03)]">
        <div className="max-w-md mx-auto flex justify-around px-2">
          <TabButton 
            active={activeTab === 'itinerary'} 
            onClick={() => setActiveTab('itinerary')} 
            icon={Calendar} 
            label="行程" 
          />
          <TabButton 
            active={activeTab === 'explore'} 
            onClick={() => setActiveTab('explore')} 
            icon={List} 
            label="探索" 
          />
          <TabButton 
            active={activeTab === 'guide'} 
            onClick={() => setActiveTab('guide')} 
            icon={Settings} 
            label="導遊" 
          />
          <TabButton 
            active={activeTab === 'tools'} 
            onClick={() => setActiveTab('tools')} 
            icon={Briefcase} 
            label="工具" 
          />
        </div>
      </nav>
    </div>
  );
}

export default App;