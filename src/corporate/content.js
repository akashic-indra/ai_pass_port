// Every public corporate string lives here. Brand names and the exact slogan stay invariant.
export const languages = [
  { code: "vi", tag: "vi", path: "/", label: "Tiếng Việt", short: "VI", flag: "vn", og: "vi_VN" },
  { code: "en", tag: "en", path: "/en/", label: "English", short: "EN", flag: "gb", og: "en_GB" },
  { code: "zh", tag: "zh-Hans", path: "/zh/", label: "简体中文", short: "中文", flag: "cn", og: "zh_CN" },
];

// Official names confirmed by the founder on 2026-12-11. Keep their spelling in
// every locale; only the field labels are translated. The symbolic core remains
// singular System, while the official international company name uses Systems.
export const companyIdentity = Object.freeze({
  vietnameseName: "Công ty TNHH MTV AIpass",
  internationalName: "Akashic Indra People and Systems Solutions Company Limited",
  abbreviatedName: "AIPASS CO., LTD.",
  brandName: "AIpass",
  website: "https://aipass.io.vn/",
});

// Replace the review placeholders with founder-confirmed public channels when ready.
export const contactChannels = [];

export const locales = {
  vi: {
    lang: "vi", title: "AIpass — Learn, and Love.",
    description: "AIpass phát triển sản phẩm, giải pháp và nghiên cứu AI nhằm mở rộng năng lực của con người và doanh nghiệp.",
    navigation: [["about", "Về chúng tôi"], ["products", "Sản phẩm"], ["solutions", "Giải pháp"], ["research", "Nghiên cứu"], ["contact", "Liên hệ"]],
    ui: {
      skip: "Đến nội dung chính", home: "AIpass — trang chủ", navigation: "Điều hướng chính", language: "Ngôn ngữ", menu: "Menu", close: "Đóng", explore: "Tiếp tục khám phá", top: "Về đầu trang", pause: "Tạm dừng chuyển động", resume: "Tiếp tục chuyển động",
      mark: "Biểu trưng AIpass: Delta, I thư pháp, rho, S — Akashic, Indra, People, System", art: "Hình họa đương đại lấy cảm hứng Đông Sơn", motifs: ["Chim Lạc", "Mặt trời 16 tia", "Vòng tròn tiếp tuyến", "Người đội mũ lông chim", "Voi"],
      brandStory: "Câu chuyện tên gọi", pillars: "Ba trụ cột của AIpass", portfolio: "Danh mục sản phẩm", productStatus: "Đang thử nghiệm", openProduct: "Xem sản phẩm", productCategory: "Thông tin doanh nghiệp", solutionTitle: "Giải pháp theo bài toán của bạn.", solutionText: "Định hướng tư vấn, thiết kế và tích hợp AI dựa trên nhu cầu, quy trình và nguồn lực của từng tổ chức.", solutionLink: "Trao đổi nhu cầu", contactPending: "Thông tin minh họa", contactEmail: "Email", contactPhone: "Điện thoại", contactZalo: "Zalo", contactZaloValue: "AIpass · minh họa",
      install: "Cài đặt AIpass", installTitle: "AIpass trên thiết bị của bạn", installText: "Truy cập nhanh từ màn hình chính và đọc nội dung đã lưu khi không có mạng.", installIOS: "Trong Safari, chọn Chia sẻ → Thêm vào Màn hình chính.", installBrowser: "Mở menu trình duyệt và chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính nếu có.", offline: "Bạn đang offline. Đang xem nội dung đã lưu.", update: "Có phiên bản AIpass mới.", updateAction: "Cập nhật", pwaUnavailable: "Chưa thể chuẩn bị chế độ offline. Bạn vẫn có thể dùng website khi có mạng.",
      notFound: "Không tìm thấy trang", notFoundText: "Đường dẫn này chưa có nội dung. Hãy tiếp tục khám phá AIpass từ trang chủ.",
    },
    hero: { eyebrow: "Con người · Trí tuệ · Khả thể", slogan: "Learn, and Love.", heading: ["Kiến tạo trí tuệ.", "Mở rộng khả thể."], primary: "Khám phá AIpass", secondary: "Các sản phẩm của chúng tôi", note: "Sản phẩm · Giải pháp · Nghiên cứu" },
    sections: [
      { id: "about", kind: "bird", kicker: "Về chúng tôi", title: "Một tên gọi. Bốn mạch tư tưởng.", paragraphs: ["AIpass bắt đầu từ niềm tin rằng trí tuệ nhân tạo có thể mở rộng những gì con người làm được. Chúng tôi xây dựng sản phẩm, phát triển giải pháp và theo đuổi sự hiểu biết để biến niềm tin ấy thành công cụ hữu ích.", "Trong tên gọi là AIPS — Akashic · Indra · People · System. Bốn mạch tư tưởng kết nối tri thức, sự tương liên, con người và tư duy hệ thống."], note: "Học để hiểu. Hiểu để cùng kiến tạo.", link: ["#philosophy", "Triết lý của chúng tôi"] },
      { id: "philosophy", kind: "sun", kicker: "Triết lý", title: "Mở rộng năng lực. Cân bằng hệ quả.", paragraphs: ["Mỗi năng lực được khuếch đại đều đi cùng hệ quả: sự phụ thuộc, khoảng cách cơ hội và thay đổi trong cách chúng ta sống, làm việc.", "Chúng tôi chọn học hỏi, chia sẻ và hợp tác. Niềm tin được xây bằng hành vi có thể kiểm chứng, trách nhiệm và sự tôn trọng quyền tự quyết của con người."], note: "Thấu hiểu → Tin cậy → Cùng tồn tại", link: ["#products", "Từ tư tưởng đến thực tiễn"] },
      { id: "products", kind: "rings", kicker: "Sản phẩm & giải pháp", title: "Những công cụ cho những nhu cầu thực.", paragraphs: ["Mỗi sản phẩm của AIpass giải quyết một vấn đề cụ thể. Danh mục được phát triển từ nhu cầu sử dụng, học hỏi từ thực tế và kết nối với các giải pháp của chúng tôi."], note: "Một hệ sinh thái cùng phát triển." },
      { id: "research", kind: "warrior", kicker: "Nghiên cứu", title: "Học hỏi là một năng lực cốt lõi.", paragraphs: ["Hiểu một hệ thống cần nhiều hơn việc biết cách sử dụng nó. Chúng tôi quan tâm đến bằng chứng, giới hạn và tác động của AI đối với con người.", "Một phòng nghiên cứu AI có năng lực nghiên cứu khoa học là định hướng dài hạn của AIpass. Hôm nay, tinh thần ấy bắt đầu từ việc đặt câu hỏi, thử nghiệm có trách nhiệm và làm rõ những điều chưa biết."], note: "Tò mò. Thử nghiệm. Kiểm chứng.", link: ["#contact", "Cùng trao đổi một câu hỏi"] },
      { id: "contact", kind: "elephant", kicker: "Liên hệ", title: "Cùng kiến tạo những khả thể mới.", paragraphs: ["Một nhu cầu thực tế, một bài toán của tổ chức hay một câu hỏi nghiên cứu đều có thể là điểm khởi đầu.", "Chúng tôi mong được kết nối với những người cùng quan tâm đến việc xây dựng AI hữu ích, có trách nhiệm và gần gũi với con người."], note: "Bắt đầu từ điều có ích." },
    ],
    company: {
      title: "Thông tin doanh nghiệp",
      kicker: "Nhận diện doanh nghiệp",
      summary: "Tên doanh nghiệp, thương hiệu và website chính thức của AIpass.",
      vietnameseName: "Tên tiếng Việt",
      internationalName: "Tên quốc tế",
      abbreviatedName: "Tên viết tắt",
      brandName: "Thương hiệu",
      website: "Website",
      aboutNavigation: "Tìm hiểu về AIpass",
      philosophyLink: "Triết lý",
    },
    brand: {
      intro: "AIPS cũng được thể hiện qua bốn ký tự Δ ℐ ρ S: một chu kỳ sinh, thành, hoại, diệt — cách chúng tôi nhìn sự học hỏi và đổi mới liên tục.",
      cards: [
        { name: "Akashic", glyph: "Δ", heading: "Tri thức & khả thể", text: "Gợi mở một không gian tri thức và những khả thể chưa được khám phá. Delta biểu đạt sự thay đổi: khởi đầu của việc học và sáng tạo.", phase: "Sinh · Khởi nguồn" },
        { name: "Indra", glyph: "ℐ", heading: "Sự tương liên", text: "Lưới Indra gợi hình ảnh mỗi điểm phản chiếu và kết nối với những điểm khác. Tri thức có thêm giá trị khi được chia sẻ trong một mạng lưới.", phase: "Thành · Kết nối" },
        { name: "People", glyph: "ρ", heading: "Con người ở trung tâm", text: "Nhu cầu, quyền tự quyết và sự phát triển của con người là điểm xuất phát. Công nghệ cần giúp chúng ta có thêm năng lực để chủ động lựa chọn.", phase: "Hoại · Chuyển hóa" },
        { name: "System", glyph: "S", heading: "Tư duy hệ thống", text: "Nhìn các thành phần trong mối quan hệ với toàn thể. Thiết kế AI cần tính đến phản hồi, giới hạn và hệ quả dài hạn để tiếp tục đổi mới.", phase: "Diệt · Mở chu kỳ mới" },
      ],
      note: "Akashic và lưới Indra là cảm hứng khái niệm cho thương hiệu. Các ký hiệu thể hiện triết lý, không phải một phương trình khoa học.",
    },
    values: [["Thấu hiểu", "Bắt đầu bằng lắng nghe, tìm đúng nhu cầu và hiểu rõ giới hạn."], ["Tin cậy", "Làm rõ bằng chứng, trách nhiệm và quyền quyết định của người sử dụng."], ["Cùng tồn tại", "Chia sẻ tri thức và hợp tác để con người cùng phát triển với công nghệ."]],
    pillars: [
      { number: "01", name: "Sản phẩm", text: "Xây dựng những công cụ AI hữu ích, bắt đầu từ nhu cầu của người sử dụng." },
      { number: "02", name: "Giải pháp", text: "Tư vấn, thiết kế và tích hợp AI phù hợp với bài toán của từng tổ chức." },
      { number: "03", name: "Nghiên cứu", text: "Theo đuổi sự hiểu biết và phát triển AI có trách nhiệm." },
    ],
    product: { name: "AIPassport", title: "Để doanh nghiệp được hiểu đúng.", text: "Chuẩn hóa thông tin doanh nghiệp thành hồ sơ có cấu trúc, do chủ doanh nghiệp duyệt. Tạo bản nháp cập nhật Google Business Profile và bản xem trước Passport từ cùng bộ dữ kiện." },
    contactTopics: [["Sản phẩm", "Chia sẻ nhu cầu và trải nghiệm sử dụng."], ["Giải pháp", "Trao đổi bài toán và quy trình của tổ chức."], ["Nghiên cứu & hợp tác", "Kết nối những câu hỏi và hướng đi chung."]],
    footer: "Sản phẩm · Giải pháp · Nghiên cứu",
  },
  en: {
    lang: "en", title: "AIpass — Learn, and Love.",
    description: "AIpass develops AI products, solutions and research to expand the capabilities of people and organizations.",
    navigation: [["about", "About us"], ["products", "Products"], ["solutions", "Solutions"], ["research", "Research"], ["contact", "Contact us"]],
    ui: {
      skip: "Skip to main content", home: "AIpass — home", navigation: "Main navigation", language: "Language", menu: "Menu", close: "Close", explore: "Keep exploring", top: "Back to top", pause: "Pause motion", resume: "Resume motion",
      mark: "AIpass mark: Delta, calligraphic I, rho, S — Akashic, Indra, People, System", art: "Contemporary artwork inspired by Đông Sơn", motifs: ["Lạc bird", "Sixteen-ray sun", "Tangent circles", "Feather-headdress figure", "Elephant"],
      brandStory: "The story behind the name", pillars: "The three pillars of AIpass", portfolio: "Product portfolio", productStatus: "Pilot", openProduct: "Explore product", productCategory: "Business information", solutionTitle: "Solutions shaped around your needs.", solutionText: "Our direction is to consult on, design and integrate AI around each organization's needs, workflows and resources.", solutionLink: "Discuss your needs", contactPending: "Illustrative contact details", contactEmail: "Email", contactPhone: "Phone", contactZalo: "Zalo", contactZaloValue: "AIpass · placeholder",
      install: "Install AIpass", installTitle: "AIpass on your device", installText: "Open AIpass from your home screen and read saved content when you are offline.", installIOS: "In Safari, choose Share → Add to Home Screen.", installBrowser: "Open your browser menu and choose Install app or Add to home screen, if available.", offline: "You are offline. Showing saved content.", update: "A new version of AIpass is available.", updateAction: "Update", pwaUnavailable: "Offline mode could not be prepared. You can still use the website online.",
      notFound: "Page not found", notFoundText: "There is no content at this address. Continue exploring AIpass from the homepage.",
    },
    hero: { eyebrow: "People · Intelligence · Possibility", slogan: "Learn, and Love.", heading: ["Cultivate intelligence.", "Expand possibilities."], primary: "Discover AIpass", secondary: "Explore our products", note: "Products · Solutions · Research" },
    sections: [
      { id: "about", kind: "bird", kicker: "About us", title: "One name. Four connected ideas.", paragraphs: ["AIpass began with the belief that artificial intelligence can expand what people can do. We build products, develop solutions and pursue understanding to turn that belief into useful tools.", "At the heart of our name is AIPS — Akashic · Indra · People · System. Four ideas connect knowledge, interdependence, people and systems thinking."], note: "Learn to understand. Understand to create together.", link: ["#philosophy", "Our philosophy"] },
      { id: "philosophy", kind: "sun", kicker: "Our philosophy", title: "Expand capabilities. Consider consequences.", paragraphs: ["Every amplified capability brings consequences: dependency, unequal access to opportunity and changes in how we live and work.", "We choose learning, sharing and cooperation. Trust grows through verifiable behavior, accountability and respect for human agency."], note: "Understanding → Trust → Coexistence", link: ["#products", "From ideas to practice"] },
      { id: "products", kind: "rings", kicker: "Products & solutions", title: "Useful tools for real needs.", paragraphs: ["Each AIpass product addresses a specific problem. Our portfolio grows from people's needs, learns from real use and connects with our solutions."], note: "An ecosystem that grows together." },
      { id: "research", kind: "warrior", kicker: "Research", title: "Learning is a core capability.", paragraphs: ["Understanding a system takes more than knowing how to use it. We care about evidence, limitations and the effects of AI on people.", "Building an AI lab with scientific research capabilities is a long-term ambition for AIpass. Today, that spirit starts with asking questions, experimenting responsibly and making uncertainty clear."], note: "Curiosity. Experimentation. Evidence.", link: ["#contact", "Explore a question together"] },
      { id: "contact", kind: "elephant", kicker: "Contact us", title: "Create new possibilities together.", paragraphs: ["A practical need, an organizational challenge or a research question can all be a starting point.", "We welcome connections with people who want to build useful, responsible AI that serves human needs."], note: "Start with something useful." },
    ],
    company: {
      title: "Company information",
      kicker: "Corporate identity",
      summary: "The official company names, brand and website of AIpass.",
      vietnameseName: "Vietnamese company name",
      internationalName: "International company name",
      abbreviatedName: "Abbreviated name",
      brandName: "Brand",
      website: "Website",
      aboutNavigation: "Explore AIpass",
      philosophyLink: "Our philosophy",
    },
    brand: {
      intro: "AIPS also takes shape in four glyphs, Δ ℐ ρ S: a cycle of genesis, formation, transformation and dissolution. It reflects how we approach continuous learning and renewal.",
      cards: [
        { name: "Akashic", glyph: "Δ", heading: "Knowledge & possibility", text: "An inspiration for a space of knowledge and possibilities yet to be explored. Delta expresses change: the beginning of learning and creation.", phase: "Genesis · Beginnings" },
        { name: "Indra", glyph: "ℐ", heading: "Interconnection", text: "Indra's Net evokes a network in which each point reflects and connects with others. Knowledge gains value when shared across that network.", phase: "Formation · Connection" },
        { name: "People", glyph: "ρ", heading: "People at the center", text: "Human needs, agency and development are our starting point. Technology should expand our ability to make informed, independent choices.", phase: "Transformation · Change" },
        { name: "System", glyph: "S", heading: "Systems thinking", text: "Understand each part through its relationship with the whole. Designing AI means considering feedback, limits and long-term consequences so that renewal can continue.", phase: "Dissolution · Renewal" },
      ],
      note: "Akashic and Indra's Net are conceptual inspirations for the brand. The symbols express a philosophy, not a scientific equation.",
    },
    values: [["Understanding", "Listen first, identify real needs and recognize limits."], ["Trust", "Make evidence, accountability and the user's agency clear."], ["Coexistence", "Share knowledge and cooperate so that people can grow alongside technology."]],
    pillars: [
      { number: "01", name: "Products", text: "Build useful AI tools, starting with the needs of the people who use them." },
      { number: "02", name: "Solutions", text: "Consult on, design and integrate AI for each organization's challenges." },
      { number: "03", name: "Research", text: "Pursue understanding and the responsible development of AI." },
    ],
    product: { name: "AIPassport", title: "Help your business be understood accurately.", text: "Organize business information into a structured, owner-approved profile. Create a Google Business Profile update draft and a Passport preview from the same set of facts." },
    contactTopics: [["Products", "Share your needs and product experience."], ["Solutions", "Discuss your organization's challenges and workflows."], ["Research & collaboration", "Connect through shared questions and directions."]],
    footer: "Products · Solutions · Research",
  },
  zh: {
    lang: "zh-Hans", title: "AIpass — Learn, and Love.",
    description: "AIpass 致力于人工智能产品、解决方案与研究，拓展个人与组织的能力。",
    navigation: [["about", "关于我们"], ["products", "产品"], ["solutions", "解决方案"], ["research", "研究"], ["contact", "联系我们"]],
    ui: {
      skip: "跳至主要内容", home: "AIpass — 首页", navigation: "主导航", language: "语言", menu: "菜单", close: "关闭", explore: "继续探索", top: "返回顶部", pause: "暂停动画", resume: "继续动画",
      mark: "AIpass 标志：Delta、书法体 I、rho、S — Akashic、Indra、People、System", art: "受越南东山文化启发的当代图形", motifs: ["雒鸟", "十六芒太阳", "相切圆环", "羽冠人物", "大象"],
      brandStory: "品牌名称的故事", pillars: "AIpass 的三大支柱", portfolio: "产品目录", productStatus: "试点阶段", openProduct: "了解产品", productCategory: "企业信息", solutionTitle: "围绕您的实际需求构建解决方案。", solutionText: "我们的方向是根据各组织的需求、工作流程与资源，提供人工智能咨询、设计和系统集成。", solutionLink: "交流您的需求", contactPending: "联系信息示例", contactEmail: "邮箱", contactPhone: "电话", contactZalo: "Zalo", contactZaloValue: "AIpass · 示例",
      install: "安装 AIpass", installTitle: "在您的设备上使用 AIpass", installText: "从主屏幕快捷访问 AIpass，离线时也能阅读已保存的内容。", installIOS: "在 Safari 中，选择「分享」→「添加到主屏幕」。", installBrowser: "打开浏览器菜单，如有相应选项，请选择「安装应用」或「添加到主屏幕」。", offline: "您当前处于离线状态，正在显示已保存的内容。", update: "AIpass 有新版本可用。", updateAction: "更新", pwaUnavailable: "暂时无法启用离线模式，您仍可在线浏览网站。",
      notFound: "未找到页面", notFoundText: "此地址暂无内容，请从首页继续探索 AIpass。",
    },
    hero: { eyebrow: "人 · 智慧 · 可能性", slogan: "Learn, and Love.", heading: ["培育智慧。", "拓展可能。"], primary: "探索 AIpass", secondary: "了解我们的产品", note: "产品 · 解决方案 · 研究" },
    sections: [
      { id: "about", kind: "bird", kicker: "关于我们", title: "一个名字，四种相连的理念。", paragraphs: ["AIpass 源于这样一个信念：人工智能能够拓展人的能力。我们通过构建产品、开发解决方案和不断求知，将这一信念转化为实用的工具。", "品牌名称的核心是 AIPS — Akashic · Indra · People · System。四种理念将知识、相互联系、人和系统思维连接起来。"], note: "以学习增进理解，以理解共创未来。", link: ["#philosophy", "我们的理念"] },
      { id: "philosophy", kind: "sun", kicker: "我们的理念", title: "拓展能力，兼顾影响。", paragraphs: ["能力的每一次增强，都伴随着影响：依赖、机会差距，以及生活和工作方式的改变。", "我们选择学习、分享与合作。信任来自可验证的行为、明确的责任，以及对人的自主权的尊重。"], note: "理解 → 信任 → 共存", link: ["#products", "从理念走向实践"] },
      { id: "products", kind: "rings", kicker: "产品与解决方案", title: "以实用工具，回应真实需求。", paragraphs: ["AIpass 的每一款产品都针对具体问题。我们的产品体系从用户需求出发，在实际使用中不断学习，并与解决方案相互促进。"], note: "共同成长的生态体系。" },
      { id: "research", kind: "warrior", kicker: "研究", title: "学习是一项核心能力。", paragraphs: ["理解一个系统，不止于掌握它的使用方法。我们关注证据、局限，以及人工智能对人的影响。", "建立具备科学研究能力的人工智能实验室，是 AIpass 的长期愿景。今天，这一精神始于提出问题、负责任地开展实验，以及明确尚未解决的不确定性。"], note: "好奇。实验。验证。", link: ["#contact", "一起探讨一个问题"] },
      { id: "contact", kind: "elephant", kicker: "联系我们", title: "携手创造新的可能。", paragraphs: ["一个实际需求、一项组织挑战，或一个研究问题，都可以成为起点。", "我们期待与志同道合的人建立联系，共同构建实用、负责任、以人为本的人工智能。"], note: "从有用之事开始。" },
    ],
    company: {
      title: "企业信息",
      kicker: "企业身份",
      summary: "AIpass 的正式企业名称、品牌与官方网站。",
      vietnameseName: "越南语企业名称",
      internationalName: "国际企业名称",
      abbreviatedName: "企业简称",
      brandName: "品牌",
      website: "官方网站",
      aboutNavigation: "了解 AIpass",
      philosophyLink: "我们的理念",
    },
    brand: {
      intro: "AIPS 也通过 Δ ℐ ρ S 四个符号呈现：生、成、转化、消解，构成一个循环，表达我们对持续学习与更新的理解。",
      cards: [
        { name: "Akashic", glyph: "Δ", heading: "知识与可能性", text: "启发我们思考知识的空间和尚待探索的可能性。Delta 象征变化，是学习与创造的起点。", phase: "生 · 起源" },
        { name: "Indra", glyph: "ℐ", heading: "相互联系", text: "因陀罗之网描绘了一幅彼此映照、相互连接的网络。知识在这样的网络中被分享，便能产生更多价值。", phase: "成 · 连接" },
        { name: "People", glyph: "ρ", heading: "以人为本", text: "人的需求、自主权和发展是我们的出发点。技术应拓展人的能力，帮助人们作出知情、自主的选择。", phase: "转化 · 改变" },
        { name: "System", glyph: "S", heading: "系统思维", text: "在与整体的关系中理解每个部分。设计人工智能，需要考虑反馈、边界和长期影响，让更新得以持续。", phase: "消解 · 新的循环" },
      ],
      note: "Akashic 与因陀罗之网是品牌的概念灵感。这些符号表达一种理念，并非科学方程式。",
    },
    values: [["理解", "先倾听，识别真实需求，理解能力的边界。"], ["信任", "明确证据、责任，以及用户的自主决定权。"], ["共存", "分享知识，开展合作，让人与技术共同成长。"]],
    pillars: [
      { number: "01", name: "产品", text: "从用户的实际需求出发，构建实用的人工智能工具。" },
      { number: "02", name: "解决方案", text: "围绕各组织的具体问题，开展人工智能咨询、设计与集成。" },
      { number: "03", name: "研究", text: "追求理解，推动负责任的人工智能发展。" },
    ],
    product: { name: "AIPassport", title: "让企业信息被准确理解。", text: "将企业信息整理为结构化、经企业主审核的档案，并基于同一组事实生成 Google Business Profile 更新草稿和 Passport 预览。" },
    contactTopics: [["产品", "分享您的需求与产品使用体验。"], ["解决方案", "交流组织面临的挑战与工作流程。"], ["研究与合作", "围绕共同的问题与方向建立联系。"]],
    footer: "产品 · 解决方案 · 研究",
  },
};
export const corporate = locales.vi;
