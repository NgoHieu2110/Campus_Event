# Campus Events Portal – Yêu cầu chi tiết bài tập về nhà

**Môn học:** Mobile and Web Development – AUT BME
**Hình thức:** Bài tập cá nhân
**Thời lượng ước tính:** 10–14 giờ
**Thang điểm:** 100 điểm

---

## 1. Mục tiêu

Xây dựng một **cổng sự kiện đại học responsive** bằng các công nghệ web đã học. Bài đánh giá khả năng:

- Cấu trúc trang web (HTML)
- Tạo kiểu (CSS / Bootstrap)
- Làm việc với JavaScript
- Xử lý dữ liệu người dùng nhập vào
- Tải dữ liệu JSON bất đồng bộ
- Lưu trạng thái ứng dụng trong trình duyệt

> **Bắt buộc** bắt đầu từ **starter project** được cung cấp (gồm cấu trúc trang cơ bản, Bootstrap, một file CSS nhỏ, một JavaScript entry point và dữ liệu sự kiện mẫu). Chức năng cốt lõi cố ý để trống, bạn phải tự implement.
## 2. Bối cảnh

- Trường muốn có website nhỏ để sinh viên **khám phá sự kiện** trong khuôn viên và **đăng ký tham dự**.
- **Người tổ chức (organiser)** cần giao diện đơn giản để **quản lý danh mục sự kiện**.
- Ứng dụng hoàn toàn **client-side**: **không cần** backend, tài khoản người dùng hay database thật.
- Dữ liệu sự kiện và đăng ký được lưu **trong trình duyệt**.
- Danh mục sự kiện ban đầu lấy từ **file JSON**.
## 3. Ràng buộc kỹ thuật

- [ ] Dùng **starter project "AUT BME Event Portal"** làm điểm xuất phát.
- [ ] Công nghệ được dùng: **HTML5, CSS3, JavaScript, Bootstrap, JSON, Fetch/AJAX, localStorage**.
- [ ] Tải danh mục sự kiện ban đầu **bất đồng bộ** từ `data/events.json`.
- [ ] Chạy project qua **local web server** (ví dụ VS Code Live Server) – không mở file trực tiếp bằng `file://` vì fetch sẽ lỗi.
- [ ] **KHÔNG** dùng backend, database server, framework hay build system, trừ khi giảng viên **chấp thuận rõ ràng**.
- [ ] Được phép tổ chức lại code và cải thiện thiết kế, **nhưng** các tính năng và hành vi dữ liệu bắt buộc phải còn nguyên.
- [ ] Hoạt động tốt trên **trình duyệt desktop hiện đại** và **thích ứng với viewport hẹp/mobile**.
---

## 4. Yêu cầu chức năng

### A. Danh mục sự kiện (Event catalogue)

- [ ] Hiển thị các sự kiện dưới dạng **card** (hoặc layout tương đương rõ ràng).
- [ ] Mỗi sự kiện phải hiển thị đủ:
  - [ ] Tiêu đề (title)
  - [ ] Thể loại (category)
  - [ ] Ngày và giờ (date & time)
  - [ ] Địa điểm (location)
  - [ ] Mô tả ngắn (short description)
  - [ ] Sức chứa (capacity)
  - [ ] Số chỗ còn trống (available places)
- [ ] Có nút **Details** để hiển thị **đầy đủ thông tin** sự kiện.
- [ ] Hiển thị **empty state** hữu ích khi không có sự kiện nào khớp với tìm kiếm/bộ lọc hiện tại.

### B. Tìm kiếm, lọc và sắp xếp

- [ ] **Tìm kiếm** theo **title, description hoặc location**; **không phân biệt hoa thường** (case-insensitive).
- [ ] **Lọc** theo **category**; có tùy chọn **"All categories"** để hiện tất cả.
- [ ] **Sắp xếp** theo:
  - [ ] Ngày (**sớm nhất trước**)
  - [ ] Tiêu đề (**A–Z**)
  - [ ] Số chỗ còn trống (**nhiều nhất trước**)
- [ ] **Search + filter + sort phải hoạt động đồng thời**, không được ghi đè lẫn nhau.

### C. Đăng ký sự kiện (Event registration)

- [ ] Người dùng đăng ký sự kiện qua một **form**.
- [ ] Form thu thập:
  - [ ] **Họ tên đầy đủ** (full name)
  - [ ] **Email**
  - [ ] **Checkbox xác nhận** (bắt buộc tick)
- [ ] **Validate** các trường bắt buộc và **định dạng email**; thông báo lỗi **rõ ràng** khi form không hợp lệ.
- [ ] **Chặn đăng ký trùng**: cùng một email không được đăng ký cùng một sự kiện nhiều hơn một lần; so sánh email **không phân biệt hoa thường**.
- [ ] **Chặn đăng ký** khi sự kiện **đã đủ sức chứa**.
- [ ] Sau khi đăng ký thành công, **cập nhật danh sách đăng ký và số chỗ trống mà không cần refresh trang**.

### D. Đăng ký của tôi (My registrations)

- [ ] Hiển thị các đăng ký đã lưu trong trình duyệt hiện tại, gồm:
  - [ ] Tên sự kiện
  - [ ] Tên người tham dự
  - [ ] Email
  - [ ] Ngày/giờ sự kiện (nếu có)
- [ ] Cho phép **hủy đăng ký sau khi xác nhận** (confirmation).
- [ ] Hủy đăng ký phải **cập nhật lại số chỗ trống**.

### E. Quản lý sự kiện (Event management)

- [ ] Có một **section quản lý** hiển thị danh mục sự kiện hiện tại.
- [ ] **Thêm** sự kiện bằng form.
- [ ] **Sửa** sự kiện đã có.
- [ ] **Xóa** sự kiện sau khi có **confirmation prompt**.
- [ ] **Validate** các trường: title, category, date/time, location, description, capacity.
  - [ ] **Capacity phải là số nguyên dương**.
- [ ] **Không cho giảm capacity xuống thấp hơn số đăng ký hiện tại** của sự kiện.
- [ ] Khi **xóa sự kiện**, phải **xóa luôn các đăng ký liên quan** và giữ giao diện nhất quán.

### F. Lưu trữ (Persistence)

- [ ] Lưu thay đổi của **events** và **registrations** vào **localStorage**.
- [ ] Sau khi **refresh**, ứng dụng phải **khôi phục** events và registrations đã lưu.
- [ ] Dùng **file JSON làm danh mục ban đầu** chỉ khi **chưa có** danh mục sự kiện trong localStorage.
- [ ] Giữ **catalogue, danh sách đăng ký và số chỗ trống nhất quán** sau mỗi thao tác.
## 5. Yêu cầu thiết kế và khả dụng (Design & Usability)

- [ ] Dùng **component/grid hoặc responsive utilities của Bootstrap** khi phù hợp.
- [ ] Layout **dùng tốt trên cả desktop và mobile**.
- [ ] **Label rõ ràng**, **độ tương phản dễ đọc**, **nút có chữ có ý nghĩa**, **phản hồi validation hiển thị rõ**.
- [ ] **Không** dùng `alert()` của trình duyệt làm cách duy nhất để báo thành công các thao tác thông thường. (Confirmation prompt chỉ được dùng cho thao tác **phá hủy** như xóa/hủy.)
- [ ] **Không hiển thị text do người dùng nhập dưới dạng raw HTML** → xử lý an toàn khi render (ví dụ dùng `textContent`, escape HTML, tránh `innerHTML` với dữ liệu người dùng).
- [ ] Được tự chọn phong cách thị giác; không bắt buộc giống màu sắc/layout của bài mẫu.
## 6. Kỳ vọng về code

- [ ] Tổ chức code vào các file **HTML, CSS, JavaScript, JSON** được cung cấp, trừ khi có lý do rõ ràng để thêm file.
- [ ] Đặt **tên có ý nghĩa**, viết **hàm nhỏ với trách nhiệm rõ ràng**.
- [ ] **Tránh lặp code**; tái sử dụng hàm cho các việc lặp lại như: **render, validation, định dạng ngày, lưu dữ liệu**.
- [ ] Xử lý các **edge case** phổ biến:
  - [ ] Không có kết quả tìm kiếm
  - [ ] Input form không hợp lệ
  - [ ] Sự kiện đã đầy
  - [ ] Đăng ký trùng
  - [ ] **Dữ liệu đã lưu bị thiếu hoặc không hợp lệ** (ví dụ localStorage bị hỏng, JSON.parse lỗi)
- [ ] Code phải **do chính bạn viết** và bạn phải **giải thích được từng phần** khi bảo vệ.

## 11. Gợi ý từ ảnh minh họa trong đề (không bắt buộc giống)

Đề nói rõ **không cần theo cùng thiết kế**, nhưng ảnh mẫu cho thấy:

- **Navbar** tối: "AUT Events", các link *Events*, *My registrations* (kèm badge số lượng), *Manage events*.
- **Hero section**: tiêu đề "Discover what's happening at AUT", mô tả ngắn, ô thống kê số sự kiện ("Upcoming events: 6").
- **Event catalogue**: hàng điều khiển gồm ô *Search events*, dropdown *Category* (All categories), dropdown *Sort by* (Date: soonest first); hiển thị "6 events loaded"; card 3 cột với badge category, "N places left", Date, Location, "Capacity: X · Registered: Y", nút **Details** và **Register**.
- **Modal "Add event"**: trường Title\*, Category\* (dropdown "Choose category"), Capacity\*, Date and time\* (datetime-local), Location\*, Description\* (textarea); nút **Cancel** và **Save event**.
- **My registrations**: khi trống hiển thị "You have not registered for any events yet."
- **Manage events**: bảng với cột Event (kèm location), Category, Date, Places (ví dụ `0 / 30`), Actions (**Edit**, **Delete**) và nút **Add event**.
- Dữ liệu mẫu gồm 6 sự kiện với các category: Workshop, Talk, Social, Sports.

## 12. Checklist tổng kết trước khi nộp

- [ ] Chạy qua local server, `data/events.json` được fetch thành công
- [ ] Lần đầu mở: dữ liệu lấy từ JSON; các lần sau: lấy từ localStorage
- [ ] Search + filter + sort kết hợp đúng, có empty state
- [ ] Đăng ký: validate tên/email/checkbox, chặn trùng email (không phân biệt hoa thường), chặn khi đầy
- [ ] Hủy đăng ký có confirmation, số chỗ cập nhật
- [ ] Thêm/sửa/xóa sự kiện có validation; capacity nguyên dương; không giảm dưới số đã đăng ký
- [ ] Xóa sự kiện → xóa luôn đăng ký liên quan
- [ ] Refresh trang vẫn giữ nguyên dữ liệu; xử lý được localStorage hỏng/thiếu
- [ ] Không dùng `alert()` cho thông báo thành công thông thường
- [ ] Render an toàn, không chèn raw HTML từ user
- [ ] Responsive trên mobile
- [ ] README, PDF screenshots (6 ảnh), video ≤ 2 phút
- [ ] ZIP đúng tên `NeptunCode_CampusEvents.zip`, không có `node_modules`/cache
- [ ] Bạn giải thích được **mọi dòng code** của mình