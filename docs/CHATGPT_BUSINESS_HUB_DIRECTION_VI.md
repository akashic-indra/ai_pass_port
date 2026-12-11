# AIPassport — Định hướng ChatGPT Business Hub

Founder chốt ngày 2026-12-11. Tài liệu này điều phối các quyết định sản phẩm, hệ sinh thái và kỹ thuật cho công việc mới trong repo.

## Thị trường đầu tiên và hai giả thuyết

AIPassport tập trung vào **OpenAI và nền tảng ChatGPT**, lấy **ChatGPT Business Hub** làm thị trường đầu tiên. Tụi mình muốn giúp doanh nghiệp Việt tăng cơ hội để khách chưa biết tên tìm thấy họ khi hỏi ChatGPT bằng một nhu cầu phù hợp.

1. **Nhu cầu hiện tại.** Có một nhóm SME sẵn sàng trả tiền cho AIPassport với vai trò agency để hỗ trợ việc được khách mới tìm thấy trên ChatGPT. Cần kiểm chứng qua nhu cầu thực, khách trả tiền thử và lý do họ thuê tiếp.
2. **Quy mô tương lai.** Nếu ChatGPT trở thành một trong những cửa vào internet chính, dịch vụ tối ưu hiện diện trong ChatGPT có thể trở thành một thị trường lớn. Đi sớm cho mình thời gian tích lũy hiểu biết theo ngành, bằng chứng về hiệu quả và quan hệ khách hàng. Mở rộng sang Google Maps hoặc nền tảng khác là một lựa chọn sau khi có bằng chứng và lý do kinh doanh.

## Ranh giới sản phẩm

- Chủ doanh nghiệp giữ quyền sở hữu hồ sơ. Làm việc trong Hub qua quyền được cấp và các quy trình OpenAI hỗ trợ. Kiểm tra điều kiện theo loại hình, quốc gia và từng hồ sơ trước khi dựa vào claim, chỉnh sửa, feed, Insights hoặc Business Agent. Mức khả dụng cho SME Việt Nam cần xác minh trên hồ sơ thật.
- Business Hub quản lý thông tin doanh nghiệp. ChatGPT quyết định đề xuất độc lập. Business Agent trả lời thay doanh nghiệp trong hội thoại riêng khi đủ điều kiện. Claim, lượt nhắc tổng hợp, quảng cáo và kết quả hỏi Business Agent có ý nghĩa riêng. Bằng chứng discovery cần truy vấn không nêu tên, không cấp link/hồ sơ, và theo dõi xem kết quả có tạo tương tác hoặc khách thật hay không. [Hướng dẫn Business Hub](https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt)
- Hồ sơ chuẩn, website, schema, file xuất và dữ liệu từ Maps/social có thể hỗ trợ công việc nếu có căn cứ và quyền sử dụng. Giá trị cần kiểm chứng nằm ở khả năng tìm thấy doanh nghiệp và ở khoản khách chịu trả. Hình thức thành phẩm, dịch vụ định kỳ, trial, giá và thanh toán còn mở.

## Định hướng kỹ thuật cho công việc mới

- Bắt đầu từ khả năng, giao diện và quy trình chính thức của OpenAI/ChatGPT. Kiểm tra tài liệu và khả dụng thực tế trước khi chọn tích hợp. Khả năng thao tác trong UI hoặc được cấp quyền agency chưa xác nhận có API công khai hay đường tự động hóa được hỗ trợ.
- Phân biệt Business Hub (hồ sơ/quyền), ChatGPT Search (khám phá), Business Agent (tư vấn sau khi khách mở hội thoại), OpenAI API (năng lực lập trình) và ChatGPT Sites (phương án lưu trú nếu phù hợp). Mỗi bề mặt có quyền, phạm vi và tín hiệu đo riêng. Đo trên ChatGPT người dùng thực sự sử dụng. Đầu ra API chỉ có giá trị cho điều kiện đã thử.
- Hạ tầng phục vụ quy trình ChatGPT đã được kiểm chứng. Đề xuất runtime, hosting, auth, lưu trữ hoặc xử lý nền cần nêu khả năng được hỗ trợ, quyền truy cập, dữ kiện cần giữ, cách vận hành và chi phí. ChatGPT Sites là ứng viên nếu hỗ trợ yêu cầu. Cloudflare/D1/R2/Workflows, Vercel và Apps Script là hiện trạng hoặc phương án lịch sử tùy tài liệu. Founder chưa chọn kiến trúc, nhà cung cấp hạ tầng, tính năng hay roadmap build mới.
- Giữ provenance và duyệt của chủ doanh nghiệp khi tái sử dụng pilot. Phân biệt dữ liệu nguồn, dữ kiện đã duyệt, thay đổi đã gửi, thay đổi hiển thị và kết quả discovery. Kiểm tra quyền trước khi lưu, tái xuất bản hay thao tác hồ sơ. Dùng dữ liệu tối thiểu và giữ thông tin xác minh ngoài dữ liệu công khai.

## Đọc repo và xử lý mâu thuẫn

| Tài liệu hoặc thành phần | Cách sử dụng |
| --- | --- |
| Tài liệu này | Quyết định hiện hành cho công việc mới. |
| [Discovery brief](AIPASSPORT_DISCOVERY_RESEARCH_BRIEF_VI.md) | Bối cảnh nghiên cứu và phương pháp kiểm chứng. Phạm vi đa nền tảng thuộc giai đoạn trước quyết định ChatGPT-first. |
| [Pilot](pilot-implementation-vi.md) và [handoff](HANDOFF.md) | Mô tả client hiện có và hợp đồng thử nghiệm. GBP draft, Passport preview, local draft và `/api/mirror` là hành vi pilot. Hợp đồng thử nghiệm chưa chọn backend production. |
| [Product direction cũ](product-direction-vi.md), [Phase 0.01](phase-0.01-technical-proposal-vi.md) và [handoff T3code](AIPassport_Phase_0.01_T3Code_Handoff.md) | Hồ sơ lịch sử. GBP-first, cấu hình Sites/Cloudflare, hành trình trial/checkout và thứ tự triển khai từng đề xuất cần được xét lại theo quyết định hiện hành. |
| [Soi Gương AI](gemini-chatbot/README.md) và [Apps Script](../apps-script/soi-guong-ai/README.md) | Prototype Gemini và backend thử nghiệm lịch sử. |
| Homepage corporate AIpass | Công việc riêng, với nhánh bàn giao và quyết định release riêng. |

Khi tiếp tục build, ghi rõ giả thuyết đang kiểm, bề mặt ChatGPT liên quan, căn cứ về khả năng và quyền sử dụng, và tín hiệu xác nhận giá trị. Các lựa chọn triển khai cụ thể sẽ được chốt sau khi làm rõ những câu hỏi đó.
