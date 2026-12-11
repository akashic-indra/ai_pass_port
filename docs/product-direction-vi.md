# AI Passport — Định hướng sản phẩm và bàn giao pilot

> **Bối cảnh mới 2026-12-11:** [brief nghiên cứu discovery](AIPASSPORT_DISCOVERY_RESEARCH_BRIEF_VI.md) ghi correction mới nhất của founder: discovery qua truy vấn không nêu tên là core duy nhất, không còn là bằng chứng phụ sau pilot. Tài liệu này giữ nguyên để giải thích phạm vi pilot cũ; không dùng nó để thu hẹp mục tiêu mới thành tạo hồ sơ/webpage.

Ngày 2026-12-10 (UTC+7). Áp dụng cho triển khai tiếp theo tại `aipass.io.vn`. Tổng hợp các quyết định sản phẩm trong Checkpoint 001 và thảo luận về roadmap pilot.

## Sản phẩm

AI Passport giúp doanh nghiệp được hệ thống AI nhận diện và hiểu đúng. Chủ doanh nghiệp khai báo, xác nhận và duyệt dữ kiện một lần. AI Passport chuẩn hóa thành một hồ sơ gốc độc lập với nền tảng, rồi dùng hồ sơ đó tạo các phiên bản phù hợp với từng kênh.

- **DEC-VISION-001 / DEC-SCOPE-001.** Độ phủ rộng, lõi hẹp. Hồ sơ mô tả doanh nghiệp là ai, cung cấp gì, phục vụ ai, ở đâu và trong điều kiện nào. Ví dụ, quán nhận nhóm đến 12 người, có chỗ đậu ô tô và cần đặt trước vào cuối tuần.
- **DEC-CORE-001.** Hồ sơ do chủ doanh nghiệp duyệt là nguồn chuẩn. Ghi nhận nguồn của quan sát công khai và giữ trạng thái chưa xác nhận cho dữ kiện còn mâu thuẫn, thiếu hoặc suy diễn. Xác nhận đúng địa điểm và duyệt nội dung hồ sơ là hai thao tác riêng.
- **DEC-PLATFORM-001.** Google Business Profile (GBP) là đầu ra ưu tiên của pilot. Từng nền tảng có khả năng tiếp nhận và sử dụng dữ liệu khác nhau. Tách rõ tạo được đầu ra, đưa được đầu ra lên nền tảng và kiểm chứng được khả năng truy xuất.
- **DEC-BOUNDARY-001.** Phạm vi là chuẩn hóa, đối chiếu và hỗ trợ cập nhật hồ sơ với quyền phù hợp. Marketing, ads, chăm sóc kênh, trả lời review và cam kết thứ hạng, lượt đề xuất hoặc doanh số nằm ngoài phạm vi.

## Luồng pilot và thứ tự làm

1. **Phiếu soi mobile.** Cho nhập tên doanh nghiệp kèm khu vực hoặc link Maps từ màn đầu. Xác nhận đúng chi nhánh, rồi đưa các mục lệch hoặc thiếu và việc nên làm tiếp lên đầu phiếu. Cho mở nguồn, thời điểm quan sát và câu hỏi cần xác nhận. Dùng dữ liệu mẫu có nhãn rõ nếu chưa nối được nguồn live. Hiển thị kết quả chưa đủ dữ kiện khi nguồn thiếu.
2. **Hồ sơ AI Passport.** Cho chủ doanh nghiệp bổ sung, sửa, xem trước và duyệt một bản hồ sơ tối thiểu ngay trong pilot. Một biểu mẫu và quy trình hỗ trợ thủ công đủ để bắt đầu. Giữ được tên, chi nhánh, địa chỉ hoặc khu vực phục vụ, liên hệ, giờ, dịch vụ và những điều kiện phục vụ đã được xác nhận. Chọn schema lưu trữ theo khả năng tái sử dụng bản đã duyệt ở bước sau.
3. **Hai đầu ra.** Từ cùng bản đã duyệt, tạo bản cập nhật GBP và bản xem trước trang Passport. Pilot có thể dùng adapter đơn giản hoặc thao tác xuất có người kiểm tra. Chủ doanh nghiệp duyệt trước khi công khai. Việc cập nhật GBP cần quyền hợp lệ, ưu tiên chủ doanh nghiệp tự cập nhật hoặc cấp quyền manager cho ops.
4. **Concierge.** Mở pilot 5–10 quán ngay khi tổ chức được luồng trên, kể cả với hỗ trợ thủ công. Có thể dùng Zalo để hẹn hỗ trợ và hoàn tất dịch vụ. Ghi số quán đi từ xem phiếu đến duyệt hồ sơ, số quán trả tiền, quán nào thực sự dùng đầu ra thứ hai hoặc vì sao họ bỏ qua, cùng thời gian ops theo từng bước. Năm quán trả tiền là tín hiệu nhu cầu. Chọn việc tự động hóa dựa trên thao tác lặp lại đã quan sát được.

## Mobile-first và PWA

- Nhận diện chính là **Phiếu soi** có thể thao tác, với tương phản rõ, chữ tiếng Việt dễ đọc, nguồn nằm sát dữ kiện và một hành động chính mỗi màn. Chuyển phần giới thiệu dài xuống dưới luồng chính. Dùng màn hình rộng để đặt phiếu và nguồn cạnh nhau khi có lợi cho việc đọc. Giữ fixture và chi tiết nội bộ như mã node cho kiểm thử.
- PWA có manifest liên kết từ HTML, bộ icon phù hợp, chế độ standalone, hướng dẫn cài theo khả năng trình duyệt và service worker cho app shell. Ưu tiên mời cài sau khi người dùng lưu bản nháp đầu tiên. Mở lại đúng chỗ đang làm dở. Bản offline chỉ cất dữ kiện chủ doanh nghiệp đã tự nhập hoặc xác nhận theo chính sách lưu trữ của ứng dụng. Lượt soi nguồn mới cần mạng và có trạng thái lỗi để thử lại.
- Kiểm thử trên màn hình nhỏ và desktop, gồm bàn phím, focus và chữ dài. Xác minh cài, mở lại bản nháp, offline và cập nhật phiên bản trên Android Chrome và iOS Safari trước khi mô tả hỗ trợ.

## Dữ liệu, ưu tiên và điều kiện bàn giao

- Giữ ranh giới giữa dữ liệu chủ doanh nghiệp nhập, bằng chứng nguồn công khai và suy diễn của mô hình. Rà điều khoản lưu và ghi nguồn của Places và Gemini grounding trước khi nối live. Giới hạn việc lưu Places theo điều khoản hiện hành, kể cả trong Sheets, log và cache PWA. Chỉ đưa dữ liệu được phép vào hồ sơ, giữ bí mật API ở server và đặt giới hạn sử dụng trước khi mở endpoint công khai.
- **Sau luồng cốt lõi:** benchmark theo những trường có thể bổ sung, tách rating và số review khỏi độ đầy đủ hồ sơ. Thử nghiệm Gemini có thể bắt đầu bằng 1–2 câu không chứa tên quán, ghi tên hệ thống, thời điểm và số lần được nhắc trên tổng lượt hỏi. Cả hai là bằng chứng phụ, nằm ngoài tiêu chí hoàn thành pilot đầu tiên.
- **Sau pilot:** tự động hóa adapter, versioning, kiểm tra định kỳ và thanh toán nhúng tùy dữ liệu pilot. Khi nghiên cứu kênh tiếp theo, ghi cả cơ chế tiếp nhận, quyền xuất bản và khả năng kiểm chứng truy xuất. Những kênh đang được cân nhắc gồm Search, trợ lý AI, social, messaging và super-apps.
- **Bàn giao để review:** cho thấy một ca chạy từ Phiếu soi đến hồ sơ được duyệt và hai đầu ra có cùng dữ kiện. Kiểm cả ca trùng tên chi nhánh, dữ kiện mâu thuẫn, nguồn lỗi, mất mạng và thao tác lưu lại. Ghi rõ phần dùng fixture, phần chạy live, cấu hình còn thiếu và diff có thể review. Đích triển khai là ChatGPT Sites tại `aipass.io.vn`, sau vòng review codebase.
