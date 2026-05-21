// CG Unlocking & Session Tracking Manager
// Phụ thuộc: Khung biến MVU (Plugin Tavern Helper)
// Thời điểm kích hoạt: Mvu.events.VARIABLE_UPDATE_ENDED (Sau mỗi lần cập nhật biến)
// Định dạng thẻ: <CG>Tên file</CG> (Ví dụ: <CG>Erina-Công viên giải trí 1</CG>)
//
// 【Chiến lược an toàn khi Reroll】
//   - Khi AI phản hồi: Chỉ ghi vào biến tin nhắn $Chat Hiện Tại Đã Hiện CG, không ghi vào biến nhân vật _AlbumCG
//   - Khi người dùng gửi tin nhắn tiếp theo: Đọc biến tin nhắn của tầng AI trước đó, hợp nhất vào biến nhân vật
//   - Reroll chỉ thay thế swipe của tầng hiện tại, không kích hoạt "Người dùng xác nhận", không ảnh hưởng đến biến nhân vật

(async function () {
  console.log("🌸 [CG Manager] Init");

  // ============================================================
  // Trạng thái mặc định ban đầu của tất cả CG (Tất cả false)
  // Tiêm lười (lazy inject) vào biến nhân vật thông qua insertVariables
  // ============================================================
  const defaultCGState = {
    "Lâm Giáng-Sinh nhật một mình": false,
    "Lâm Giáng-Ăn cơm nắm 1": false,
    "Lâm Giáng-Ăn cơm nắm 2": false,
    "Lâm Giáng-Ăn mì gói": false,
    "Lâm Giáng-Căn tin đại học": false,
    "Lâm Giáng-Học ở nhà": false,
    "Lâm Giáng-Lạc lối trên phố": false,
    "Lâm Giáng-Xem anime": false,
    "Lâm Giáng-Chuyến xe cuối 1": false,
    "Lâm Giáng-Chuyến xe cuối 2": false,
    "Lâm Giáng-Thử giọng": false,
    "Lâm Giáng-Thư viện": false,
    "Lâm Giáng-Thư viện 2": false,
    "Lâm Giáng-Máy bán hàng tự động": false,
    "Lâm Giáng-Váy cưới": false,
    "Lâm Giáng-Học nấu ăn": false,
    "Lâm Giáng-Học lồng tiếng": false,
    "Lâm Giáng-Học lồng tiếng 2": false,
    "Oản Âm-KTV": false,
    "Oản Âm-Đợi người ở nhà ga": false,
    "Oản Âm-Hẹn hò công viên": false,
    "Oản Âm-Kimono": false,
    "Oản Âm-Hẹn hò quán cà phê": false,
    "Oản Âm-Hẹn hò thủy cung 1": false,
    "Oản Âm-Hẹn hò thủy cung 2": false,
    "Oản Âm-Sân thượng": false,
    "Oản Âm-Lễ hội mùa hè": false,
    "Yumi-Ngủ say": false,
    "Yumi-Shiromuku 1": false,
    "Yumi-Shiromuku 2": false,
    "Yumi-Làm thêm ở cửa hàng tiện lợi": false,
    "Yumi-Trà đạo": false,
    "Yumi-Mua sắm ở siêu thị": false,
    "Yumi-Đợi ở nhà ga": false,
    "Yumi-Lần đầu tiếp khách 1": false,
    "Yumi-Lần đầu tiếp khách 2": false,
    "Yumi-Soi gương xem xét": false,
    "Yumi-May vá 1": false,
    "Yumi-May vá 2": false,
    "Yumi-Kimono 1": false,
    "Yumi-Kimono 2": false,
    "Yumi-Mua hoa ở tiệm": false,
    "Yumi-Ở nhà": false,
    "Yumi-Nhìn nhẫn cưới buồn bã": false,
    "Yumi-Người đòi nợ ngoài cửa": false,
    "Yumi-Mệt mỏi về nhà": false,
    "Yumi-Lạc lối đêm khuya": false,
    "Yumi-Cầu phúc ở đền thờ": false,
    "Yumi-Tính sổ": false,
    "Yumi-Nấu ăn": false,
    "Yumi-Sau khi tắm": false,
    "Yumi-Giặt quần áo": false,
    "Yumi-Về nhà dưới ánh hoàng hôn": false,
    "Yumi-Sinh nhật một mình": false,
    "Yumi-Hẹn hò": false,
    "Erina-KTV": false,
    "Erina-Cửa hàng tiện lợi": false,
    "Erina-Hẹn hò nhà hàng": false,
    "Erina-Thử nấu ăn": false,
    "Erina-Cà thẻ tín dụng quá hạn mức": false,
    "Erina-Đợi tin nhắn trả lời": false,
    "Erina-Cho mèo ăn ở công viên": false,
    "Erina-Ảnh gia đình cũ": false,
    "Erina-Dầm mưa trên phố": false,
    "Erina-Quán bar": false,
    "Erina-Ngồi một mình ở khách sạn": false,
    "Erina-Hẹn hò quán cà phê": false,
    "Erina-Tỉnh dậy từ ác mộng": false,
    "Erina-Gắp thú bông": false,
    "Erina-Khi đi học": false,
    "Erina-Quán net đêm khuya": false,
    "Erina-Bánh kem sinh nhật": false,
    "Erina-Đường phố Shibuya": false,
    "Erina-Đòi hôn": false,
    "Erina-Ngắm cảnh trên sân thượng": false,
    "Erina-Phố nửa đêm": false,
    "Erina-Ăn bò Wagyu ở nhà hàng Âu": false,
    "Erina-Váy cưới 1": false,
    "Erina-Váy cưới 2": false,
    "Erina-Công viên giải trí 1": false,
    "Erina-Công viên giải trí 2": false,
    "Erina-Công viên giải trí 3": false,
    "other_group_01": false
  };

  // ============================================================
  // Bước 1: Tiêm lười biến nhân vật mặc định (Chỉ chèn khi không tồn tại)
  // ============================================================
  function ensureCharacterCGVariables() {
    if (typeof insertVariables !== "undefined") {
      try {
        insertVariables({ _AlbumCG: defaultCGState }, { type: "character" });
        console.log("[CG Manager] Khởi tạo biến nhân vật hoàn tất");
      } catch (e) {
        setTimeout(ensureCharacterCGVariables, 2000);
      }
    } else {
      setTimeout(ensureCharacterCGVariables, 2000);
    }
  }
  ensureCharacterCGVariables();

  // ============================================================
  // Bước 2: Đợi khung MVU khởi tạo hoàn tất
  // ============================================================
  await waitGlobalInitialized("Mvu");
  console.log("[CG Manager] MVU đã sẵn sàng, đăng ký lắng nghe sự kiện");

  // ============================================================
  // Bước 3: Lắng nghe sự kiện cập nhật biến MVU hoàn tất
  //
  // Khi vai trò là 'assistant' (AI phản hồi):
  //   - Quét các thẻ <CG> trong kết quả formatAsTavernRegexedString(..., 'prompt')
  //   - Chỉ ghi vào biến tin nhắn $Chat Hiện Tại Đã Hiện CG (đi qua ống dẫn MVU, sửa trực tiếp new_variables)
  //   - 【KHÔNG GHI】 vào biến nhân vật _AlbumCG, ngăn chặn việc ghi nhận nhầm CG đã mở khóa khi Reroll
  //
  // Khi vai trò là 'user' (Người dùng gửi tin nhắn tiếp theo):
  //   - Người dùng gửi tin nhắn mới đồng nghĩa với việc xác nhận phản hồi AI trước đó (không Reroll nữa)
  //   - Đọc biến $Chat Hiện Tại Đã Hiện CG của tầng AI trước đó (message_id: -2)
  //   - Hợp nhất (thêm vào) các mục có giá trị true vào biến nhân vật _AlbumCG
  // ============================================================
  const CG_REGEX = /<CG>([^<\n\s]+)<\/CG>/g;

  eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, (new_variables) => {
    const messages = getChatMessages(-1);
    if (!messages || messages.length === 0) return;
    const msg = messages[0];

    // ── A. AI phản hồi: Phát hiện CG, chỉ ghi vào biến tin nhắn ──────────────────────
    if (msg.role === "assistant") {
      // Xử lý văn bản với mục tiêu là 'prompt': Regex 'chỉ hiển thị định dạng' của chuỗi suy nghĩ sẽ không thực thi
      // Đảm bảo chỉ quét các thẻ <CG> thực sự xuất ra trong phần thân nội dung
      const promptText = formatAsTavernRegexedString(
        msg.message,
        "ai_output",
        "prompt",
        { depth: 0 },
      );

      CG_REGEX.lastIndex = 0;
      let match;
      const found = [];

      while ((match = CG_REGEX.exec(promptText)) !== null) {
        const cgId = match[1].trim();
        if (!cgId) continue;
        found.push(cgId);
        // Ghi vào biến tin nhắn (MVU tiếp quản và lưu vào swipe hiện tại)
        _.set(new_variables, `stat_data.$Chat Hiện Tại Đã Hiện CG.${cgId}`, true);
      }

      if (found.length > 0) {
        console.log("[CG Manager] Tầng AI phát hiện CG, đã ghi vào biến tin nhắn:", found);
        console.log("[CG Manager] Biến nhân vật sẽ được cập nhật sau khi người dùng xác nhận");
      }
      return;
    }

    // ── B. Người dùng gửi tin nhắn: Xác nhận phản hồi AI trước đó, đồng bộ vào biến nhân vật ──────
    if (msg.role === "user") {
      try {
        // Đọc biến của tầng AI trước đó (Tầng người dùng hiện tại là -1, tầng AI là -2)
        const prevAiMessages = getChatMessages(-2);
        if (!prevAiMessages || prevAiMessages.length === 0) return;
        const prevAiMsg = prevAiMessages[0];
        if (prevAiMsg.role !== "assistant") return;

        const prevVars = getVariables({
          type: "message",
          message_id: prevAiMsg.message_id,
        });
        const seenCGs = prevVars?.stat_data?.["$Chat Hiện Tại Đã Hiện CG"] || {};

        // Chỉ thêm vào, không thay thế: Hợp nhất các mục true vào biến nhân vật
        const newEntries = {};
        for (const [cgId, seen] of Object.entries(seenCGs)) {
          if (seen === true) {
            newEntries[cgId] = true;
          }
        }

        if (Object.keys(newEntries).length > 0) {
          insertOrAssignVariables(
            { _AlbumCG: newEntries },
            { type: "character" },
          );
          console.log(
            "[CG Manager] Người dùng xác nhận, đã hợp nhất vào biến nhân vật _AlbumCG:",
            Object.keys(newEntries),
          );
        }
      } catch (e) {
        console.error("[CG Manager] Đồng bộ biến nhân vật thất bại:", e);
      }
    }
  });

  console.log("[CG Manager] Lắng nghe sự kiện đã được đăng ký: Mvu.events.VARIABLE_UPDATE_ENDED");

  // ============================================================
  // Bước 4: Hàm xem CG toàn màn hình toàn cục
  // ============================================================
  window.openCgFullscreen = function (url) {
    let modal = document.getElementById("st-cg-fullscreen-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "st-cg-fullscreen-modal";
      modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.9);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 10001;
        cursor: pointer;
        backdrop-filter: blur(5px);
      `;
      modal.innerHTML = `
        <img id="st-cg-fullscreen-img" style="max-width: 95%; max-height: 95%; object-fit: contain; box-shadow: 0 0 30px rgba(0,0,0,0.5); border: 2px solid rgba(255,255,255,0.2); border-radius: 8px;">
        <div style="position: absolute; top: 20px; right: 20px; color: #fff; font-size: 30px; opacity: 0.7;"><i class="fas fa-times"></i></div>
      `;
      modal.onclick = () => (modal.style.display = "none");
      document.body.appendChild(modal);
    }
    const img = document.getElementById("st-cg-fullscreen-img");
    img.src = url;
    modal.style.display = "flex";
  };
})();