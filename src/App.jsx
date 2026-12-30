
import { useState, useEffect } from 'react'
import {
  Car, ShieldCheck, Activity, Radar, Wind,
  Gauge, Eye, CircleDot, Play, RotateCcw,
  ChevronRight, Menu, Zap, Info
} from 'lucide-react'
import './App.css'
import Car3D from './Car3D'
import AEBSimulation3D from './AEBSimulation3D'
import AESSimulation3D from './AESSimulation3D'
import ABSSimulation3D from './ABSSimulation3D'
import ESPSimulation3D from './ESPSimulation3D'
import SRSSimulation3D from './SRSSimulation3D'
import ACCSimulation3D from './ACCSimulation3D'
import LKASimulation3D from './LKASimulation3D'
import BSMSimulation3D from './BSMSimulation3D'
import TPMSSimulation3D from './TPMSSimulation3D'
import DriverView from './DriverView'
const systems = [
  {
    id: 'AEB',
    name: 'Phanh khẩn cấp tự động',
    short: 'Automatic Emergency Braking',
    icon: ShieldCheck,
    desc: 'Phát hiện nguy cơ va chạm phía trước và hỗ trợ phanh tự động.',
    principle: 'Camera và radar nhận diện vật cản, đánh giá nguy cơ va chạm và cảnh báo hoặc hỗ trợ phanh.'
  },
  {
    id: 'AES',
    name: 'Đánh lái khẩn cấp tránh chướng ngại vật',
    short: 'Automatic Emergency Steering',
    icon: Zap,
    desc: 'Tự động điều khiển hướng lái để tránh chướng ngại vật khi có nguy cơ va chạm.',
    principle: 'Camera và radar phát hiện vật cản, ECU đánh giá khoảng trống an toàn và điều khiển hệ thống lái để hỗ trợ xe tránh vật cản.'
  },
  {
    id: 'ABS',
    name: 'Chống bó cứng phanh',
    short: 'Anti-lock Braking System',
    icon: Gauge,
    desc: 'Giúp bánh xe hạn chế bị khóa khi phanh gấp.',
    principle: 'Cảm biến tốc độ bánh xe gửi dữ liệu đến ECU để điều chỉnh áp suất phanh.'
  },
  {
    id: 'ESP',
    name: 'Cân bằng điện tử',
    short: 'Electronic Stability Program',
    icon: Activity,
    desc: 'Hỗ trợ duy trì ổn định hướng chuyển động của xe.',
    principle: 'Hệ thống so sánh hướng lái với chuyển động thực tế để hỗ trợ điều chỉnh phanh.'
  },
  {
    id: 'SRS',
    name: 'Túi khí an toàn',
    short: 'Supplemental Restraint System',
    icon: Wind,
    desc: 'Hệ thống bảo vệ người ngồi khi xảy ra va chạm.',
    principle: 'Cảm biến va chạm gửi tín hiệu đến bộ điều khiển túi khí.'
  },
  {
    id: 'ACC',
    name: 'Kiểm soát hành trình thích ứng',
    short: 'Adaptive Cruise Control',
    icon: Radar,
    desc: 'Hỗ trợ duy trì tốc độ và khoảng cách với xe phía trước.',
    principle: 'Radar hoặc camera theo dõi phương tiện phía trước.'
  },
  {
    id: 'LKA',
    name: 'Hỗ trợ giữ làn đường',
    short: 'Lane Keeping Assist',
    icon: Eye,
    desc: 'Hỗ trợ nhận diện vạch kẻ đường và giữ xe trong làn.',
    principle: 'Camera phía trước nhận diện vạch kẻ đường và hỗ trợ điều chỉnh hướng lái.'
  },
  {
    id: 'BSM',
    name: 'Cảnh báo điểm mù',
    short: 'Blind Spot Monitoring',
    icon: Radar,
    desc: 'Phát hiện phương tiện trong vùng điểm mù.',
    principle: 'Cảm biến radar theo dõi khu vực hai bên và phía sau xe.'
  },
  {
    id: 'TPMS',
    name: 'Giám sát áp suất lốp',
    short: 'Tire Pressure Monitoring System',
    icon: CircleDot,
    desc: 'Theo dõi áp suất lốp và cảnh báo khi bất thường.',
    principle: 'Cảm biến đo áp suất lốp gửi dữ liệu về bộ điều khiển.'
  }
]

const aebSteps = [
  {
    title: 'BƯỚC 1: PHÁT HIỆN VẬT CẢN',
    description:
      'Camera và radar phía trước phát hiện phương tiện hoặc vật cản trên đường.',
    status: 'CAMERA + RADAR ĐANG QUÉT'
  },
  {
    title: 'BƯỚC 2: ĐÁNH GIÁ NGUY CƠ',
    description:
      'Bộ điều khiển phân tích khoảng cách, tốc độ tương đối và nguy cơ va chạm.',
    status: 'PHÂN TÍCH NGUY CƠ VA CHẠM'
  },
  {
    title: 'BƯỚC 3: CẢNH BÁO NGƯỜI LÁI',
    description:
      'Hệ thống phát cảnh báo để người lái chú ý và chủ động xử lý tình huống.',
    status: 'CẢNH BÁO NGUY HIỂM'
  },
  {
    title: 'BƯỚC 4: KÍCH HOẠT PHANH',
    description:
      'Nếu nguy cơ va chạm vẫn tồn tại và người lái không phản ứng phù hợp, hệ thống hỗ trợ phanh khẩn cấp.',
    status: 'HỖ TRỢ PHANH KHẨN CẤP'
  },
  {
    title: 'BƯỚC 5: GIẢM TỐC VÀ DỪNG XE',
    description:
      'Xe giảm tốc hoặc dừng lại để tránh va chạm hay giảm mức độ nghiêm trọng của va chạm.',
    status: 'HOÀN TẤT MÔ PHỎNG'
  }
]

const aesSteps = [
  {
    title: 'BƯỚC 1: PHÁT HIỆN CHƯỚNG NGẠI VẬT',
    description: 'Camera và radar phát hiện vật cản xuất hiện phía trước xe.',
    status: 'CAMERA + RADAR ĐANG QUÉT'
  },
  {
    title: 'BƯỚC 2: PHÂN TÍCH HƯỚNG TRÁNH',
    description: 'ECU đánh giá khoảng cách và xác định khoảng trống an toàn để tránh vật cản.',
    status: 'ECU ĐANG TÍNH TOÁN HƯỚNG TRÁNH'
  },
  {
    title: 'BƯỚC 3: KÍCH HOẠT ĐÁNH LÁI',
    description: 'Hệ thống điều khiển lái hỗ trợ đánh lái để xe chuyển hướng tránh vật cản.',
    status: 'ĐANG ĐÁNH LÁI KHẨN CẤP'
  },
  {
    title: 'BƯỚC 4: XE VƯỢT QUA VẬT CẢN',
    description: 'Xe di chuyển qua vị trí có chướng ngại vật trong khi duy trì khoảng cách an toàn.',
    status: 'ĐANG TRÁNH CHƯỚNG NGẠI VẬT'
  },
  {
    title: 'BƯỚC 5: TRỞ LẠI HƯỚNG DI CHUYỂN',
    description: 'Xe điều chỉnh hướng lái và tiếp tục hành trình ổn định.',
    status: 'HOÀN TẤT MÔ PHỎNG AES'
  }
]
const absSteps = [
  {
    title: 'BƯỚC 1: BẮT ĐẦU PHANH GẤP',
    description: 'Người lái đạp phanh mạnh, xe giảm tốc nhanh trên mặt đường.',
    status: 'PHANH ĐANG ĐƯỢC ĐẠP'
  },
  {
    title: 'BƯỚC 2: GIÁM SÁT TỐC ĐỘ BÁNH XE',
    description: 'Các cảm biến tốc độ theo dõi tốc độ quay của từng bánh xe.',
    status: 'CẢM BIẾN BÁNH XE ĐANG GỬI DỮ LIỆU'
  },
  {
    title: 'BƯỚC 3: PHÁT HIỆN NGUY CƠ BÓ CỨNG',
    description: 'Bộ điều khiển nhận ra bánh xe có xu hướng giảm tốc quá nhanh so với chuyển động của xe.',
    status: 'ECU PHÂN TÍCH NGUY CƠ BÓ CỨNG'
  },
  {
    title: 'BƯỚC 4: ĐIỀU CHỈNH ÁP SUẤT PHANH',
    description: 'Bộ điều khiển ABS điều chỉnh áp suất phanh theo chu kỳ để bánh xe không bị khóa cứng.',
    status: 'ĐANG ĐIỀU CHỈNH ÁP SUẤT PHANH'
  },
  {
    title: 'BƯỚC 5: DUY TRÌ ĐỘ BÁM VÀ ỔN ĐỊNH',
    description: 'Bánh xe tiếp tục quay trong khi xe giảm tốc, giúp người lái duy trì khả năng điều khiển hướng.',
    status: 'ABS DUY TRÌ ĐỘ BÁM ĐƯỜNG'
  }
]
const espSteps = [
  {
    title: 'BƯỚC 1: XE DI CHUYỂN ỔN ĐỊNH',
    description: 'Xe di chuyển theo hướng mà người lái điều khiển.',
    status: 'VEHICLE STABILITY NORMAL'
  },
  {
    title: 'BƯỚC 2: PHÁT HIỆN NGUY CƠ MẤT ỔN ĐỊNH',
    description: 'Cảm biến phát hiện xe có dấu hiệu trượt hoặc lệch khỏi hướng mong muốn.',
    status: 'LOSS OF STABILITY DETECTED'
  },
  {
    title: 'BƯỚC 3: ECU PHÂN TÍCH CHUYỂN ĐỘNG',
    description: 'Bộ điều khiển so sánh góc lái với chuyển động thực tế của xe.',
    status: 'ECU ANALYZING VEHICLE MOTION'
  },
  {
    title: 'BƯỚC 4: CAN THIỆP PHANH TỪNG BÁNH',
    description: 'ESP điều chỉnh lực phanh tại từng bánh xe để hỗ trợ đưa xe về hướng ổn định.',
    status: 'INDIVIDUAL WHEEL BRAKING'
  },
  {
    title: 'BƯỚC 5: XE LẤY LẠI CÂN BẰNG',
    description: 'Xe dần ổn định và duy trì hướng chuyển động mong muốn.',
    status: 'VEHICLE STABILITY RESTORED'
  }
  ];
  const srsSteps = [
  {
    title: 'BƯỚC 1: XE DI CHUYỂN BÌNH THƯỜNG',
    description: 'Hệ thống SRS luôn ở trạng thái sẵn sàng.',
    status: 'SRS SYSTEM READY'
  },
  {
    title: 'BƯỚC 2: PHÁT HIỆN VA CHẠM',
    description: 'Cảm biến va chạm ghi nhận lực giảm tốc bất thường.',
    status: 'COLLISION DETECTED'
  },
  {
    title: 'BƯỚC 3: ECU KÍCH HOẠT SRS',
    description: 'Bộ điều khiển đánh giá tín hiệu và kích hoạt bộ thổi khí.',
    status: 'SRS ECU ACTIVATED'
  },
  {
    title: 'BƯỚC 4: TÚI KHÍ BUNG RA',
    description: 'Túi khí nhanh chóng được bơm phồng để tạo vùng đệm.',
    status: 'AIRBAG DEPLOYMENT'
  },
  {
    title: 'BƯỚC 5: BẢO VỆ NGƯỜI NGỒI',
    description: 'Túi khí hỗ trợ giảm lực tác động lên người ngồi.',
    status: 'OCCUPANT PROTECTION'
  }
]
function App() {
const [selected, setSelected] = useState('AEB')
const [running, setRunning] = useState(false)
const [menuOpen, setMenuOpen] = useState(false)
const [stepIndex, setStepIndex] = useState(-1)
const [autoMode, setAutoMode] = useState(false)

  const current = systems.find(item => item.id === selected)
  const Icon = current.icon
  // Tự động chuyển qua 5 giai đoạn AEB
// Tự động chuyển qua 5 giai đoạn mô phỏng
useEffect(() => {
  if (!['AEB', 'AES', 'ABS', 'ESP', 'SRS'].includes(selected) || !autoMode) return

  if (stepIndex >= 4) {
    setAutoMode(false)
    setRunning(false)
    return
  }

  const timer = setTimeout(() => {
    setStepIndex(prev => Math.min(prev + 1, 4))
  }, selected === 'AEB' || selected === 'AES' ? 3200 : 1800)

  return () => clearTimeout(timer)
}, [autoMode, selected, stepIndex])
function selectSystem(id) {
  setSelected(id)
  setRunning(false)
  setAutoMode(false)
  setStepIndex(-1)
  setMenuOpen(false)
}

return (
  <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><Car size={25} /></div>
          <div>
            <h2>CAR SAFETY <span>3D</span></h2>
            <small>VEHICLE SAFETY LEARNING SYSTEM</small>
          </div>
        </div>

        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>
          <Menu />
        </button>

        <nav className={menuOpen ? 'nav open' : 'nav'}>
          <a href="#home">Trang chủ</a>
          <a href="#systems">Hệ thống an toàn</a>
          <a href="#simulation">Mô phỏng</a>
          <a href="#about">Giới thiệu</a>
        </nav>

        <div className="status">
          <span className="status-dot"></span>
          HỆ THỐNG HOẠT ĐỘNG
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span></span> CÔNG NGHỆ AN TOÀN Ô TÔ
            </div>

            <h1>
              KHÁM PHÁ CÔNG NGHỆ
              <br />
              <span>AN TOÀN TRÊN Ô TÔ</span>
            </h1>

            <p>
              Tìm hiểu cấu tạo, nguyên lý hoạt động và mô phỏng
              các hệ thống an toàn hiện đại trên ô tô.
            </p>

            <a href="#systems" className="primary-button">
              KHÁM PHÁ NGAY <ChevronRight size={18} />
            </a>

            <div className="hero-stats">
              <div><strong>09</strong><small>HỆ THỐNG</small></div>
              <div><strong>3D</strong><small>MÔ PHỎNG</small></div>
              <div><strong>100%</strong><small>HỌC TẬP</small></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="glow"></div>
            <Car3D />
            <div className="radar-circle"></div>
            <div className="floating-tag tag-one">RADAR SENSOR</div>
            <div className="floating-tag tag-two">SAFETY SYSTEM</div>
            <div className="visual-caption">SMART VEHICLE TECHNOLOGY</div>
          </div>
        </section>

        <section className="section" id="systems">
          <div className="section-heading">
            <div>
              <span className="eyebrow">LEARNING MODULES</span>
              <h2>CÁC HỆ THỐNG AN TOÀN</h2>
              <p>Lựa chọn một hệ thống để tìm hiểu chi tiết.</p>
            </div>
            <span className="module-count">09 MODULES</span>
          </div>

          <div className="system-grid">
            {systems.map((item, index) => {
              const SystemIcon = item.icon
              return (
                <button
                  className={selected === item.id ? 'system-card active' : 'system-card'}
                  key={item.id}
                  onClick={() => selectSystem(item.id)}
                >
                  <div className="card-top">
                    <span className="system-icon"><SystemIcon size={25} /></span>
                    <span className="system-number">0{index + 1}</span>
                  </div>
                  <h3>{item.name}</h3>
                  <p>{item.short}</p>
                  <div className="card-bottom">
                    <span>{item.id}</span>
                    <ChevronRight size={18} />
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        <section className="simulation-section" id="simulation">
          <div className="section-heading">
            <div>
              <span className="eyebrow">INTERACTIVE SIMULATION</span>
              <h2>MÔ PHỎNG HOẠT ĐỘNG</h2>
              <p>Khám phá nguyên lý hoạt động của từng hệ thống.</p>
            </div>
            <span className="live-label">● EDUCATION MODE</span>
          </div>

          <div className="simulation-layout">
            <div className="simulation-screen">
              <div className="screen-header">
                <span><span className="status-dot"></span> SIMULATION VIEW</span>
                <span>MODULE: {selected}</span>
              </div>

              <div className={`simulation-scene ${
  selected === 'TPMS' ? 'tpms-active' : ''
} ${
  ['AEB', 'AES', 'ABS', 'ESP'].includes(selected) && stepIndex >= 0
    ? `${selected.toLowerCase()}-stage-${stepIndex + 1}`
    : ''
}`}>
                <div className="scene-grid"></div>
                <div className="scene-radar"></div>
                {selected === 'AEB' ? (
  <AEBSimulation3D stepIndex={stepIndex} />
) : selected === 'AES' ? (
  <>
    <AESSimulation3D stepIndex={stepIndex} />

    <div className="aes-driver-view">
      <DriverView stepIndex={stepIndex} />
    </div>
  </>
) : selected === 'ABS' ? (
  <ABSSimulation3D stepIndex={stepIndex} />
) : selected === 'ESP' ? (
  <ESPSimulation3D stepIndex={stepIndex} />
) : selected === 'SRS' ? (
  <SRSSimulation3D stepIndex={stepIndex} />
) : selected === 'ACC' ? (
  <ACCSimulation3D running={running} />
) : selected === 'LKA' ? (
  <LKASimulation3D running={running} />
) : selected === 'BSM' ? (
  <BSMSimulation3D running={running} />
) : selected === 'TPMS' ? (
  <div className="tpms-scroll-area">
    <TPMSSimulation3D running={running} />
  </div>
) : (
  <div className="scene-car">
    <Car size={115} strokeWidth={1} />
  </div>
)}
                <div className="scene-obstacle">
                  <div className="obstacle-box"></div>
                  <span>VẬT CẢN</span>
                </div>
                {running && (
                  <div className="simulation-alert">
                    <Zap size={17} /> ĐANG MÔ PHỎNG: {selected}
                  </div>
                )}
                {!running && <div className="scene-hint">SẴN SÀNG MÔ PHỎNG</div>}
              </div>
{['AEB', 'AES', 'ABS', 'ESP', 'SRS'].includes(selected) && stepIndex >= 0 && (
  <div className="aeb-step-panel">
    <div className="aeb-step-progress">
      GIAI ĐOẠN {stepIndex + 1} / 5
    </div>

   <h3>{(selected === 'AEB'
  ? aebSteps
  : selected === 'AES'
    ? aesSteps
    : selected === 'ABS'
    ? absSteps
    : selected === 'ESP'
      ? espSteps
      : srsSteps)[stepIndex].title}</h3>

<p>{(selected === 'AEB'
  ? aebSteps
  : selected === 'ABS'
    ? absSteps
    : selected === 'ESP'
      ? espSteps
      : srsSteps)[stepIndex].description}</p>

<div className="aeb-step-status">
  {(selected === 'AEB'
    ? aebSteps
    : selected === 'ABS'
      ? absSteps
      : selected === 'ESP'
        ? espSteps
        : srsSteps)[stepIndex].status}
</div>

<div className="aeb-step-indicators">
  {(selected === 'AEB'
    ? aebSteps
    : selected === 'ABS'
      ? absSteps
      : selected === 'ESP'
        ? espSteps
        : srsSteps
  ).map((step, index) => (
    <span
      key={index}
      className={index <= stepIndex ? 'completed' : ''}
    >
      {index + 1}
    </span>
  ))}
</div>  </div>
)}




<div className="simulation-controls">
  {['AEB', 'AES', 'ABS', 'ESP', 'SRS'].includes(selected) ? (
    <>
      <button
        className="primary-button"
        disabled={!autoMode && stepIndex === 4}
        onClick={() => {
          if (autoMode) {
            setAutoMode(false)
          } else {
            if (stepIndex < 0 || stepIndex >= 4) {
              setStepIndex(0)
            }
            setRunning(true)
            setAutoMode(true)
          }
        }}
      >
        <Play size={16} />
        {autoMode
          ? 'TẠM DỪNG TỰ ĐỘNG'
          : stepIndex === 4
            ? 'ĐÃ HOÀN TẤT'
            : 'CHẠY TỰ ĐỘNG'}
      </button>

      <button
        className="primary-button"
        disabled={stepIndex >= 4}
        onClick={() => {
          setAutoMode(false)
          setRunning(true)
          setStepIndex(prev => Math.min(prev + 1, 4))
        }}
      >
        <ChevronRight size={16} />
        BƯỚC TIẾP THEO
      </button>
    </>
  ) : (
    <button
      className="primary-button"
      onClick={() => setRunning(!running)}
    >
      <Play size={16} />
      {running ? 'TẠM DỪNG' : 'BẮT ĐẦU MÔ PHỎNG'}
    </button>
  )}

  <button
    className="reset-button"
    onClick={() => {
      setAutoMode(false)
      setRunning(false)
      setStepIndex(-1)
    }}
  >
    <RotateCcw size={16} />
    ĐẶT LẠI
  </button>
</div>
    </div>
  </div>
  </section>
  </main>
</div>
)
}
export default App;