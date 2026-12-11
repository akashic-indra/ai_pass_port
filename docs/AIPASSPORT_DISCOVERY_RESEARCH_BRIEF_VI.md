# AIPassport — Brief nghiên cứu discovery sau thảo luận với founder

> **Bối cảnh lịch sử.** Xem [định hướng ChatGPT Business Hub](CHATGPT_BUSINESS_HUB_DIRECTION_VI.md) cho các quyết định sản phẩm và kỹ thuật hiện hành. Nội dung dưới đây ghi lại nghiên cứu, đề xuất hoặc hành vi pilot tại thời điểm soạn.

Ngày: **2026-12-11**. Mục đích: bàn giao những điểm đã chốt, phát hiện, giả thuyết và concerns của thread để các agent nghiên cứu tiếp. Đây **không phải lệnh triển khai, phê duyệt kiến trúc hoặc bằng chứng sản phẩm đã hiệu quả**.

## 1. Đọc phần này trước: core concept đã được founder xác nhận

> Khi một người chưa biết hoặc không nhớ tên doanh nghiệp hỏi Google Search/Gemini/ChatGPT bằng nhu cầu phù hợp, AIPassport giúp tăng khả năng hệ thống tìm ra, cân nhắc và nhắc tới doanh nghiệp đó một cách có căn cứ.

Ví dụ xuyên suốt: khách hàng của AIPassport là **quán nhậu bờ sông X**. Khách tiềm năng **anh A chưa biết X**, hỏi:

> “Tìm quán nhậu bờ sông gần tôi, giá rẻ, sạch sẽ, nấu ngon!”

Kỳ vọng của X là có cơ hội được tìm thấy và được nhắc tới trong câu trả lời này. Founder xác nhận đây là core concept **ngay từ đầu**, không phải tính năng bổ sung sau khi hoàn thành một website.

- **Discovery qua truy vấn không nêu tên là mục tiêu cốt lõi.** Correctness, hồ sơ gốc, structured data, website, cập nhật Maps/social là các phương tiện hoặc điều kiện hỗ trợ.
- Không bán ads, buff, review giả hoặc cam kết thứ hạng/lượt nhắc/doanh thu. Điều này không làm giảm yêu cầu phải chứng minh cơ chế có thể cải thiện discovery.
- Không chuyển mục tiêu sang “bán website”, “có hồ sơ đẹp”, “AI đọc được file” hay “thông tin nhất quán” chỉ vì những việc đó dễ thực hiện hơn.
- Nếu chưa tìm được cơ chế can thiệp khả thi và có bằng chứng, phải báo rõ khoảng trống/giới hạn; không dùng phép thử khác thay cho kết quả cần đạt.
- Homepage công ty mẹ **Akashic Indra / AIpass** là việc độc lập. Không tự redesign corporate, đổi domain/routing hoặc coi brief này là chỉ đạo deploy corporate.

**Sửa sai quan trọng của thread:** agent đã đặt quá nặng vào việc tạo Passport HTML/TXT/JSON và để chủ quán đưa nó cho AI. Founder đã bác việc coi đó là core sản phẩm. Đề xuất xây dịch vụ làm web hoặc quản lý dữ liệu đa kênh chưa được founder chấp nhận thay thế mục tiêu discovery.

## 2. Journey từng được tạm chốt — nay có điểm phải kiểm nghiệm lại

1. Khách thấy ads AIPassport → vào page.
2. Page đưa prompt, hướng dẫn hỏi AI thật và lời dặn quay lại; khách rời page, dùng tài khoản/app AI của mình.
3. Khách quay lại; hệ thống tận dụng thông tin doanh nghiệp sẵn có, chỉ yêu cầu bổ sung/xác nhận khi cần.
4. Page giao **THÀNH PHẨM thật, dùng được**, không phải mockup/demo giả làm kết quả.
5. Khách rời page, dùng thành phẩm với AI và trải nghiệm khác biệt.
6. Khách quay lại thanh toán.
7. Thanh toán thành công → thành phẩm được duy trì và bàn giao. Chưa trả sau **XX ngày** → tự động xóa phần thành phẩm theo chính sách.

Đây là hướng trải nghiệm ban đầu, **chưa phải cơ chế discovery đã được chứng minh**. Chưa chốt XX ngày, giá, kỳ dịch vụ, nhà cung cấp thanh toán hoặc entitlement. **7 ngày** là đề xuất của agent, không phải quyết định founder.

Điểm nghẽn: bước 5 nếu chỉ đưa hồ sơ/link vào chat thì thay đổi điều kiện thông tin của AI. Nó kiểm tra khả năng trả lời **khi đã được cấp nguồn**, không mô phỏng anh A chưa biết X. Không được dùng chênh lệch này làm bằng chứng discovery được cải thiện. Không giả lập before/after qua API rồi trình bày như phép thử khách thực hiện.

Hướng ban đầu “trải nghiệm trước, đăng ký sau”, mobile-first và giao giá trị thật vẫn cần được tôn trọng. Cách tạo bằng chứng đủ sức thuyết phục trước thanh toán **còn mở**. Bảy ngày trial, `noindex` rồi xóa không phải thiết kế đã đủ để nghiệm thu discovery cần thời gian thu nhận/index.

## 3. Mô hình các tầng cần nghiên cứu

Đây là mô hình phân tích, **không phải tiết lộ thuật toán chung của mọi nền tảng**.

| Tầng | Điều cần xảy ra | Vấn đề AIPassport phải giải thích |
| --- | --- | --- |
| Danh tính/entity | Các nguồn được gắn đúng X, đúng chi nhánh/vị trí | Xử lý tên trùng, duplicate, địa chỉ hoặc liên hệ mâu thuẫn thế nào? |
| Dữ kiện/bằng chứng | Có căn cứ cho việc X phù hợp nhu cầu | Dữ kiện nào do chủ quán xác nhận, nguồn độc lập nào hỗ trợ? |
| Phân phối | Dữ kiện nằm trong nguồn nền tảng có thể tiếp nhận/tìm kiếm | Cập nhật kênh nào, bằng quyền/cơ chế nào? Việc gắn link có hiệu lực thực tế gì? |
| Thu nhận/index/dữ liệu địa điểm | Nền tảng thu nhận và xử lý nguồn | Phân biệt công bố thành công với đã được index/đưa vào dữ liệu địa điểm ra sao? |
| Truy xuất/chọn ứng viên | X được lấy ra cho nhu cầu của anh A | Vị trí, câu hỏi, cạnh tranh và nguồn truy xuất ảnh hưởng thế nào? |
| Lựa chọn/tạo câu trả lời | Hệ thống chọn nhắc X, dùng dữ kiện và nguồn phù hợp | Quan sát được gì; phần nào thuộc quyền quyết định của nền tảng? |

“Gần tôi” cần vị trí đúng của X và ngữ cảnh vị trí của A. “Bờ sông” cần không gian/vị trí thực tế, không chỉ tên đường. “Giá rẻ” cần menu/giá có ngữ cảnh. “Sạch/ngon” cần bằng chứng phù hợp, thường có yếu tố đánh giá độc lập và chủ quan; tự viết các tính từ này không tạo uy tín độc lập.

Có hai đường quan trọng: **dữ liệu địa điểm/Maps/Business Profile** và **nguồn web được tìm thấy qua search**. X có thể được tìm ra qua dữ liệu địa điểm dù chưa có website. Có website đọc được không tự bảo đảm nguồn đó được truy xuất hoặc X được chọn.

## 4. Findings đã đối chiếu tài liệu — chưa phải kết quả pilot

Nguồn được đọc trong thread ngày 2026-12-11; agent tiếp theo cần kiểm tra lại nội dung/phiên bản/khả dụng với use case và tài khoản thực tế.

| Finding | Nguồn và giới hạn kết luận |
| --- | --- |
| Google công khai local ranking chủ yếu dựa vào relevance, distance, prominence; thông tin đầy đủ, các nguồn/link và reviews có vai trò | [Google local ranking](https://support.google.com/business/answer/7091?hl=en). Không suy ra trọng số hoặc bảo đảm của một thao tác cụ thể. |
| Gemini có thể dùng thông tin công khai từ Google Maps để tìm địa điểm và trả thông tin địa chỉ, rating, website, giờ… | [Gemini tìm địa điểm](https://support.google.com/gemini/answer/16622866?hl=en). Cần kiểm tra account, chế độ, vị trí và khả dụng thực tế. |
| ChatGPT Search có thể viết lại câu hỏi thành các truy vấn, dùng đối tác tìm kiếm và thông tin vị trí | [ChatGPT Search](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt). Không giả định mọi câu trả lời ChatGPT đều dùng search hoặc cùng một nguồn local. |
| Google AI Search dựa trên hệ thống tìm kiếm; không có schema đặc biệt bắt buộc; `llms.txt` không giúp thứ hạng Google | [Google AI Search guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). HTML/JSON-LD tốt không tự tạo inclusion. |
| OpenAI phân biệt bot phục vụ search với bot phục vụ training và hành động fetch của người dùng | [OpenAI bots](https://developers.openai.com/api/docs/bots). Cho bot truy cập là điều kiện tiếp cận nguồn, chưa chứng minh nguồn được chọn. |
| Places API chính thức giúp tìm/đối chiếu địa điểm, nhưng lưu/export/tái công bố có giới hạn; `place_id` có ngoại lệ lưu dài hạn | [Places policies](https://developers.google.com/maps/documentation/places/web-service/policies), [Maps terms](https://cloud.google.com/maps-platform/terms), [service terms](https://cloud.google.com/maps-platform/terms/maps-service-terms). Không có ngoại lệ chung “mọi dữ liệu được cache 30 ngày”; khách bấm xác nhận không tự xóa giới hạn hợp đồng. |
| GBP API cần phê duyệt dự án và quyền phù hợp; prerequisites lúc đọc nêu GBP verified/active 60+ ngày và website tương ứng; content storage cũng bị giới hạn | [Prerequisites](https://developers.google.com/my-business/content/prereqs), [policies](https://developers.google.com/my-business/content/policies). Google Sign-In không phải quyền quản lý GBP; OAuth không cho export tùy ý. |
| Gemini Search grounding giới hạn tái sử dụng Grounded Results/Links, có các ngoại lệ cụ thể nhưng không phải quyền ETL chung vào kho Passport | [Gemini terms](https://aistudio.google.com/docs/terms#grounding-with-google-search). Không mặc định “Gemini tìm Google → lấy JSON → lưu/public vĩnh viễn” là khả thi theo điều khoản. |
| Google Custom Search JSON API đã đóng cho khách mới, có lịch chuyển đổi trước 2027-01-01 cho khách hiện có | [Custom Search](https://developers.google.com/custom-search/v1/overview). Không chọn làm nền cho tích hợp mới mà không kiểm tra lại. |
| Brave có index độc lập; giá Search public lúc đọc USD 5/1.000 request, quyền lưu kết quả cần xem custom plan | [Brave API](https://brave.com/search/api/). Chưa đo coverage SME Việt Nam; trả tiền API không tự cho quyền tái công bố nội dung nguồn. |
| Meta Pages API cần token/quyền; Page Public Content Access có App Review và business verification | [Pages API](https://developers.facebook.com/documentation/pages-api/overview), [public content access](https://developers.facebook.com/documentation/development/features-reference/page-public-content-access). Không có giả định đọc mọi Page công khai từ URL. |
| TikTok Display API phục vụ một số dữ liệu profile/video với quyền tương ứng | [Display API](https://developers.tiktok.com/docs/en/display-api-overview). Chưa chứng minh đủ dữ kiện business hoặc là kênh phân phối discovery phù hợp. |

Shopee/AI Hay/OpenAI Business Hub, cơ chế listing/claim/agency/analytics và mức khả dụng cho SME Việt Nam **chưa được xác minh đủ trong thread**. Không lấy rollout giả định làm dependency cứng. Chưa thực hiện claim, cập nhật profile bên ngoài hoặc thử nghiệm tài khoản thật trong thread này.

## 5. Lấy dữ liệu: concern lớn và các hướng còn mở

Khách mục tiêu thường đã kinh doanh lâu, có thông tin rải rác trên Maps, Facebook, TikTok, shop… Founder muốn hệ thống tự lấy tối đa những gì đã có, giảm công nhập lại, tỷ lệ lỗi/cannot-get thấp.

- Không phụ thuộc một nguồn khởi nguyên duy nhất là Maps. Chấp nhận tên + khu vực hoặc link có sẵn; tìm ứng viên rồi xác nhận đúng business/chi nhánh.
- Tách **tìm thấy nguồn → đọc được → có quyền giữ/tái công bố**. Ba bước không tương đương. Nền tảng chặn bot không có nghĩa thông tin/quán không tồn tại.
- Nguồn khả dĩ: website khách kiểm soát; API có quyền phù hợp; search để tìm nguồn; báo chí/trang ngành/danh bạ tùy khả năng truy cập và quyền; tài sản sẵn có do khách cung cấp.
- Menu/ảnh bảng giá/bio/tệp chủ quán có quyền sử dụng + OCR/trích xuất là hướng giảm nhập tay khi platform chặn. Không coi screenshot là cách bỏ qua giới hạn nguồn bên thứ ba.
- Browser agent/Firecrawl/proxy không tự giải quyết login/CAPTCHA, quyền tái công bố, tên trùng hoặc tính đúng/cũ. Tránh retry/crawl không giới hạn.
- Chưa có tỷ lệ thành công, latency hoặc chi phí thực tế trên tập SME Việt Nam. Không suy diễn “nhiều nguồn” thành độ phủ cao đã chứng minh.

**Lưu ý:** lấy dữ liệu vào AIPassport và phân phối dữ kiện ra các nguồn AI tra cứu là hai bài toán riêng. Giải quyết tốt bước nhập hồ sơ vẫn chưa giải quyết core discovery.

## 6. Thành phẩm: câu hỏi chưa chốt, không được thu hẹp mục tiêu

Các hình thức từng được bàn: hồ sơ gốc chủ quán duyệt; Passport HTML/TXT/JSON; nội dung/cập nhật cho GBP và Facebook; ops hỗ trợ hoặc API hợp lệ; bằng chứng công bố và quan sát discovery.

Founder đặt câu hỏi nếu cuối cùng chỉ giao website “AI friendly” rồi khách tự gắn link lên các kênh, sản phẩm có còn đáp ứng ý đồ hay chỉ thành dịch vụ làm web. **Kết luận hiện tại: chưa chứng minh webpage + gắn link đủ tác động discovery.** Không có quyết định chuyển core sang bán web hoặc bắt buộc xây toàn bộ hệ thống quản lý social.

Đầu ra cần được đề xuất dựa trên **cơ chế can thiệp có hiệu lực**, có thể khác theo từng platform. Phải tách ít nhất các trạng thái: tạo dữ liệu → chủ quán duyệt → gửi cập nhật → nền tảng chấp nhận/hiển thị → được thu nhận/index → được truy xuất → được nhắc trong phép thử. Không gộp thành một badge “verified”. Không sửa kênh vốn đã đúng chỉ để có hạng mục bàn giao.

Nếu sửa Maps/Facebook thật trước thanh toán, thông tin đúng thuộc sự hiện diện của khách và không nên bị xóa/hoàn nguyên vì khách chưa trả. Công triển khai không thu hồi được. Auto-delete chỉ kiểm soát được phần do AIPassport giữ/host theo chính sách; không thu hồi bản đã tải, chat AI hoặc dữ liệu đã nằm ở nền tảng khác. **Điểm thu tiền, trial và phạm vi duy trì phải nghiên cứu lại cùng định nghĩa thành phẩm.**

## 7. Hạ tầng/UX đã được đề xuất — chưa được chốt theo core discovery

| Hạng mục | Giả thuyết trong thread | Điều cần kiểm tra |
| --- | --- | --- |
| Hosting/backend | Cloudflare Workers + Static Assets, D1, R2, Workflows/Cron | Có thể tái sử dụng frontend; chưa giải quyết cơ chế discovery. Không mặc định phải đổi framework hoặc deploy/migrate ngay. |
| Account | Anonymous trước; Google Sign-In + email OTP khi nhận thành phẩm | Account login, quyền quản lý platform, consent xuất bản và xác minh chủ business là việc riêng. |
| Ads → app AI → quay lại | Server session, lưu trước khi rời, đường resume | Webview Facebook/TikTok có thể khác storage với Safari/Chrome; OAuth/deep link/clipboard có thể lỗi. Không có callback chung từ mọi AI app. |
| Public source | HTML có nội dung từ server, dữ liệu nhất quán, bot đọc được | WAF/Turnstile không chặn đường đọc; JSON/schema/`llms.txt` không tự tạo phân phối. |
| Payment | Hosted checkout/VietQR + webhook, idempotency và đối soát | Giá/kỳ dịch vụ chưa chốt; merchant eligibility chưa xác minh; đóng tab hoặc webhook trễ không được làm mất bàn giao. |
| Cost control | Giới hạn search/page/token/upload/retry; không gọi model mỗi lượt đọc | Con số từng đề xuất 2–3 search, khoảng 3 trang, một retry chỉ là budget thử, chưa đo đủ. |

Nguồn kỹ thuật: [Cloudflare pricing](https://developers.cloudflare.com/workers/platform/pricing/), [Workflows pricing](https://developers.cloudflare.com/workflows/reference/pricing/), [Better Auth Cloudflare](https://better-auth.com/docs/guides/cloudflare), [anonymous linking](https://better-auth.com/docs/plugins/anonymous), [Google OAuth policies](https://developers.google.com/identity/protocols/oauth2/policies), [payOS signature](https://payos.vn/docs/tich-hop-webhook/kiem-tra-du-lieu-voi-signature/). Giá/quota cần kiểm tra lại; chưa có provision/payment integration được thực hiện trong thread.

Ba cực founder yêu cầu cân bằng xuyên suốt: **customer UX — khả năng lấy/đưa dữ liệu qua nguồn bên ngoài — chi phí và công vận hành của AIPassport**. Tính chi phí trên khách trả tiền, gồm session dùng thử bỏ dở và phút ops; không chỉ giá hosting/model của một hồ sơ thành công.

## 8. Brief nghiên cứu cho các agent tiếp theo

Ưu tiên trả lời cơ chế và đo lường trước khi khóa kiến trúc/thành phẩm. Các mảng dưới đây là đề bài để founder giao việc, không phải các agent đã được khởi chạy.

1. **Nguồn và cơ chế discovery theo platform:** với Google Search/local/AI, Gemini, ChatGPT Search, AI Hay, nguồn nào thực sự được tra cứu cho SME Việt Nam? Nguồn nào được tài liệu xác nhận, nguồn nào chỉ suy đoán? Thao tác nào có khả năng làm X được lấy ra cho truy vấn không có tên?
2. **Can thiệp và quyền thực hiện:** field nào sửa được qua API/UI, dự án phải được duyệt gì, chủ quán cấp quyền nào, thời gian/công manual và khả năng xác nhận đã hiển thị. Phân tích riêng web/GBP/Facebook và các kênh đáng cân nhắc khác; không tự giả định phải tích hợp mọi kênh.
3. **Nguồn dữ liệu đầu vào và quyền sử dụng:** thử nhóm SME Maps-only, Facebook-only, website riêng, TikTok/shop, footprint mỏng và nhiều chi nhánh. Đo tìm đúng entity, field đúng/cũ, coverage, lượng khách phải bổ sung, latency, resource cost và phút ops.
4. **Thiết kế phép thử discovery:** lập baseline thật trước can thiệp; dùng truy vấn không nêu tên, không cấp link/hồ sơ, không mớm đáp án; ghi vị trí/khu vực, platform/mode/model nếu biết, thời điểm và kết quả có nguồn. Cố định điều kiện tốt nhất có thể; lặp phép thử, có nhóm/đợt so sánh phù hợp để hạn chế kết luận nhầm do biến thiên, personalization, freshness hoặc thay đổi ngoài AIPassport. Câu hỏi có tên và thử cấp hồ sơ chỉ là phép chẩn đoán riêng.
5. **Thành phẩm và kinh tế:** từ cơ chế có bằng chứng, đề xuất gói việc thực sự có ích, tự phục vụ hay concierge, khả năng tự trải nghiệm trước trả tiền, time-to-value, trial/expiry, công duy trì, giá/kỳ dịch vụ và các giới hạn trung thực.

Đầu ra nghiên cứu tối thiểu nên có một bảng **platform → nguồn → can thiệp → quyền/điều khoản → bằng chứng → chi phí/công → cách kiểm thử → mức chắc chắn**; dẫn tài liệu chính thức và ngày đọc, ghi rõ việc đã thử thật hoặc chưa thử. Đề xuất một thí nghiệm nhỏ có tiêu chí tiếp tục/dừng và ngân sách. Nếu bằng chứng không ủng hộ một hướng, nêu rõ thay vì hứa hẹn hoặc tự chuyển mục tiêu sang correctness/web design.

Living Passport **AIPassport #000001** vẫn là hướng dogfooding từ handoff, nhưng kết quả về chính một thương hiệu không thay phép thử local discovery cho quán X. Không dựng lại baseline bị bỏ lỡ; cần pilot đại diện với sự đồng ý và ground truth của chủ quán. Tập khoảng 30 SME đã được agent đề xuất cho spike, **chưa được chốt hoặc thực hiện**.

## 9. Hiện trạng repo và thứ tự đọc

Tại lúc soạn brief, HEAD là `bbb8208` trên `feat/aipass-corporate-homepage`; working tree ban đầu sạch. Corporate và pilot cùng static build; sản phẩm ở `/aipassport/`. `aipassport/index.html` để trống mirror endpoint và concierge URL. Client hiện có seed → review → xác nhận địa điểm → profile → owner approval → GBP draft + Passport preview, nháp local có thời hạn. Đây chưa phải chứng minh đã có backend live, publish ra platform hoặc cải thiện discovery; không có đánh giá production mới trong brief này.

Đọc theo thứ tự:

1. **Brief này:** correction mới nhất của founder và các câu hỏi nghiên cứu.
2. [Handoff Phase 0.01 gốc](AIPassport_Phase_0.01_T3Code_Handoff.md): snapshot tài liệu founder đưa đầu thread. Quan điểm xem Discovery là bài kiểm tra bổ sung, payment ngoài scope và các đề xuất cũ phải được đọc cùng correction ở brief này.
3. [Đề xuất kỹ thuật sơ bộ](phase-0.01-technical-proposal-vi.md): giữ các findings/ràng buộc hữu ích, nhưng chưa có hiệu lực như kiến trúc đã chốt; phần định nghĩa thành phẩm và thứ tự implementation phải xét lại.
4. [Product direction pilot cũ](product-direction-vi.md), [implementation notes](pilot-implementation-vi.md), [handoff pilot](HANDOFF.md): giải thích code hiện tại, không thay thế core đã xác nhận trong brief.

Brief này không cho phép tự claim/publish/sửa Maps/social, đổi DNS, triển khai production hay thu tiền. Nghiên cứu cần công bố rõ điều kiện có thể thực hiện trước khi đề xuất các thao tác cụ thể cho founder.
