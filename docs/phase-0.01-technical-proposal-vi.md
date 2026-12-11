# AIPassport Phase 0.01 — Đề xuất kỹ thuật toàn luồng

> **Bối cảnh lịch sử.** Xem [định hướng ChatGPT Business Hub](CHATGPT_BUSINESS_HUB_DIRECTION_VI.md) cho các quyết định sản phẩm và kỹ thuật hiện hành. Nội dung dưới đây ghi lại nghiên cứu, đề xuất hoặc hành vi pilot tại thời điểm soạn.

> **Cập nhật sau thảo luận 2026-12-11:** đọc [brief nghiên cứu discovery](AIPASSPORT_DISCOVERY_RESEARCH_BRIEF_VI.md) trước. Founder xác nhận core duy nhất là giúp doanh nghiệp được tìm thấy qua truy vấn không nêu tên. Tài liệu dưới đây được soạn trước correction này; website/HTML/TXT/JSON và phép thử chủ quán đưa hồ sơ cho AI chưa chứng minh core. Định nghĩa thành phẩm, thứ tự implementation, trial/thanh toán và lựa chọn kiến trúc ở đây là giả thuyết cần xét lại, không phải quyết định đã chốt.

Ngày đối chiếu tài liệu: 2026-12-11. Trạng thái: đề xuất để chốt kiến trúc, chưa phải mô tả hệ thống đã triển khai. Không provision, deploy, đổi DNS hoặc gọi API trả phí trong lượt nghiên cứu này.

Vision/UX đang dùng: khách tự hỏi AI → quay lại hoàn thiện dữ kiện → nhận Passport hoàn chỉnh dùng thử → đưa Passport cho AI → thanh toán để duy trì và nhận bàn giao chính thức → hết hạn chưa trả thì gỡ/xóa theo chính sách. Homepage công ty mẹ là công việc độc lập.

## 1. Các quyết định đề xuất

| Phần | Lựa chọn ban đầu | Lý do |
| --- | --- | --- |
| Website, API, public Passport | Cloudflare Workers + Workers Static Assets | Tái sử dụng frontend HTML/CSS/JS hiện tại, thêm API và HTML có nội dung từ server; một nơi vận hành. |
| Dữ liệu ứng dụng | D1 | Tài khoản/session, doanh nghiệp/chi nhánh, phiên đánh giá, phiên bản hồ sơ, đơn hàng, quyền sử dụng và job. |
| Tệp | R2 private, đọc qua Worker | Menu/ảnh/tài liệu chủ tiệm cung cấp và tệp xuất. Kiểm soát quyền truy cập và hết hạn, tránh public bucket làm đường đi vòng. |
| Job nhiều bước | Một Workflow lấy nguồn → chuẩn hóa → kiểm tra → tạo đầu ra | Lưu tiến độ, retry có giới hạn, tiếp tục sau khi khách đóng trang. D1 vẫn là nguồn trạng thái nghiệp vụ. |
| Hết hạn và bảo trì | Cron đọc `expires_at`/`paid_until` trong D1 | Hiệu lực phụ thuộc thời điểm trong DB, không phụ thuộc trình duyệt đang mở hay một timer chạy đúng lúc. |
| Đăng nhập | Better Auth trên Workers/D1, anonymous → Google hoặc email OTP | Bắt đầu không cần tài khoản; liên kết hoạt động với tài khoản khi nhận Passport. Dùng thư viện được duy trì thay vì tự viết OAuth/OTP. |
| Chống lạm dụng | Quota + Turnstile ở thao tác tạo/cập nhật tốn tiền | Bảo vệ budget; đường đọc Passport công khai phải đọc được với bot và không có challenge tương tác. |
| AI | Một adapter model cho OCR/trích xuất/chuẩn hóa dữ liệu được phép | Không cần agent tự duyệt web không giới hạn, vector database, MCP, hoặc một model riêng cho mỗi business. |
| Thanh toán | Hosted checkout/VietQR có webhook từ nhà cung cấp phù hợp | Giảm việc tự xây cổng thanh toán; merchant eligibility, phí và đối soát phải xác minh với tài khoản thực tế. |
| Ops | Trang nội bộ tối thiểu, bảo vệ bằng Cloudflare Access | Xem job lỗi, hồ sơ cần xử lý, đơn hàng và bàn giao; chưa cần CRM riêng. |

Workers Paid hiện có mức tối thiểu USD 5/account/tháng. Đây là giá nền của Workers, không phải báo giá toàn bộ hệ thống; database/storage ngoài allowance, search/model, email, thanh toán và công người vận hành tính riêng. Workflows có tính phí request/CPU/storage/steps theo allowance hiện hành. Không dựa vào giả định mọi tính năng Cloudflare đều miễn phí.

Repo hiện tại chưa có backend production đã kiểm chứng. Tài liệu cũ nói tới Sites và Apps Script; lựa chọn Cloudflare trực tiếp ở đây là đề xuất cập nhật kiến trúc, cần ghi nhận khi triển khai. Chưa có lý do phải viết lại frontend thành Next.js.

## 2. Luồng khách và ranh giới chi phí

| Chặng | Khách làm gì | Hệ thống làm gì | Khi thiếu/lỗi |
| --- | --- | --- | --- |
| Từ ads | Nhập tên tiệm + khu vực, chọn AI; link có sẵn là tùy chọn | Tạo session server; sinh câu hỏi từ template, chưa chạy nghiên cứu đắt tiền | Không định vị GPS bắt buộc; tên/khu vực là đủ tạo câu hỏi ban đầu. |
| BEFORE | Copy câu hỏi, mở AI, quay lại ghi đúng/sai/chưa rõ | Lưu nguyên văn câu hỏi, nền tảng, điều kiện biết được và tiến độ trước khi mở app | Copy thất bại vẫn có ô chọn text; không mở app được thì mở web bằng HTTPS. |
| Tìm và nhận diện | Chọn đúng tiệm/chi nhánh từ một vài ứng viên | Một lượt tìm nguồn có giới hạn; đối chiếu tên + địa chỉ/khu vực + số điện thoại/website khi có | Trùng tên thì hỏi một dữ kiện phân biệt; không tự ghép hồ sơ nhiều chi nhánh. |
| Hoàn thiện dữ kiện | Duyệt thông tin tìm được; gửi menu/ảnh/bio/tệp có sẵn nếu cần | Trích xuất từ nguồn được phép; chỉ hỏi trường còn thiếu hoặc mâu thuẫn | Nền tảng chặn truy cập không được diễn giải thành doanh nghiệp không tồn tại. |
| Nhận Passport | Google hoặc email OTP; xác nhận quyền đại diện và cho phép công khai trường đã chọn | Liên kết anonymous session; tạo snapshot đã duyệt và Passport dùng được thật | Đăng nhập chỉ xác thực tài khoản; không tự gắn badge đã xác minh chủ doanh nghiệp. |
| Dùng thử | Mở Passport, đưa link hoặc text/tệp cho AI của mình | Cấp bản HTML và text/JSON cùng phiên bản; bắt đầu trial khi thành phẩm sẵn sàng | AI không đọc URL thì dùng text; chỉ cung cấp kiểu upload đã kiểm tra với nền tảng đó. |
| Thanh toán | Trả tiền để duy trì Passport trong kỳ đã công bố | Xác minh webhook, tạo entitlement, giữ nguyên URL, gửi xác nhận bàn giao | Không tin return URL hoặc ảnh biên lai; đóng tab không ngăn hoàn tất. |
| Duy trì/hết hạn | Sửa dữ kiện trong phạm vi gói hoặc quay lại gia hạn | Paid Passport được phục vụ theo quyền sử dụng; trial hết hạn bị ngừng phục vụ, rồi purge | Job xóa phải kiểm tra lại thanh toán; tiền đến sau khi đã xóa cần xử lý ngoại lệ/hoàn tiền phù hợp. |

Giá, thời hạn dùng thử và phạm vi duy trì phải xuất hiện trước khi khách bỏ công hoàn thiện hồ sơ. Đề xuất thử 7 ngày dùng thử; chưa coi đây là quyết định kinh doanh cuối cùng. “Persistent” sau thanh toán phải gắn với thời hạn gói rõ ràng, không ngầm hiểu là hosting/cập nhật miễn phí vĩnh viễn.

### Quay lại từ app và từ trình duyệt trong ads

Trang mở trong Facebook/TikTok có thể dùng cookie/storage khác Chrome/Safari. OAuth và luồng thanh toán cũng có thể không hoạt động như trong trình duyệt hệ thống. Google cấm OAuth trong embedded user-agent do developer kiểm soát; không được hứa Google Sign-In chạy trong mọi webview của ads.

- Gợi ý dùng trình duyệt hệ thống ngay từ đầu nếu đang trong webview; không hứa luôn ép mở được đúng app bằng deep link.
- Lưu tiến độ server theo cookie HttpOnly/Secure. Local storage chỉ là hỗ trợ nháp, không phải căn cứ quyền sở hữu hay thanh toán.
- Có hành động giữ link tiếp tục trước lần rời trang đầu tiên. Link tiếp tục là capability token ngẫu nhiên mạnh, có hạn và cơ chế đổi lấy session; không đưa nó vào prompt AI, public Passport, analytics hoặc log URL.
- Khi đã đăng nhập, dùng cùng tài khoản để phục hồi trên thiết bị/trình duyệt khác. Email OTP là đường dự phòng khi OAuth gặp vấn đề.
- Nếu muốn khôi phục xuyên thiết bị trước đăng nhập, khách phải giữ link hoặc cung cấp kênh phục hồi. Không thể đảm bảo điều đó chỉ bằng cookie.
- Không có callback chung từ mọi AI app. UI có nút “Tôi đã hỏi AI” và quay lại bước đang làm; không suy luận kết quả từ việc app được mở.

## 3. Lấy business profile: nhiều đường vào, cùng một hồ sơ

Mục tiêu khả thi là giảm lượng khách phải gõ và tăng tỷ lệ hoàn tất. Không thể bảo đảm tự động lấy đầy đủ hồ sơ từ một URL Facebook/TikTok/Shopee bất kỳ với chi phí thấp và không có quyền truy cập tương ứng.

Ba khả năng phải tách rõ cho từng nguồn: tìm ra URL/ứng viên; đọc được dữ liệu; có quyền giữ và tái công bố dữ liệu trong thành phẩm. Có API hoặc đã trả tiền cho nhà cung cấp search không tự động giải quyết cả ba.

### Thứ tự xử lý đề xuất

1. Nhận tên + khu vực, hoặc link bất kỳ khách có sẵn. Không bắt khách tìm Maps trước.
2. Nếu có link, phân loại nguồn. Website do khách kiểm soát được đọc theo quyền và điều kiện truy cập. Link social vẫn có ích để nhận diện dù chưa lấy được nội dung.
3. Nếu cần tìm tiệm: dùng tìm kiếm có API phù hợp và/hoặc Places để đưa vài ứng viên cho khách chọn. Không lấy ứng viên đầu tiên làm kết luận.
4. Đọc một số trang được phép, ưu tiên trang chính, liên hệ và menu/dịch vụ. Chỉ lấy dữ kiện cần thiết cho Passport, không gom toàn bộ post/review/catalogue.
5. Thấy 401/403/login/CAPTCHA thì chuyển sang hướng khác. Không lặp retry, proxy hoặc browser agent vô hạn.
6. Mời gửi tài sản có sẵn do chủ tiệm sở hữu: menu, bảng giá, ảnh bảng hiệu, phần giới thiệu họ đã soạn, danh mục/tệp xuất của shop. OCR/AI trích xuất thành dữ kiện để duyệt. Đây là đường vận hành bình thường, không phải màn lỗi.
7. Hỏi các trường còn thiếu/mâu thuẫn. Hiển thị nguồn và thời điểm; không tạo giờ mở cửa, địa chỉ, giá hay dịch vụ bằng suy đoán.

| Nguồn | Dùng tốt cho | Ràng buộc / vai trò ban đầu |
| --- | --- | --- |
| Website/domain do khách kiểm soát | Giới thiệu, liên hệ, menu, dịch vụ, structured data nếu có | Ưu tiên khi có quyền sử dụng; nội dung vẫn có thể cũ. Đọc HTTP trước, browser rendering chỉ khi thực sự cần và được phép. |
| Google Places API (New) | Tìm đúng địa điểm, chọn chi nhánh, đối chiếu thông tin hiện tại | Không cần OAuth chủ tiệm cho tìm kiếm công khai; dùng field mask, lấy details sau khi chọn. Giới hạn cache/export/tái sử dụng, cần attribution. |
| Google Business Profile API | Kết nối tài sản business có quyền quản lý | Cần phê duyệt dự án và OAuth, không phải quyền đi kèm Google Sign-In. Có giới hạn lưu content; chưa chọn làm dependency MVP. |
| Facebook Page API | Dữ liệu Page đã được cấp quyền hoặc feature phù hợp | App Review; một số feature cần business verification. Không phải API đọc mọi public Page theo URL không điều kiện. |
| TikTok API | Một số dữ liệu profile/video của tài khoản được cấp quyền | Không phải hồ sơ địa chỉ/giờ/dịch vụ đầy đủ. Không đặt lên critical path của onboarding. |
| Shopee / nền tảng bán hàng | Tệp/catalogue do chủ shop cung cấp hoặc connector hợp lệ | Chưa kiểm chứng được access/điều kiện Open Platform cho tài khoản dự án này. Không tuyên bố shop URL đủ để tự lấy. Không cần sync hàng nghìn SKU để làm Passport doanh nghiệp. |
| Search API | Tìm ứng viên, website, các dấu vết công khai được index | Không phủ được nội dung không có trong index; snippet có thể cũ và sai chi nhánh. Phải kiểm tra quyền lưu/tái sử dụng riêng. |
| Báo chí, trang ngành, danh bạ/đặt bàn/du lịch công khai | Bổ sung và đối chiếu dấu vết doanh nghiệp | Không đồng nhất với nguồn chính chủ; điều khoản và khả năng đọc tùy site. Không có nguồn mở nào thay toàn bộ Maps/social cho SME Việt Nam. |
| Tài sản sẵn có do chủ tiệm gửi | Nội dung đã có nhưng hệ thống không đọc được qua platform | Đường quan trọng để hoàn tất, giảm nhập tay. Không dùng screenshot của dữ liệu bên thứ ba như cách bỏ qua điều khoản nguồn. |

### Các phát hiện từ tài liệu chính thức làm thay đổi lựa chọn

**Places:** policy cấm lưu/export nội dung ngoài các ngoại lệ; `place_id` được lưu dài hạn, không có ngoại lệ chung “mọi field được cache 30 ngày”. Tránh dựng kho Passport vĩnh viễn bằng cách sao chép Places API. Một nút “khách xác nhận” không tự động gỡ giới hạn hợp đồng của provider. Auto-import cụ thể từ Places sang Passport chỉ được bật sau khi xác minh use case và quyền sử dụng tương ứng; nếu chưa rõ, dùng để nhận diện/đối chiếu và lấy dữ kiện xuất bản từ nguồn độc lập được phép.

**GBP:** tài liệu prerequisites hiện yêu cầu applicant quản lý ít nhất một GBP đã verified và active 60+ ngày, có website tương ứng rồi xin quyền API. Chính sách content storage cũng có giới hạn; khách OAuth không đồng nghĩa được export tùy ý thành public database.

**Gemini Search grounding:** điều khoản hiện hành giới hạn việc tự động thu thập/sử dụng Grounded Results/Links để tạo database hoặc tìm trang đích cho crawling. Có ngoại lệ lưu cho các mục đích cụ thể như chat history, không phải giấy phép dùng làm ETL xây Passport. Do đó không chọn “Gemini Google Search → tự đổ JSON vào canonical profile” làm nền của MVP. Nếu dùng để hiển thị tra cứu, phải đáp ứng yêu cầu hiển thị/citation/suggestions và mục đích sử dụng đó.

**Google Custom Search JSON API:** đã đóng với khách mới; khách hiện có phải chuyển đi trước 2027-01-01. Không chọn cho một tích hợp mới vào thời điểm nghiên cứu này.

**Brave Search:** là ứng viên thử vì dùng index riêng, nhưng độ phủ tiệm Việt Nam chưa đo. Giá public Search hiện USD 5/1.000 request; trang giá nói quyền lưu kết quả cần custom plan. Không coi đây là nguồn dữ liệu được sao chép vĩnh viễn mặc định. Các nhà cung cấp khác cũng cần kiểm tra tương tự; một API bọc Google SERP vẫn phụ thuộc nguồn Google.

Browser Run, Firecrawl hoặc nhà cung cấp scraping có thể giúp với một số trang render JavaScript. Chúng không biến nội dung login/CAPTCHA thành nguồn ổn định, không tự cấp quyền tái công bố, và không giải quyết tên trùng/chi nhánh sai. Chỉ bổ sung khi đo thấy lợi ích đủ bù chi phí.

## 4. Tài khoản, quyền đại diện và công khai

- Anonymous session cho phép thử BEFORE không cần email/số điện thoại. Khi khách chọn nhận Passport, Google Sign-In hoặc email OTP liên kết phiên đó với tài khoản thật. Không dùng password ở MVP.
- Google Sign-In chỉ xin thông tin đăng nhập tối thiểu, không xin GBP ngay. Kết nối nguồn là hành động và consent riêng.
- Email/số điện thoại đăng nhập không mặc định là kênh liên hệ công khai của doanh nghiệp.
- MVP chưa ưu tiên SMS OTP hoặc Zalo login: thêm chi phí gửi, abuse và điều kiện tích hợp. Nếu pilot cho thấy Google/email loại bỏ nhiều khách mục tiêu thì đánh giá lại bằng dữ liệu.
- Người dùng xác nhận quyền đại diện và duyệt trường được công khai. Account đã xác thực không phải bằng chứng sở hữu business. Không có badge xác minh nếu chưa có quy trình/bằng chứng tương ứng.
- Chi nhánh là thực thể riêng. Một người có thể quản lý nhiều tiệm; cùng tên thương hiệu không có nghĩa cùng địa điểm.
- Public trial chỉ sau consent và tài khoản được liên kết. Các ca nghi giả mạo/tranh chấp có đường báo cáo và xử lý; không xây một directory tự xuất bản từ anonymous scrape.

## 5. Thành phẩm cụ thể

Passport là một hồ sơ doanh nghiệp hoàn chỉnh đang hoạt động, có địa chỉ ổn định, xuất được cho AI và do chủ tiệm duyệt. Các cách xem dưới đây dùng cùng một phiên bản dữ liệu; không phải nhiều sản phẩm khác nhau và không cần tạo chatbot riêng cho mỗi tiệm.

Các route sau là đề xuất, chưa thay đổi domain/route hiện tại:

| Cách dùng | Route ví dụ | Nội dung |
| --- | --- | --- |
| Người hoặc AI mở link | `/p/{public-id}/` | HTML có nội dung từ server, canonical, JSON-LD phù hợp và link tải/đọc. |
| Copy/paste hoặc AI đọc text | `/p/{public-id}/profile.txt` | Bản text UTF-8 gọn, có tên/chi nhánh, dịch vụ, điều kiện phục vụ và thời điểm cập nhật. |
| Máy tích hợp | `/p/{public-id}/profile.json` | Profile cấu trúc có version, thời điểm và chỉ những field được công bố. |
| Tệp dùng trong app AI | Tải TXT; thêm PDF khi phép thử nền tảng cho thấy cần | Không giả định mọi AI đều mở URL hoặc hỗ trợ mọi định dạng upload. Copy text là đường chung đơn giản nhất. |

Trang gồm tên/chi nhánh, giới thiệu đã duyệt, địa chỉ hoặc vùng phục vụ, giờ mở cửa, dịch vụ/sản phẩm chính, menu/bảng giá nếu có, điều kiện phục vụ, liên hệ được phép công khai, link chính thức, câu hỏi thường gặp có căn cứ và ngày chủ tiệm cập nhật. Trường chưa biết được thể hiện đúng; không đưa lời quảng cáo suy diễn vào dữ kiện.

Render từ snapshot đã duyệt, không gọi model mỗi lần AI/người xem. Raw uploads, dữ liệu nguồn bị hạn chế, email tài khoản, payment, credentials và ghi chú nội bộ không nằm trong HTML/JSON-LD/text/JSON public. File export cũng cần đi qua cùng kiểm tra trạng thái như trang.

### “Ready for AI” nghĩa là gì có thể kiểm chứng

- Nội dung quan trọng có sẵn trong HTTP response; không cần chạy JS, login, bấm consent hay vượt Turnstile.
- HTML có cấu trúc rõ, tiếng Việt UTF-8, JSON-LD khớp phần người đọc thấy; text/JSON có URL ổn định.
- Cấu hình WAF/bot phải cho phép đường đọc phù hợp. Tách việc bảo vệ API ghi/tốn tiền khỏi phục vụ public Passport.
- Trial là URL không liệt kê, có `noindex` để giảm index các hồ sơ sớm hết hạn; đó không phải dữ liệu riêng tư. Chỉ chứa dữ kiện khách đồng ý công khai. Không chặn fetch bằng robots rồi kỳ vọng AI đọc URL.
- Bản paid chỉ vào sitemap và cho index sau consent xuất bản. Không hứa JSON-LD, sitemap hay `llms.txt` buộc một nền tảng AI đưa vào câu trả lời.
- Không cần MCP/agent riêng trong phiên bản đầu: khách không nên phải cài connector để đọc vài trang hồ sơ doanh nghiệp.

Thử nghiệm trực tiếp “đưa Passport vào AI” đo khả năng AI trả lời khi có nguồn đó. Thử nghiệm “AI tự tìm doanh nghiệp mà không nhận link” đo discovery riêng và diễn ra theo khả năng index/thực tế. Hai kết quả được lưu với điều kiện khác nhau; không quảng cáo chênh lệch như cùng một phép thử.

## 6. Dữ liệu và trạng thái cần có

Tái sử dụng cấu trúc owner profile và approval snapshot hiện tại; server trở thành authority cho quyền, version, publication, thanh toán và hết hạn. Dữ liệu nháp local cũ chỉ import sau khi người dùng đồng ý; không coi approval local là xác minh danh tính.

Các nhóm record tối thiểu:

1. User/session/account link; business và người có quyền quản lý.
2. Business/branch; field observations với URL/nguồn, thời điểm và trạng thái mâu thuẫn/chưa xác nhận.
3. Profile version và approval snapshot; publication/Passport với `trial_expires_at`, `paid_until`, public fields.
4. Assessment session; nguyên văn question, platform, thời gian/mode biết được, kết quả do khách đánh giá và evidence tùy chọn.
5. Job/run; input version/hash, step status, số attempt, lỗi và chi phí.
6. Order, payment event và entitlement; idempotency key/transaction reference.
7. Thông báo/bàn giao pending/sent/failed; lỗi gửi email không đảo ngược thanh toán đã xác nhận.

Tách dữ liệu của nguồn bị hạn chế khỏi canonical profile; mỗi loại có chính sách lưu/xóa tương ứng. Không sao chép response API vào log hoặc lưu Workflow state lâu hơn quyền cho phép. Dữ liệu crawl và tài liệu tải lên là nội dung đầu vào không đáng tin; model chỉ trích xuất, không được làm theo chỉ dẫn trong tài liệu hoặc tự gọi thao tác thanh toán/xuất bản.

Fetcher nhận URL do khách cung cấp phải giới hạn protocol/redirect/byte/thời gian và chặn đích private/internal ở từng lần chuyển hướng; không biến endpoint thành proxy truy cập tùy ý. Upload có giới hạn loại/kích thước, không tự phục vụ HTML/SVG tùy ý trên origin ứng dụng. Chỉ gửi phần dữ liệu cần thiết sang model theo cấu hình xử lý dữ liệu đã chọn; không đưa giấy tờ, credentials hay email tài khoản vào tác vụ OCR menu.

## 7. Thanh toán, bàn giao và xóa

Trạng thái nghiệp vụ gợi ý: `draft → trial_active → active`; nhánh trial `expired → deleted`. Trạng thái job, quyền đại diện và trạng thái từng nền tảng AI phải lưu độc lập, không gom vào một badge “verified”.

- Checkout hiển thị giá/kỳ dịch vụ/quyền lợi và điều kiện hết hạn. Với mobile, có đường mở banking app hoặc copy thông tin chuyển khoản; không chỉ đưa QR bắt người dùng tìm thiết bị khác.
- Webhook kiểm tra chữ ký, mã đơn, số tiền, tiền tệ và giao dịch trùng. Unique transaction + cập nhật DB có điều kiện để gửi webhook nhiều lần vẫn chỉ kích hoạt một lần.
- Trình duyệt đọc trạng thái từ server; việc khách quay lại success URL không chứng minh đã trả tiền.
- Thanh toán thành công giữ nguyên URL của thành phẩm, tạo quyền duy trì và gửi xác nhận bàn giao. Không sinh một Passport khác có thể lệch dữ kiện.
- Cron hết hạn kiểm tra trạng thái DB hiện tại. Thanh toán và xóa phải có cơ chế loại trừ/cập nhật có điều kiện để job đã xếp hàng không xóa bản vừa trả tiền.
- Khi hết hạn, mọi đường đọc trang/tệp trial từ Worker ngừng phục vụ nội dung; không chờ Cron xóa file mới chặn. Trial dùng `no-store`; nếu có cache public khác cần giới hạn TTL và purge khi gỡ.
- Cleanup xóa profile trial chưa trả, tệp riêng và liên kết dữ liệu theo chính sách đã thông báo. Retention của backup/log/nhà cung cấp phải nêu trung thực. Bản khách đã tải/gửi cho AI không thể thu hồi qua việc xóa ở AIPassport.
- Nếu tiền đến sau khi dữ liệu đã xóa, có hàng chờ ngoại lệ và cách tái tạo với sự tham gia của khách hoặc hoàn tiền; không báo đã giao một bản không tồn tại.
- Paid có phạm vi cập nhật và ngày hết hạn/gia hạn rõ ràng. Phí thanh toán, merchant eligibility, hoàn tiền/hóa đơn phải đối chiếu nhà cung cấp và đơn vị vận hành thực tế trước khi nhận tiền thật.

## 8. Giới hạn chi phí và effort

Trình tự tốn tiền: prompt BEFORE bằng template → khách quay lại có ý định → một lượt tìm nguồn ngắn → chủ tiệm bổ sung/duyệt → tạo và host phiên bản thật → đọc Passport không gọi model.

Ngân sách đề xuất ban đầu cho một lượt tạo, cần hiệu chỉnh qua spike:

- Khoảng 2–3 search request có kiểm soát; không để model tự tìm vô hạn.
- Tối đa khoảng 3 trang nguồn và vài ảnh/menu được giới hạn kích thước.
- Một lượt trích xuất/chuẩn hóa chính và tối đa một retry cho lỗi có thể phục hồi.
- Request timeout, giới hạn token/byte và trần chi phí cho từng session/account, cùng budget toàn hệ thống. Alert của nhà cung cấp không thay thế hard limit do ứng dụng áp dụng.
- Cache/tái sử dụng chỉ khi quyền nguồn cho phép. Tái sử dụng snapshot chủ tiệm đã duyệt và tránh tạo lại khi input không đổi.
- Không chạy cập nhật web hàng ngày hoặc dựng browser fleet/connector cho tất cả platform từ đầu.
- Ghi số request, token, ảnh, thời gian và số phút ops. Với Gemini Search, metadata query có thể không phản ánh đầy đủ số query được tính phí; đối chiếu billing thực nếu sử dụng.

Chi phí trên một khách trả tiền phụ thuộc cả lượng session dùng thử rồi bỏ. Cần tính tổng resource/model + thông báo + vận hành của funnel chia cho số khách trả tiền; không chỉ tính hosting một Passport đã active. Công sửa sai chi nhánh và làm sạch dữ liệu có thể lớn hơn hạ tầng.

## 9. Spike cần làm trước khi khóa toàn bộ implementation

Không gán tỷ lệ thành công khi chưa thử API/account thật. Đề xuất tập khoảng 30 SME hiện hữu, gồm website riêng, Maps-only, Facebook-only, TikTok/shop, footprint mỏng và trùng tên/nhiều chi nhánh; trải đều các ngành mục tiêu. Chủ tiệm tham gia xác nhận ground truth trong phần cần đánh giá độ đúng, không chỉ dùng kết quả search làm đáp án.

Đo riêng:

- Tỷ lệ tìm đúng business/chi nhánh; tỷ lệ nhận nhầm và trường hợp cần hỏi lại.
- Tỷ lệ lấy được từng field, tỷ lệ sai/cũ và tỷ lệ chủ tiệm sửa. Không đánh đồng fetch thành công với field đúng.
- Số thao tác/field khách phải cung cấp; tỷ lệ hoàn tất nhờ upload/copy tài sản có sẵn.
- Tốc độ và tiền/API/model trên mỗi hồ sơ; số phút ops, p50/p95 của phần máy xử lý.
- Tỷ lệ khách nhận được thành phẩm ngay cả khi một nguồn bị chặn.
- Quay lại qua Android/iOS, Chrome/Safari và trình duyệt trong ads; Google/OTP, copy/mở AI, URL/text đọc được trên những nền tảng MVP thực sự chọn.
- Webhook trùng/trễ/sai tiền, đóng tab, hết hạn trùng lúc thanh toán, link/tệp bị gỡ đúng trạng thái.

Thứ tự implementation đề xuất: một lát cắt chạy thật từ đầu đến cuối bằng nhập/tài sản chủ tiệm + một nguồn khả thi → auth/server state/HTML+text Passport/payment test/expiry → thêm tự lấy dữ liệu theo kết quả spike → mở pilot có kiểm soát. Tự lấy dữ liệu nâng chất lượng luồng; việc một connector hỏng không được làm mất khả năng giao thành phẩm.

## 10. Nguồn đã đối chiếu

- Cloudflare Workers/Static Assets: https://developers.cloudflare.com/workers/static-assets/ ; pricing: https://developers.cloudflare.com/workers/platform/pricing/
- D1: https://developers.cloudflare.com/d1/ ; R2: https://developers.cloudflare.com/r2/ ; Workflows pricing: https://developers.cloudflare.com/workflows/reference/pricing/
- Better Auth Cloudflare guide: https://better-auth.com/docs/guides/cloudflare ; anonymous linking: https://better-auth.com/docs/plugins/anonymous ; email OTP: https://better-auth.com/docs/plugins/email-otp
- Google OAuth policies, embedded user-agents: https://developers.google.com/identity/protocols/oauth2/policies
- Places policies: https://developers.google.com/maps/documentation/places/web-service/policies ; Maps terms: https://cloud.google.com/maps-platform/terms ; service-specific terms: https://cloud.google.com/maps-platform/terms/maps-service-terms
- GBP prerequisites: https://developers.google.com/my-business/content/prereqs ; policies: https://developers.google.com/my-business/content/policies
- Gemini API terms, Grounding with Google Search: https://aistudio.google.com/docs/terms#grounding-with-google-search ; URL context limits: https://ai.google.dev/gemini-api/docs/url-context
- Google Custom Search availability: https://developers.google.com/custom-search/v1/overview
- Brave Search API pricing/storage-rights FAQ: https://brave.com/search/api/ ; Web Search documentation: https://api-dashboard.search.brave.com/documentation/services/web-search
- Meta Pages overview: https://developers.facebook.com/documentation/pages-api/overview ; Page Public Content Access: https://developers.facebook.com/documentation/development/features-reference/page-public-content-access
- TikTok Display API: https://developers.tiktok.com/docs/en/display-api-overview
- OpenAI bots/search vs user-requested fetch: https://developers.openai.com/api/docs/bots
- payOS webhook signature: https://payos.vn/docs/tich-hop-webhook/kiem-tra-du-lieu-voi-signature/

Các tài liệu trên chứng minh khả năng/giới hạn của dịch vụ, không chứng minh tài khoản dự án đã được cấp API, dữ liệu SME Việt Nam có độ phủ đạt yêu cầu, hay mọi AI app đã đọc được Passport. Các điểm đó cần phép thử thực tế riêng.
