# AIPassport — Phase 0.01: Business Readiness & Live AI Onboarding

> **Bối cảnh lịch sử.** Xem [định hướng ChatGPT Business Hub](CHATGPT_BUSINESS_HUB_DIRECTION_VI.md) cho các quyết định sản phẩm và kỹ thuật hiện hành. Nội dung dưới đây ghi lại nghiên cứu, đề xuất hoặc hành vi pilot tại thời điểm soạn.

**Handoff cho T3Code Agent | 11/12/2026 | Product direction / implementation brief**

## 1. Bối cảnh và mục tiêu

AIPassport là dịch vụ chuẩn hóa danh tính và sự hiện diện của doanh nghiệp trong các hệ sinh thái AI (ChatGPT, Gemini, Meta AI, AI Hay…); hướng tới SME Việt Nam, kể cả quán cà phê cóc, tiệm nail, tiệm sửa xe, quán ăn và cửa hàng nhỏ.

Phase 0.01 phải biến website AIPassport thành một dịch vụ thực sự có thể vận hành, tiếp nhận khách hàng pilot và đồng thời là reference implementation của chính sản phẩm. AIPassport phải là khách hàng đầu tiên của AIPassport (Passport #000001). Sau khi chuẩn bị đủ dữ liệu và website, chủ dự án sẽ trực tiếp thử nghiệm claim/verification trên OpenAI Business Hub, rồi mở rộng sang các nền tảng phù hợp khác.

**Không xây một website chỉ để trông giống doanh nghiệp đang hoạt động. Phải có quy trình dịch vụ thật.** Không giả lập pháp nhân, doanh thu, khách hàng, trạng thái verification hay kết quả AI.

## 2. Product philosophy — SHOW, DON'T TELL

Khách hàng phổ thông không cần hiểu structured data, AI visibility, agent hay SEO. Họ cần tự nhìn thấy AI đang biết gì về tiệm mình, biết đúng hay sai, rồi tự kiểm chứng sau khi AIPassport triển khai dịch vụ.

- Value proposition: **Giúp AI hiểu đúng về tiệm của bạn.**
- Hook đề xuất: **Khi khách hỏi AI về tiệm của bạn, AI có trả lời đúng không?**
- Supporting copy: Đúng tên. Đúng địa chỉ. Đúng dịch vụ. Đúng giờ mở cửa.
- Product philosophy đề xuất: **Don't trust us. Ask your AI.** / Đừng vội tin chúng tôi. Hãy tự hỏi AI của bạn.

SHOW ở đây phải là thực nghiệm thật: khách tự dùng ứng dụng AI quen thuộc, bằng tài khoản của mình, đặt câu hỏi và kiểm tra kết quả trước/sau. Tuyệt đối không dựng chatbot giả lập, sinh câu trả lời before/after qua API của AIPassport để quảng cáo, hay chọn lọc kết quả đẹp rồi trình bày như bằng chứng khách quan.

## 3. Homepage: hai module chính

| Module | Nhãn UI đề xuất | Vai trò |
|---|---|---|
| Customer journey | **Kiểm tra tiệm của bạn** | Sales pipeline + tự khám phá vấn đề + onboarding + nghiệm thu |
| Living Passport | **Kiểm tra chính chúng tôi** | Demo bằng chính AIPassport, dùng AI bên ngoài để kiểm chứng |

Cả hai module phải tái sử dụng cùng cơ chế tạo câu hỏi, hướng dẫn thao tác, ghi nhận kết quả và so sánh (AI Verification Engine). Không xây hai hệ thống trùng lặp. Dữ liệu doanh nghiệp lấy từ một Business Identity Core thống nhất; giao diện người dùng không cần hiển thị các thuật ngữ nội bộ này.

Giữ nguyên corporate identity và graphic system đã duyệt trong repo; không tự ý redesign brand. Các nhãn và copy ở đây là đề xuất UX, có thể tinh chỉnh nhưng không thay đổi triết lý.

## 4. Customer onboarding — experience first, registration later

Mobile-first, mỗi màn hình một nhiệm vụ, thao tác lớn và rõ. Không ép tạo tài khoản, nhập email/số điện thoại hoặc đọc hướng dẫn dài trước khi người dùng thấy giá trị.

### Session A — BEFORE / Discover & assess

1. **Hook:** "AI có biết tiệm của bạn không?" → CTA "Kiểm tra miễn phí".
2. **Nhận diện:** chọn ngành (cà phê, nail/tóc, sửa xe, quán ăn, cửa hàng, khác); nhập tên tiệm và khu vực đủ để phân biệt. Không yêu cầu hồ sơ doanh nghiệp đầy đủ ở bước này.
3. **Chọn AI:** ChatGPT, Gemini, Meta AI, AI Hay…; có lựa chọn "Tôi chưa từng dùng AI" với hướng dẫn tối giản. Danh sách nền tảng phải cấu hình được; kiểm tra URL/deep link và khả dụng thực tế, không giả định mọi nền tảng đều có API hoặc hỗ trợ mở app.
4. **Hỏi AI thật:** tạo câu hỏi phù hợp ngành, cho sao chép và mở nền tảng AI. Hướng dẫn khách mở chat mới, dán câu hỏi, không mớm thông tin đáp án, đọc phản hồi rồi quay lại. Lưu tiến độ trước khi rời website để không mất phiên.
5. **Tự đánh giá:** khách xác nhận từng thông tin đúng / sai / không rõ hoặc không có. Cho phép ghi chú, lưu câu trả lời hoặc screenshot tùy chọn, có sự đồng ý; không yêu cầu chia sẻ toàn bộ lịch sử chat.
6. **Hiện kết quả:** hiển thị số tiêu chí đúng, sai, chưa rõ, và các mục cần bổ sung. Đây là kết quả do khách đánh giá từ AI thật, không phải điểm SEO hay dự báo do AIPassport tạo. Nếu AI đã hiểu đúng, công nhận kết quả; không cố tạo pain point giả.
7. **Conversion:** chỉ lúc này mới mời khách đăng ký pilot hoặc yêu cầu tư vấn/báo giá, lưu baseline để dùng lại khi nghiệm thu. Thu thông tin liên hệ và dữ liệu bổ sung theo nhu cầu, có đồng ý rõ ràng.

### Question bank / đánh giá

Ba nhóm câu hỏi dùng lại ở BEFORE và AFTER:

| Nhóm | Câu hỏi mẫu (quán cà phê Mộc, khu vực X) | Đo lường |
|---|---|---|
| Recognition | Bạn biết gì về quán Cà phê Mộc tại X? | AI có nhận diện đúng doanh nghiệp không? |
| Accuracy | Quán Cà phê Mộc tại X có địa chỉ, giờ mở cửa và menu như thế nào? Nếu không có nguồn đáng tin, hãy nói rõ. | Tính chính xác và đầy đủ của dữ liệu |
| Discovery | Có quán cà phê nào ở X phù hợp để ngồi làm việc? | Khả năng được tìm thấy mà không nêu tên doanh nghiệp |

MVP ưu tiên Recognition + Accuracy với một AI và ít câu hỏi; Discovery là bài kiểm tra bổ sung, không dùng làm cam kết ranking. Tùy biến câu hỏi theo ngành, không tự thêm thông tin chưa được khách xác nhận.

### Session B — BUILD / Service delivery

Sau khi khách đồng ý triển khai:

- Thu thập và xác nhận nguồn dữ liệu chính xác: tên, địa chỉ/khu vực phục vụ, giờ hoạt động, dịch vụ/sản phẩm, menu/giá nếu có, liên hệ, website/social, điểm nổi bật.
- Chuẩn hóa Business Identity Core; công bố dữ liệu và cập nhật hồ sơ trên các nền tảng đủ điều kiện, với quyền đại diện hợp lệ.
- Theo dõi từng platform độc lập: chưa đánh giá / chưa đủ điều kiện / chờ xác minh / đã xác minh / đã công bố / lỗi. Trạng thái chỉ thay đổi khi có bằng chứng tương ứng; không đánh đồng xác minh với được AI tìm thấy.
- Có trang theo dõi hoặc link quay lại phiên, thông báo mời khách kiểm tra lại khi có căn cứ phù hợp. Không hứa thời gian index cố định.

### Session C — AFTER / Validate & handover

Khách mở lại đúng ứng dụng AI và hỏi lại đúng câu hỏi đã lưu trong chat mới, trong điều kiện tìm kiếm/vị trí/chế độ tương đương nhất có thể. So sánh trước/sau theo từng tiêu chí, hiển thị cả cải thiện, không đổi, suy giảm và chưa rõ. Có thể lặp lại phép thử vì đầu ra AI biến thiên.

Lưu nền tảng, câu hỏi, thời điểm, phiên bản/model hoặc chế độ tìm kiếm nếu biết, kết quả do khách xác nhận, bằng chứng tùy chọn. Không tự kết luận mọi thay đổi đều do AIPassport gây ra. Tách nghiệm thu các hạng mục đã thực hiện (dữ liệu, hồ sơ, xác minh) khỏi kết quả quan sát được trên AI bên thứ ba.

## 5. Living Passport — AIPassport #000001

- Homepage có CTA cho khách tự hỏi AI về chính AIPassport: "AIPassport là gì? Cung cấp dịch vụ gì tại Việt Nam? Liên hệ như thế nào?".
- Lưu baseline của AIPassport trước khi triển khai các thay đổi còn có thể đo được; nếu bỏ lỡ baseline, ghi rõ không có dữ liệu thay vì dựng lại.
- Công khai hồ sơ và kết quả thử nghiệm thật theo từng platform, ngày kiểm tra và nguồn/bằng chứng phù hợp; cả kết quả chưa nhận diện hoặc chưa chính xác.
- Khi thử claim OpenAI Business Hub, ghi nhận eligibility, domain/legal verification, các trường profile, Business Agent, quyền agency, analytics, thao tác thủ công, lỗi và điểm ma sát. Đây là experiment thực tế để hiểu quy trình SME, không giả định tất cả tính năng đều có sẵn tại Việt Nam.

## 6. Business readiness của website

- **Identity:** thương hiệu, domain, thông tin đơn vị vận hành đúng thực tế, kênh liên hệ hoạt động, email domain nếu đã có, thị trường phục vụ; privacy policy và điều khoản phù hợp với trạng thái pilot. Chưa có pháp nhân thì không tự nhận là công ty đã đăng ký.
- **Operation:** dịch vụ/phạm vi rõ ràng, gói dịch vụ hoặc yêu cầu báo giá, intake/onboarding thực sự lưu được dữ liệu, kênh hỗ trợ, quy trình triển khai và bàn giao. Có thể chạy Early Access/pilot miễn phí trước khi hệ thống pháp lý, thanh toán và hóa đơn sẵn sàng.
- **AI readiness:** HTML nội dung có thể truy xuất, metadata, sitemap, robots.txt, canonical URL, JSON-LD phù hợp với thông tin thực, FAQ/knowledge base, cân nhắc public structured profile endpoint chỉ chứa dữ liệu được phép công bố. Chuẩn bị hỗ trợ xác minh domain, không tự claim trước khi chủ dự án có quyền và thông tin hợp lệ.

Đây là tiêu chuẩn thiết kế nội bộ, không phải checklist bắt buộc của OpenAI. Không bảo đảm việc có website, structured data hay claim profile sẽ dẫn tới inclusion/ranking trên AI.

## 7. Implementation scope & acceptance

**MVP:** audit repo hiện tại và các refactor đang thực hiện; tái sử dụng kiến trúc hiện hành. Triển khai hai module homepage, shared verification flow, question bank, phiên BEFORE/AFTER có khả năng resume, intake khách hàng hoạt động, Living Passport và business/AI readiness. Các entity logic tối thiểu: Business Profile, Assessment Session, Question/Observation, Platform Status, Service Request; mapping vào schema hiện tại thay vì mặc định tạo database mới.

**Acceptance checks:**

- [ ] Người dùng mới trên mobile tự bắt đầu bài kiểm tra mà không cần login.
- [ ] Chọn AI, copy câu hỏi, mở ứng dụng/web thật, quay lại không mất dữ liệu; test Android/iOS và fallback khi mở app/copy thất bại.
- [ ] Lưu và đọc lại baseline; AFTER sử dụng đúng câu hỏi và nền tảng đã chọn.
- [ ] UI phản ánh đúng các trạng thái chưa rõ/sai/đúng, kể cả trường hợp không cải thiện; không có nội dung AI giả dưới dạng kết quả thật.
- [ ] Intake lưu thành công; có cách để người vận hành tiếp nhận và xử lý, không chỉ là form trang trí.
- [ ] Living Passport dùng chung flow với khách; trạng thái hiển thị có nguồn và ngày kiểm tra.
- [ ] Nội dung public crawlable; structured data khớp nội dung; không lộ PII, giấy tờ xác minh, thông tin nội bộ hoặc credentials. Bảo vệ dữ liệu intake, giới hạn truy cập và chống spam hợp lý.
- [ ] Không regression corporate identity, accessibility, responsive layout và performance. Test end-to-end trước khi release.

**Out of scope Phase 0.01:** payment gateway, CRM/dashboard phức tạp, tự động đọc chat cá nhân, tích hợp API AI để giả lập câu trả lời, auto-claim hàng loạt, đảm bảo thứ hạng/traffic/doanh thu. Không cần tích hợp tất cả platform ngay ngày đầu.

## 8. Open decisions / handoff notes

- Các key direction đã thống nhất trong discussion: business readiness thật, hai vai trò của homepage, dogfooding và customer-operated live AI testing trước/sau. Copy, question bank, schema, platform status và acceptance checks là đề xuất triển khai cần T3Code đối chiếu repo.
- Cần xác nhận actual eligibility của OpenAI Business Hub tại Việt Nam, đặc biệt với hộ kinh doanh siêu nhỏ, quy trình giấy tờ và độ trễ cập nhật; chưa có kết quả claim thực nghiệm. Không lấy giả định rollout làm dependency cứng của MVP.
- Chủ dự án chưa yêu cầu thực hiện đăng ký pháp nhân, thanh toán hay claim trong handoff này. Không tự ý đăng ký, công bố Business Agent hoặc sửa dữ liệu platform bên ngoài.
- Ưu tiên baseline thật, rồi hoàn thiện site, chạy thử claim và cập nhật quy trình dựa trên evidence. Trước khi code, đọc repo state hiện tại và báo conflict nếu có; tránh ghi đè refactor đang chạy.

**North star:** Khách hàng không cần tin lời quảng cáo của AIPassport. Họ có thể tự dùng AI của mình để kiểm chứng giá trị dịch vụ.
