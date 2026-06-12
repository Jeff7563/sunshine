<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ระบบตั้งค่าข้อมูลโครงสร้างรูปทรง (Style Setup)</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts: Prompt & Sarabun for Premium Thai UI -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <!-- Lucide Icons for clean line icons -->
    <script src="https://unpkg.com/lucide@latest"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        brand: {
                            DEFAULT: '#F26F21',
                            light: '#FEF3EC',
                            hover: '#E05E12',
                            border: '#FDE4D3'
                        },
                        bgMain: '#F8FAFC'
                    },
                    fontFamily: {
                        sans: ['Prompt', 'Sarabun', 'sans-serif'],
                    }
                }
            }
        }
    </script>
    <style>
        body {
            font-family: 'Prompt', 'Sarabun', sans-serif;
            background-color: #F8FAFC;
        }
        /* Custom scrollbar for premium touch */
        ::-webkit-scrollbar {
            width: 6px;
            height: 6px;
        }
        ::-webkit-scrollbar-track {
            background: #f1f1f1;
        }
        ::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
        }
        /* Smooth transitions */
        .fade-enter {
            opacity: 0;
            transform: translateY(8px);
        }
        .fade-enter-active {
            opacity: 1;
            transform: translateY(0);
            transition: opacity 250ms ease-out, transform 250ms ease-out;
        }
    </style>
</head>
<body class="min-h-screen text-slate-800 antialiased flex flex-col justify-between">

    <!-- Top decorative bar -->
    <header class="bg-white border-b border-slate-100 py-3 px-6 flex justify-between items-center shadow-sm">
        <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-white font-bold text-lg">C</div>
            <span class="font-semibold text-slate-700 tracking-wide text-sm md:text-base">ระบบจัดการข้อมูลยานพาหนะ (Vehicle Master Config)</span>
        </div>
        <div class="flex items-center gap-2 text-xs text-slate-400">
            <span class="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>เชื่อมต่อระบบวิซาร์ดจัดเก็บข้อมูลสำเร็จ</span>
        </div>
    </header>

    <!-- Main Workspace Container -->
    <main class="max-w-[1440px] w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start flex-grow">
        
        <!-- ================== LEFT SIDEBAR WITH INTEGRATED STEP PROGRESS ================== -->
        <aside class="space-y-6 lg:col-span-1">
            
            <!-- PRODUCT SPECIFICATIONS GROUP -->
            <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-xs font-bold text-slate-400 tracking-wider uppercase">Product Specifications</h3>
                    <span class="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold uppercase">Steps 1-3</span>
                </div>
                <nav class="space-y-2">
                    <!-- Brand Setup Item -->
                    <button onclick="switchTab('brand-setup')" id="nav-brand-setup" class="w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 group">
                        <div class="flex items-center gap-3">
                            <!-- Progress circle with numbers injected here -->
                            <div id="indicator-brand-setup" class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 text-[11px] font-semibold"></div>
                            <span class="text-[14px] font-medium">Brand Setup</span>
                        </div>
                        <span id="badge-brand-setup" class="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center">3</span>
                    </button>

                    <!-- Model Setup Item -->
                    <button onclick="switchTab('model-setup')" id="nav-model-setup" class="w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 group">
                        <div class="flex items-center gap-3">
                            <!-- Progress circle with numbers injected here -->
                            <div id="indicator-model-setup" class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 text-[11px] font-semibold"></div>
                            <span class="text-[14px] font-medium">Model Setup</span>
                        </div>
                        <span id="badge-model-setup" class="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center">2</span>
                    </button>

                    <!-- Style Setup Item (Active State Default) -->
                    <button onclick="switchTab('style-setup')" id="nav-style-setup" class="w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 bg-brand-light text-brand group border border-brand-border/30">
                        <div class="flex items-center gap-3">
                            <!-- Progress circle with numbers injected here -->
                            <div id="indicator-style-setup" class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 text-[11px] font-semibold"></div>
                            <span class="text-[14px] font-semibold">Style Setup</span>
                        </div>
                        <span id="badge-style-setup" class="bg-brand text-white text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center shadow-sm shadow-brand/20">2</span>
                    </button>
                </nav>
            </div>

            <!-- PRODUCT ATTRIBUTES GROUP -->
            <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-xs font-bold text-slate-400 tracking-wider mb-4 uppercase">Product Attributes</h3>
                    <span class="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold uppercase">Steps 4-7</span>
                </div>
                <nav class="space-y-2">
                    <!-- Type Setup Item -->
                    <button onclick="switchTab('type-setup')" id="nav-type-setup" class="w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 group">
                        <div class="flex items-center gap-3">
                            <!-- Progress circle with numbers injected here -->
                            <div id="indicator-type-setup" class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 text-[11px] font-semibold"></div>
                            <span class="text-[14px] font-medium">Type Setup</span>
                        </div>
                        <span id="badge-type-setup" class="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center">2</span>
                    </button>

                    <!-- Color Setup Item -->
                    <button onclick="switchTab('color-setup')" id="nav-color-setup" class="w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 group">
                        <div class="flex items-center gap-3">
                            <!-- Progress circle with numbers injected here -->
                            <div id="indicator-color-setup" class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 text-[11px] font-semibold"></div>
                            <span class="text-[14px] font-medium">Color Setup</span>
                        </div>
                        <span id="badge-color-setup" class="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center">3</span>
                    </button>

                    <!-- Size Setup Item -->
                    <button onclick="switchTab('size-setup')" id="nav-size-setup" class="w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 group">
                        <div class="flex items-center gap-3">
                            <!-- Progress circle with numbers injected here -->
                            <div id="indicator-size-setup" class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 text-[11px] font-semibold"></div>
                            <span class="text-[14px] font-medium">Size Setup</span>
                        </div>
                        <span id="badge-size-setup" class="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center">2</span>
                    </button>

                    <!-- Grade Setup Item -->
                    <button onclick="switchTab('grade-setup')" id="nav-grade-setup" class="w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 group">
                        <div class="flex items-center gap-3">
                            <!-- Progress circle with numbers injected here -->
                            <div id="indicator-grade-setup" class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 text-[11px] font-semibold"></div>
                            <span class="text-[14px] font-medium">Grade Setup</span>
                        </div>
                        <span id="badge-grade-setup" class="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center">1</span>
                    </button>
                </nav>
            </div>
        </aside>

        <!-- ================== MAIN CONTENT CONTAINER ================== -->
        <section class="lg:col-span-3">

            <div class="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
                
                <!-- Card Header -->
                <div class="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-slate-100">
                    <div>
                        <!-- Flags / Badges -->
                        <div class="flex flex-wrap items-center gap-2 mb-3">
                            <span id="flow-badge-category" class="bg-brand-light text-brand text-[11px] font-bold px-2.5 py-1 rounded-md tracking-wider uppercase">STYLE SETUP</span>
                            <span class="bg-[#ECFDF5] text-[#10B981] text-[11px] font-medium px-2.5 py-1 rounded-md flex items-center gap-1.5">
                                <span class="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                                รายการกรอกข้อมูลใหม่
                            </span>
                        </div>
                        <!-- Main Title -->
                        <h1 class="text-xl md:text-2xl font-bold text-slate-800 mb-1" id="page-title">
                            เพิ่มข้อมูลประเภทโครงสร้างรูปทรง (Style) ใหม่
                        </h1>
                        <!-- Subtitle -->
                        <p class="text-xs md:text-sm text-slate-400 font-light" id="page-subtitle">
                            ตั้งค่าชื่อเครื่องหมายทางการค้า รหัสระบุ และสัญชาติผู้ผลิต
                        </p>
                    </div>

                    <!-- View All Button -->
                    <button onclick="openListViewModal()" class="flex items-center justify-center gap-2 bg-white hover:bg-brand-light border border-brand text-brand hover:text-brand-hover px-4 py-2.5 rounded-xl text-[13px] md:text-[14px] font-semibold transition-all duration-150 shadow-sm self-start">
                        <i data-lucide="list-collapse" class="w-4 h-4"></i>
                        <span>ดูรายการข้อมูลปัจจุบัน (<span id="total-styles-count">2</span> รายการ)</span>
                    </button>
                </div>

                <!-- Form Section (Fields dynamically replaced by step via JS) -->
                <form id="style-setup-form" onsubmit="handleFormSubmit(event)" class="mt-6 space-y-6">
                    
                    <!-- Dynamic form container with transition effect -->
                    <div id="dynamic-form-fields" class="space-y-6">
                        <!-- Default inputs (Style Setup fields as requested in Image) -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div class="space-y-2">
                                <label class="block text-xs md:text-sm font-semibold text-slate-700">
                                    ชื่อสไตล์ (TH) <span class="text-rose-500">*</span>
                                </label>
                                <input type="text" id="style-name-th" placeholder="เช่น รถกระบะ 4 ประตู" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                            </div>
                            <div class="space-y-2">
                                <label class="block text-xs md:text-sm font-semibold text-slate-700">
                                    ชื่อสไตล์ (EN) <span class="text-rose-500">*</span>
                                </label>
                                <input type="text" id="style-name-en" placeholder="เช่น Double Cab" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                            </div>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div class="space-y-2">
                                <label class="block text-xs md:text-sm font-semibold text-slate-700">
                                    รหัสสไตล์ตัวรถ (STYLE CODE) <span class="text-rose-500">*</span>
                                </label>
                                <input type="text" id="style-code" placeholder="เช่น PICKUP-DBL" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all uppercase">
                            </div>
                            <div class="space-y-2">
                                <label class="block text-xs md:text-sm font-semibold text-slate-700">
                                    ประเภทกลุ่มโครงสร้างย่อย
                                </label>
                                <input type="text" id="sub-group-type" placeholder="เช่น Truck" class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                            </div>
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">
                                รายละเอียด / บันทึกเพิ่มเติม
                            </label>
                            <textarea id="description" rows="4" placeholder="คำอธิบายสเปก หรือรายละเอียดอื่นๆ ที่ต้องการบันทึกเก็บไว้ใช้งานร่วมกัน..." class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all resize-y"></textarea>
                        </div>
                    </div>

                    <!-- Toggle Switch Component -->
                    <div id="active-status-wrapper" class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <div>
                            <h4 class="text-xs md:text-sm font-semibold text-slate-800">เปิดใช้งานข้อมูลทันที (Active Status)</h4>
                            <p class="text-xs text-slate-400 font-light mt-0.5">ข้อมูลที่ปิดใช้งานชั่วคราวจะไม่สามารถนำไปเปิดใช้ในหน้าต่างระบบการขายอื่นได้</p>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer select-none self-start sm:self-center">
                            <input type="checkbox" id="active-status" class="sr-only peer" checked>
                            <div class="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand"></div>
                        </label>
                    </div>

                    <!-- Row 5: Action Buttons footer -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
                        <div class="flex items-center gap-4">
                            <!-- Reset Button -->
                            <button 
                                type="button" 
                                onclick="resetFormWithFeedback()" 
                                class="text-xs md:text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors duration-150 py-1"
                            >
                                รีเซ็ตแบบฟอร์ม
                            </button>
                            
                            <!-- Previous Step Button -->
                            <button 
                                type="button"
                                id="btn-prev-step"
                                onclick="goToPreviousStep()"
                                class="hidden items-center gap-1.5 text-xs md:text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors duration-150 py-1 px-3 border border-slate-200 rounded-xl hover:bg-slate-50"
                            >
                                <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                <span>ย้อนกลับ</span>
                            </button>
                        </div>

                        <!-- Submit Buttons (Save only vs Save & Next) -->
                        <div class="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                            <!-- Save Only Button -->
                            <button 
                                type="button" 
                                onclick="saveOnly()" 
                                class="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-white hover:bg-brand-light border border-brand text-brand hover:text-brand-hover text-xs md:text-[14px] font-semibold px-5 py-3.5 rounded-xl transition-all duration-150 shadow-sm active:scale-95"
                            >
                                <i data-lucide="save" class="w-4 h-4"></i>
                                <span>บันทึกข้อมูลอย่างเดียว</span>
                            </button>

                            <!-- Submit / Next Step Button -->
                            <button 
                                type="submit" 
                                class="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover text-white text-xs md:text-[14px] font-semibold px-6 py-3.5 rounded-xl transition-all duration-150 shadow-md shadow-brand/20 active:scale-95"
                            >
                                <i id="submit-btn-icon" data-lucide="check" class="w-4.5 h-4.5"></i>
                                <span id="submit-btn-text">บันทึกข้อมูลและไปขั้นตอนถัดไป</span>
                            </button>
                        </div>
                    </div>

                </form>

            </div>
        </section>

    </main>

    <!-- Footer Copyright -->
    <footer class="text-center py-6 text-xs text-slate-400 bg-white border-t border-slate-100 mt-12">
        <p>© 2026 Vehicle Master Setup Platform. All rights reserved. มุ่งมั่นสร้างสรรค์ประสบการณ์ระดับพรีเมียม</p>
    </footer>

    <!-- ================== MODAL: VIEW ALL DATA ================== -->
    <div id="list-modal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 opacity-0 pointer-events-none transition-all duration-300">
        <div class="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl transform scale-95 transition-all duration-300" id="list-modal-card">
            <!-- Modal Header -->
            <div class="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                    <h3 class="font-bold text-slate-800 text-lg" id="modal-title">รายการข้อมูล</h3>
                    <p class="text-xs text-slate-400 font-light mt-0.5" id="modal-subtitle">แสดงข้อมูลรายการปัจจุบันที่จัดเก็บแล้ว</p>
                </div>
                <button onclick="closeListViewModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </div>
            <!-- Modal Body -->
            <div class="p-6">
                <div class="overflow-x-auto max-h-[350px] overflow-y-auto">
                    <table class="w-full text-left text-sm border-collapse">
                        <thead>
                            <tr class="border-b border-slate-100 text-slate-400 text-xs font-bold uppercase tracking-wider">
                                <th class="pb-3 pl-2">รหัส (CODE)</th>
                                <th class="pb-3">ชื่อรายการ (TH/EN)</th>
                                <th class="pb-3" id="table-th-extra">ข้อมูลพิเศษ</th>
                                <th class="pb-3 text-center">สถานะ</th>
                                <th class="pb-3 text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody id="styles-table-body" class="divide-y divide-slate-50">
                            <!-- Dynamically filled by JS -->
                        </tbody>
                    </table>
                </div>
                <!-- Empty State -->
                <div id="empty-state" class="hidden py-12 text-center">
                    <i data-lucide="package-open" class="w-12 h-12 text-slate-300 mx-auto mb-3"></i>
                    <p class="text-slate-400 text-sm">ไม่พบข้อมูลในระบบ สามารถกรอกเพิ่มผ่านฟอร์มได้ทันที</p>
                </div>
            </div>
            <!-- Modal Footer -->
            <div class="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
                <button onclick="closeListViewModal()" class="px-5 py-2.5 rounded-xl text-slate-500 hover:bg-slate-100 font-medium text-xs md:text-[14px] transition-colors">
                    ปิดหน้าต่าง
                </button>
            </div>
        </div>
    </div>

    <!-- ================== NOTIFICATION TOAST ================== -->
    <div id="toast" class="fixed bottom-6 right-6 z-50 bg-slate-900 text-white rounded-2xl shadow-xl p-4 flex items-center gap-3 transform translate-y-20 opacity-0 transition-all duration-300 max-w-sm">
        <div class="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0" id="toast-icon-container">
            <i data-lucide="check" class="w-4 h-4" id="toast-icon"></i>
        </div>
        <div>
            <h5 class="font-bold text-sm" id="toast-title">สำเร็จ!</h5>
            <p class="text-xs text-slate-300 mt-0.5" id="toast-desc">บันทึกข้อมูลสำเร็จ</p>
        </div>
    </div>

    <!-- Script logic -->
    <script>
        // Sequence list of the Wizard tabs
        const stepSequence = [
            'brand-setup',
            'model-setup',
            'style-setup',
            'type-setup',
            'color-setup',
            'size-setup',
            'grade-setup'
        ];

        // Multi-Step mock database store
        let database = {
            'brand-setup': [
                { code: "TOYOTA", nameTh: "โตโยต้า", nameEn: "Toyota", origin: "Japan", isActive: true },
                { code: "ISUZU", nameTh: "อีซูซุ", nameEn: "Isuzu", origin: "Japan", isActive: true },
                { code: "FORD", nameTh: "ฟอร์ด", nameEn: "Ford", origin: "USA", isActive: true }
            ],
            'model-setup': [
                { code: "HILUX-REVO", nameTh: "ไฮลักซ์ รีโว่", nameEn: "Hilux Revo", brand: "Toyota", isActive: true },
                { code: "D-MAX", nameTh: "ดีแมคซ์", nameEn: "D-Max", brand: "Isuzu", isActive: true }
            ],
            'style-setup': [
                { code: "PICKUP-DBL", nameTh: "รถกระบะ 4 ประตู", nameEn: "Double Cab", subGroup: "Truck", description: "ข้อมูลรถกระบะสี่ประตูมาตรฐานสากล", isActive: true },
                { code: "SUV-STD", nameTh: "รถยนต์อเนกประสงค์สมรรถนะสูง", nameEn: "Standard SUV", subGroup: "SUV", description: "ข้อมูลกลุ่มรถอเนกประสงค์ SUV ยอดนิยม", isActive: true }
            ],
            'type-setup': [
                { code: "INTERNAL-COMB", nameTh: "เครื่องยนต์สันดาปภายใน (ICE)", nameEn: "Combustion Engine", typeDesc: "เครื่องยนต์เชื้อเพลิงน้ำมันปกติ", isActive: true },
                { code: "BEV-ELECTRIC", nameTh: "ยานยนต์ไฟฟ้าแบตเตอรี่", nameEn: "Battery Electric Vehicle", typeDesc: "ใช้พลังงานไฟฟ้า 100%", isActive: true }
            ],
            'color-setup': [
                { code: "COLOR-WHT", nameTh: "ขาวมุก", nameEn: "Pearl White", colorVal: "#FFFFFF", isActive: true },
                { code: "COLOR-BLK", nameTh: "ดำไมก้า", nameEn: "Black Mica", colorVal: "#000000", isActive: true },
                { code: "COLOR-RED", nameTh: "แดงสปอร์ต", nameEn: "Sport Red", colorVal: "#E11D48", isActive: true }
            ],
            'size-setup': [
                { code: "SIZE-3.0", nameTh: "เครื่องยนต์ 3.0 ลิตร", nameEn: "3.0 Liters Engine", sizeSpec: "2999 cc", isActive: true },
                { code: "SIZE-2.4", nameTh: "เครื่องยนต์ 2.4 ลิตร", nameEn: "2.4 Liters Engine", sizeSpec: "2393 cc", isActive: true }
            ],
            'grade-setup': [
                { code: "GRADE-PREM", nameTh: "ตัวท็อปพรีเมียม", nameEn: "Premium Grade", gradeClass: "Class A", isActive: true }
            ]
        };

        // Active state tracker
        let currentTab = 'style-setup'; 

        // Initialize icons and tables on load
        window.onload = function() {
            lucide.createIcons();
            updateAllBadges();
            // Load current form default
            switchTab('style-setup');
        }

        // Sidebar Progress Indicator State Renderer (Numbered Circles)
        function updateSidebarProgress() {
            const currentIndex = stepSequence.indexOf(currentTab);

            stepSequence.forEach((stepId, index) => {
                const indicator = document.getElementById('indicator-' + stepId);
                if (!indicator) return;

                // Clear previous classes
                indicator.className = "w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 text-[11px] font-bold";
                indicator.innerHTML = '';

                // Always display step number (1 to 7)
                indicator.textContent = index + 1;

                if (index < currentIndex) {
                    // Completed Step: Orange circle with white step number
                    indicator.classList.add('bg-brand', 'border', 'border-brand', 'text-white', 'shadow-sm', 'shadow-brand/20');
                } else if (index === currentIndex) {
                    // Active Step: White background with orange border, orange step number and a premium halo ring
                    indicator.classList.add('bg-white', 'border-2', 'border-brand', 'text-brand', 'ring-4', 'ring-brand-light');
                } else {
                    // Upcoming Step: White background with light grey border and grey step number
                    indicator.classList.add('bg-white', 'border-2', 'border-slate-200', 'text-slate-400');
                }
            });
        }

        // Show / Hide Lists Modal
        function openListViewModal() {
            renderTableData();
            
            // Set Modal Titles based on tab
            const titles = {
                'brand-setup': { title: 'รายการข้อมูลแบรนด์ (Brands)', subtitle: 'แบรนด์ยานยนต์ทั้งหมดที่บันทึกไว้' },
                'model-setup': { title: 'รายการข้อมูลรุ่น (Models)', subtitle: 'รุ่นรถยนต์และโครงข่ายเชื่อมโยงแบรนด์' },
                'style-setup': { title: 'รายการโครงสร้างรูปทรง (Styles)', subtitle: 'สไตล์ตัวถังและโครงสร้างย่อยของรถทั้งหมด' },
                'type-setup': { title: 'รายการประเภทรถ (Types)', subtitle: 'ประเภททางเทคโนโลยีเชื้อเพลิงและตัวถัง' },
                'color-setup': { title: 'รายการสีตัวรถ (Colors)', subtitle: 'รหัสสีทั้งหมดที่มีให้เลือกผลิต' },
                'size-setup': { title: 'รายการขนาดข้อมูล (Sizes)', subtitle: 'สเปกกระบอกสูบและขนาดตัวถังภายนอก' },
                'grade-setup': { title: 'รายการเกรดยานยนต์ (Grades)', subtitle: 'เกรดมาตรฐานสมรรถนะของรถ' }
            };

            const selectedInfo = titles[currentTab] || { title: 'รายการบันทึกข้อมูล', subtitle: 'ข้อมูลระบบยานพาหนะ' };
            document.getElementById('modal-title').textContent = selectedInfo.title;
            document.getElementById('modal-subtitle').textContent = selectedInfo.subtitle;

            const modal = document.getElementById('list-modal');
            const card = document.getElementById('list-modal-card');
            
            modal.classList.remove('opacity-0', 'pointer-events-none');
            card.classList.remove('scale-95');
            card.classList.add('scale-100');
        }

        function closeListViewModal() {
            const modal = document.getElementById('list-modal');
            const card = document.getElementById('list-modal-card');
            
            modal.classList.add('opacity-0', 'pointer-events-none');
            card.classList.remove('scale-100');
            card.classList.add('scale-95');
        }

        // Render table list view dynamically based on the current step
        function renderTableData() {
            const tbody = document.getElementById('styles-table-body');
            const emptyState = document.getElementById('empty-state');
            const extraHeader = document.getElementById('table-th-extra');
            tbody.innerHTML = '';

            const items = database[currentTab] || [];

            if (items.length === 0) {
                emptyState.classList.remove('hidden');
                return;
            } else {
                emptyState.classList.add('hidden');
            }

            // Define the extra field title
            const extraThTitles = {
                'brand-setup': 'ประเทศผู้ผลิต',
                'model-setup': 'แบรนด์หลัก',
                'style-setup': 'กลุ่มย่อย',
                'type-setup': 'คำอธิบายประเภท',
                'color-setup': 'รหัสสี Hex',
                'size-setup': 'สเปกจำเพาะ',
                'grade-setup': 'ระดับคลาส'
            };
            extraHeader.textContent = extraThTitles[currentTab] || 'ข้อมูลเพิ่มเติม';

            items.forEach((item, index) => {
                const tr = document.createElement('tr');
                tr.className = "hover:bg-slate-50/50 transition-colors";
                
                // Determine extra data display
                let extraData = '-';
                if (currentTab === 'brand-setup') extraData = item.origin;
                else if (currentTab === 'model-setup') extraData = item.brand;
                else if (currentTab === 'style-setup') extraData = item.subGroup;
                else if (currentTab === 'type-setup') extraData = item.typeDesc;
                else if (currentTab === 'color-setup') {
                    extraData = `<span class="inline-flex items-center gap-1.5 font-mono text-xs"><span class="w-3.5 h-3.5 rounded border" style="background-color: ${item.colorVal}"></span>${item.colorVal}</span>`;
                }
                else if (currentTab === 'size-setup') extraData = item.sizeSpec;
                else if (currentTab === 'grade-setup') extraData = item.gradeClass;

                tr.innerHTML = `
                    <td class="py-3.5 pl-2 font-mono text-xs font-semibold text-slate-600">${item.code}</td>
                    <td class="py-3.5">
                        <div class="text-[13px] font-semibold text-slate-700">${item.nameTh}</div>
                        <div class="text-[11px] text-slate-400 font-light">${item.nameEn}</div>
                    </td>
                    <td class="py-3.5 text-xs text-slate-500 font-medium">${extraData}</td>
                    <td class="py-3.5 text-center">
                        <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${item.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}">
                            ${item.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </td>
                    <td class="py-3.5 text-center">
                        <button onclick="deleteRecord(${index})" class="text-slate-300 hover:text-rose-500 transition-colors p-1 rounded-lg">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            lucide.createIcons();
        }

        // Delete a record from specific tab table
        function deleteRecord(index) {
            database[currentTab].splice(index, 1);
            updateAllBadges();
            renderTableData();
            showToast("ลบข้อมูลสำเร็จ", "ลบรายการเรียบร้อยแล้วจากหน้าระบบหลัก", "error");
        }

        // Update badges across all sidebar menus
        function updateAllBadges() {
            stepSequence.forEach(tab => {
                const count = database[tab] ? database[tab].length : 0;
                
                // Update badge in sidebar
                const badge = document.getElementById('badge-' + tab);
                if (badge) {
                    badge.textContent = count;
                }

                // If it is current tab, update the modal triggering button count
                if (tab === currentTab) {
                    const viewBtnSpan = document.querySelector('button[onclick="openListViewModal()"] span');
                    if (viewBtnSpan) {
                        viewBtnSpan.textContent = `ดูรายการข้อมูลปัจจุบัน (${count} รายการ)`;
                    }
                }
            });
        }

        // Dynamic Wizard form renderer
        function renderFormFields(tabId) {
            const container = document.getElementById('dynamic-form-fields');
            container.innerHTML = ''; // Clear prior fields
            
            // Generate form layout dynamically with standard premium styling
            let html = '';

            if (tabId === 'brand-setup') {
                html = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อแบรนด์ (TH) <span class="text-rose-500">*</span></label>
                            <input type="text" id="brand-name-th" placeholder="เช่น โตโยต้า" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อแบรนด์ (EN) <span class="text-rose-500">*</span></label>
                            <input type="text" id="brand-name-en" placeholder="เช่น Toyota" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">รหัสแบรนด์ (BRAND CODE) <span class="text-rose-500">*</span></label>
                            <input type="text" id="brand-code" placeholder="เช่น TOYOTA" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all uppercase">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">สัญชาติผู้ผลิต / ประเทศต้นกำเนิด <span class="text-rose-500">*</span></label>
                            <input type="text" id="brand-origin" placeholder="เช่น Japan, Germany, USA" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                `;
            } else if (tabId === 'model-setup') {
                html = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อรุ่นรถยนต์ (TH) <span class="text-rose-500">*</span></label>
                            <input type="text" id="model-name-th" placeholder="เช่น ไฮลักซ์ รีโว่" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อรุ่นรถยนต์ (EN) <span class="text-rose-500">*</span></label>
                            <input type="text" id="model-name-en" placeholder="เช่น Hilux Revo" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">รหัสรุ่น (MODEL CODE) <span class="text-rose-500">*</span></label>
                            <input type="text" id="model-code" placeholder="เช่น REVO-2026" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all uppercase">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">แบรนด์หลักของรุ่นนี้ <span class="text-rose-500">*</span></label>
                            <select id="model-brand" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                                <option value="">เลือกแบรนด์รถยนต์</option>
                                <option value="Toyota" selected>Toyota</option>
                                <option value="Isuzu">Isuzu</option>
                                <option value="Ford">Ford</option>
                                <option value="Honda">Honda</option>
                            </select>
                        </div>
                    </div>
                `;
            } else if (tabId === 'style-setup') {
                // Style Setup Form - EXACT MATCH TO IMAGE
                html = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อสไตล์ (TH) <span class="text-rose-500">*</span></label>
                            <input type="text" id="style-name-th" placeholder="เช่น รถกระบะ 4 ประตู" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อสไตล์ (EN) <span class="text-rose-500">*</span></label>
                            <input type="text" id="style-name-en" placeholder="เช่น Double Cab" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">รหัสสไตล์ตัวรถ (STYLE CODE) <span class="text-rose-500">*</span></label>
                            <input type="text" id="style-code" placeholder="เช่น PICKUP-DBL" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all uppercase">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ประเภทกลุ่มโครงสร้างย่อย</label>
                            <input type="text" id="sub-group-type" placeholder="เช่น Truck" class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                    <div class="space-y-2">
                        <label class="block text-xs md:text-sm font-semibold text-slate-700">รายละเอียด / บันทึกเพิ่มเติม</label>
                        <textarea id="description" rows="4" placeholder="คำอธิบายสเปก หรือรายละเอียดอื่นๆ ที่ต้องการบันทึกเก็บไว้ใช้งานร่วมกัน..." class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all resize-y"></textarea>
                    </div>
                `;
            } else if (tabId === 'type-setup') {
                html = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อประเภทระบบเชื้อเพลิง (TH) <span class="text-rose-500">*</span></label>
                            <input type="text" id="type-name-th" placeholder="เช่น ยานยนต์ไฟฟ้าแบตเตอรี่" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อประเภทระบบเชื้อเพลิง (EN) <span class="text-rose-500">*</span></label>
                            <input type="text" id="type-name-en" placeholder="เช่น Battery Electric Vehicle" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">รหัสประเภท (TYPE CODE) <span class="text-rose-500">*</span></label>
                            <input type="text" id="type-code" placeholder="เช่น BEV-ELECTRIC" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all uppercase">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">คำอธิบายเพิ่มเติมเกี่ยวกับเทคโนโลยี</label>
                            <input type="text" id="type-desc" placeholder="เช่น เทคโนโลยีขับเคลื่อนระบบไฟฟ้า มอเตอร์คู่" class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                `;
            } else if (tabId === 'color-setup') {
                html = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อสีพ่นตัวถัง (TH) <span class="text-rose-500">*</span></label>
                            <input type="text" id="color-name-th" placeholder="เช่น ดำไมก้า" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อสีพ่นตัวถัง (EN) <span class="text-rose-500">*</span></label>
                            <input type="text" id="color-name-en" placeholder="เช่น Black Mica" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">รหัสรหัสสีโรงงาน (COLOR CODE) <span class="text-rose-500">*</span></label>
                            <input type="text" id="color-code" placeholder="เช่น COLOR-BLK" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all uppercase">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">เลือกค่ารหัสสี Hex (Color Value)</label>
                            <div class="flex items-center gap-3">
                                <input type="color" id="color-hex-picker" value="#000000" oninput="document.getElementById('color-hex').value = this.value" class="w-12 h-11 rounded-lg border border-slate-200 cursor-pointer p-1">
                                <input type="text" id="color-hex" value="#000000" placeholder="#000000" class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                            </div>
                        </div>
                    </div>
                `;
            } else if (tabId === 'size-setup') {
                html = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">คำจำกัดความขนาด (TH) <span class="text-rose-500">*</span></label>
                            <input type="text" id="size-name-th" placeholder="เช่น เครื่องยนต์ 2.4 ลิตร" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">คำจำกัดความขนาด (EN) <span class="text-rose-500">*</span></label>
                            <input type="text" id="size-name-en" placeholder="เช่น 2.4 Liters Engine" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">รหัสขนาด (SIZE CODE) <span class="text-rose-500">*</span></label>
                            <input type="text" id="size-code" placeholder="เช่น SIZE-2.4" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all uppercase">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ขนาดความจุกระบอกสูบระบุ (cc / ขนาดกว้าง-ยาว-สูง)</label>
                            <input type="text" id="size-spec" placeholder="เช่น 2393 cc" class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                `;
            } else if (tabId === 'grade-setup') {
                html = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อเกรดย่อย (TH) <span class="text-rose-500">*</span></label>
                            <input type="text" id="grade-name-th" placeholder="เช่น ตัวท็อปพรีเมียม" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ชื่อเกรดย่อย (EN) <span class="text-rose-500">*</span></label>
                            <input type="text" id="grade-name-en" placeholder="เช่น Premium Grade" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">รหัสเกรดตัวรถ (GRADE CODE) <span class="text-rose-500">*</span></label>
                            <input type="text" id="grade-code" placeholder="เช่น GRADE-PREM" required class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all uppercase">
                        </div>
                        <div class="space-y-2">
                            <label class="block text-xs md:text-sm font-semibold text-slate-700">ระดับคลาสยานพาหนะ (Grade Class)</label>
                            <input type="text" id="grade-class" placeholder="เช่น Class A, Class B" class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all">
                        </div>
                    </div>
                `;
            }

            container.innerHTML = html;
            
            // Add subtle entry fade transition
            container.classList.remove('fade-enter-active');
            container.classList.add('fade-enter');
            setTimeout(() => {
                container.classList.remove('fade-enter');
                container.classList.add('fade-enter-active');
            }, 50);
        }

        // Action Trigger: Go to previous step
        function goToPreviousStep() {
            const currentIndex = stepSequence.indexOf(currentTab);
            if (currentIndex > 0) {
                switchTab(stepSequence[currentIndex - 1]);
            }
        }

        // Tab switcher simulator
        function switchTab(tabId) {
            // Remove active classes from old tab
            const previousTabButton = document.getElementById('nav-' + currentTab);
            if (previousTabButton) {
                previousTabButton.className = "w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 group";
                
                const badge = previousTabButton.querySelector('span:last-child');
                if (badge) {
                    badge.className = "bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center";
                }
            }

            // Set new active classes
            currentTab = tabId;
            const activeTabButton = document.getElementById('nav-' + tabId);
            if (activeTabButton) {
                activeTabButton.className = "w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 bg-brand-light text-brand group border border-brand-border/30";
                
                const badge = activeTabButton.querySelector('span:last-child');
                if (badge) {
                    badge.className = "bg-brand text-white text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center shadow-sm shadow-brand/20";
                }
            }

            // Adjust layout headers
            const pageTitle = document.getElementById('page-title');
            const pageSubtitle = document.getElementById('page-subtitle');
            const flowBadgeCategory = document.getElementById('flow-badge-category');
            
            const titlesMap = {
                'brand-setup': { title: 'เพิ่มข้อมูลแบรนด์หลัก (Brand Setup)', subtitle: 'ตั้งค่าชื่อแบรนด์บริษัทผู้ผลิต และประเทศต้นกำเนิดที่ถูกต้องทางการค้า', badge: 'BRAND SETUP' },
                'model-setup': { title: 'เพิ่มข้อมูลรุ่นย่อย (Model Setup)', subtitle: 'จับคู่อยู่ภายใต้แบรนด์บริษัทหลัก เพื่ออำนวยความสะดวกในสัญญาสั่งผลิต', badge: 'MODEL SETUP' },
                'style-setup': { title: 'เพิ่มข้อมูลประเภทโครงสร้างรูปทรง (Style) ใหม่', subtitle: 'ตั้งค่าชื่อเครื่องหมายทางการค้า รหัสระบุ และสัญชาติผู้ผลิต', badge: 'STYLE SETUP' },
                'type-setup': { title: 'เพิ่มข้อมูลกลุ่มประเภทเครื่องยนต์ (Type Setup)', subtitle: 'กำหนดเทคโนโลยีพลังงานไฟฟ้า พลังงานไฮบริด หรือเชื้อเพลิงน้ำมันปกติ', badge: 'TYPE SETUP' },
                'color-setup': { title: 'เพิ่มข้อมูลสีพ่นภายนอกและโค้ดสี (Color Setup)', subtitle: 'บันทึกประวัติค่าเฉดสี Hex และชื่อสีจำหน่ายเฉพาะในโรงงาน', badge: 'COLOR SETUP' },
                'size-setup': { title: 'เพิ่มข้อมูลขนาดกระบอกสูบภายนอก (Size Setup)', subtitle: 'ตั้งค่ารหัสขนาดเครื่องยนต์หรือขอบล้อรวมถึงระยะมิติตัวรถ', badge: 'SIZE SETUP' },
                'grade-setup': { title: 'เพิ่มเกรดยานยนต์และมาตรฐาน (Grade Setup)', subtitle: 'กำหนดคลาสรุ่นท็อป ตัวเลือกเกรดมาตรฐาน เพื่อกำหนดโครงสร้างราคาขาย', badge: 'GRADE SETUP' }
            };

            const config = titlesMap[tabId] || { title: 'ตั้งค่าผลิตภัณฑ์ใหม่', subtitle: 'ระบุข้อมูลให้ครบถ้วนในวิซาร์ด', badge: 'SYSTEM SETUP' };
            pageTitle.textContent = config.title;
            pageSubtitle.textContent = config.subtitle;
            flowBadgeCategory.textContent = config.badge;

            // Render Dynamic form inputs
            renderFormFields(tabId);

            // Update Dynamic Sidebar Progress indicators
            updateSidebarProgress();

            // Control Footer Buttons based on current index
            const btnPrev = document.getElementById('btn-prev-step');
            const currentIndex = stepSequence.indexOf(tabId);
            if (currentIndex > 0) {
                btnPrev.classList.remove('hidden');
                btnPrev.classList.add('flex');
            } else {
                btnPrev.classList.remove('flex');
                btnPrev.classList.add('hidden');
            }

            // Adjust submit button behavior text
            const btnSubmitText = document.getElementById('submit-btn-text');
            const btnSubmitIcon = document.getElementById('submit-btn-icon');
            const totalSteps = stepSequence.length;
            if (currentIndex === totalSteps - 1) {
                btnSubmitText.textContent = "บันทึกและเสร็จสิ้นขั้นตอนทั้งหมด";
                btnSubmitIcon.setAttribute('data-lucide', 'shield-check');
            } else {
                btnSubmitText.textContent = "บันทึกและไปขั้นตอนถัดไป";
                btnSubmitIcon.setAttribute('data-lucide', 'check');
            }

            updateAllBadges();
            lucide.createIcons();
        }

        // Gather and validate inputs of current step fields
        function getValidatedFormData() {
            const form = document.getElementById('style-setup-form');
            if (!form.checkValidity()) {
                form.reportValidity();
                return null;
            }

            let newRecord = { isActive: document.getElementById('active-status').checked };

            if (currentTab === 'brand-setup') {
                newRecord.code = document.getElementById('brand-code').value.trim().toUpperCase();
                newRecord.nameTh = document.getElementById('brand-name-th').value.trim();
                newRecord.nameEn = document.getElementById('brand-name-en').value.trim();
                newRecord.origin = document.getElementById('brand-origin').value.trim();
            } else if (currentTab === 'model-setup') {
                newRecord.code = document.getElementById('model-code').value.trim().toUpperCase();
                newRecord.nameTh = document.getElementById('model-name-th').value.trim();
                newRecord.nameEn = document.getElementById('model-name-en').value.trim();
                newRecord.brand = document.getElementById('model-brand').value;
            } else if (currentTab === 'style-setup') {
                newRecord.code = document.getElementById('style-code').value.trim().toUpperCase();
                newRecord.nameTh = document.getElementById('style-name-th').value.trim();
                newRecord.nameEn = document.getElementById('style-name-en').value.trim();
                newRecord.subGroup = document.getElementById('sub-group-type').value.trim() || 'N/A';
                newRecord.description = document.getElementById('description').value.trim();
            } else if (currentTab === 'type-setup') {
                newRecord.code = document.getElementById('type-code').value.trim().toUpperCase();
                newRecord.nameTh = document.getElementById('type-name-th').value.trim();
                newRecord.nameEn = document.getElementById('type-name-en').value.trim();
                newRecord.typeDesc = document.getElementById('type-desc').value.trim() || 'N/A';
            } else if (currentTab === 'color-setup') {
                newRecord.code = document.getElementById('color-code').value.trim().toUpperCase();
                newRecord.nameTh = document.getElementById('color-name-th').value.trim();
                newRecord.nameEn = document.getElementById('color-name-en').value.trim();
                newRecord.colorVal = document.getElementById('color-hex').value.trim();
            } else if (currentTab === 'size-setup') {
                newRecord.code = document.getElementById('size-code').value.trim().toUpperCase();
                newRecord.nameTh = document.getElementById('size-name-th').value.trim();
                newRecord.nameEn = document.getElementById('size-name-en').value.trim();
                newRecord.sizeSpec = document.getElementById('size-spec').value.trim() || 'N/A';
            } else if (currentTab === 'grade-setup') {
                newRecord.code = document.getElementById('grade-code').value.trim().toUpperCase();
                newRecord.nameTh = document.getElementById('grade-name-th').value.trim();
                newRecord.nameEn = document.getElementById('grade-name-en').value.trim();
                newRecord.gradeClass = document.getElementById('grade-class').value.trim() || 'N/A';
            }

            return newRecord;
        }

        // SAVE ONLY (Does not progress the stepper index)
        function saveOnly() {
            const newRecord = getValidatedFormData();
            if (!newRecord) return; // Prevent saving if required validation fails

            if (!database[currentTab]) {
                database[currentTab] = [];
            }
            database[currentTab].unshift(newRecord);
            updateAllBadges();

            // Clear inputs and keep user on the same tab
            document.getElementById('style-setup-form').reset();
            
            showToast(
                "บันทึกข้อมูลเรียบร้อย", 
                `จัดเก็บรหัส ${newRecord.code} ลงข้อมูลสำเร็จ โดยคงสถานะอยู่ที่หน้านี้ต่อเพื่อความสะดวก`, 
                "success"
            );
        }

        // Submit form handler (SAVE & PROGRESS WIZARD STEP)
        function handleFormSubmit(e) {
            e.preventDefault();

            const newRecord = getValidatedFormData();
            if (!newRecord) return;

            if (!database[currentTab]) {
                database[currentTab] = [];
            }
            database[currentTab].unshift(newRecord);
            updateAllBadges();

            // Clear input forms
            document.getElementById('style-setup-form').reset();

            // Determine if there is a next step
            const currentIndex = stepSequence.indexOf(currentTab);
            const totalSteps = stepSequence.length;

            if (currentIndex < totalSteps - 1) {
                // Success feedback with progress shift
                showToast(
                    "บันทึกข้อมูลเรียบร้อย", 
                    `จัดเก็บรหัส ${newRecord.code} สำเร็จ และระบบกำลังนำท่านไปยังขั้นตอนถัดไป...`, 
                    "success"
                );
                
                // Shift screen tab to next Step sequentially after a subtle gap
                setTimeout(() => {
                    switchTab(stepSequence[currentIndex + 1]);
                }, 900);
            } else {
                // Last step logic
                showToast(
                    "เสร็จสมบูรณ์ระดับพรีเมียม!", 
                    "ระบบบันทึกข้อมูลและประกอบสายการตั้งค่าทั้งหมด 7 ขั้นตอนเรียบร้อยแล้ว", 
                    "success"
                );
                
                // Keep them on current tab but refresh display table
                renderTableData();
            }
        }

        // Reset with feedback animation
        function resetFormWithFeedback() {
            document.getElementById('style-setup-form').reset();
            showToast("รีเซ็ตเรียบร้อย", "ล้างค่าจากแบบฟอร์มขั้นตอนปัจจุบันแล้ว", "info");
        }

        // Notification controller
        function showToast(title, message, type = "success") {
            const toast = document.getElementById('toast');
            const toastTitle = document.getElementById('toast-title');
            const toastDesc = document.getElementById('toast-desc');
            const iconContainer = document.getElementById('toast-icon-container');

            toastTitle.textContent = title;
            toastDesc.textContent = message;

            if (type === "success") {
                iconContainer.className = "w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0";
                iconContainer.innerHTML = '<i data-lucide="check" class="w-4 h-4"></i>';
            } else if (type === "error") {
                iconContainer.className = "w-8 h-8 rounded-full bg-rose-500 flex items-center justify-center text-white shrink-0";
                iconContainer.innerHTML = '<i data-lucide="trash-2" class="w-4 h-4"></i>';
            } else {
                iconContainer.className = "w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white shrink-0";
                iconContainer.innerHTML = '<i data-lucide="info" class="w-4 h-4"></i>';
            }
            
            lucide.createIcons();

            toast.classList.remove('translate-y-20', 'opacity-0');
            toast.classList.add('translate-y-0', 'opacity-100');

            setTimeout(() => {
                toast.classList.remove('translate-y-0', 'opacity-100');
                toast.classList.add('translate-y-20', 'opacity-0');
            }, 3500);
        }
    </script>
</body>
</html>