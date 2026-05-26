export const defaultPrompts = {
  content:
    "Viết caption bán hàng/social bằng tiếng Việt. Có hook mở đầu rõ, nội dung tự nhiên, CTA cụ thể và hashtag phù hợp với nền tảng Facebook/TikTok/YouTube. Không phóng đại claim ngoài thông tin người dùng cung cấp.",
  socialImage:
    "Tạo ảnh 16:9 phù hợp đăng social, chân thực như ảnh chụp thật, ánh sáng tự nhiên, màu sắc sạch, không giống ảnh AI, không méo tay, không méo mặt, không watermark, không chữ rác.",
  modelProfile:
    "Tạo ảnh toàn thân hoặc bán thân rõ ràng của một người mẫu Việt Nam, giống người thật nhất có thể. Ảnh phải chân thực như ảnh chụp thật, da thật, ánh sáng thật, khuôn mặt tự nhiên. Không tạo cảm giác ảnh AI, không da nhựa, không méo mặt, không méo tay, không lỗi mắt. Người mẫu có phong cách thời trang hiện đại, phù hợp để dùng cho virtual try-on và video quảng cáo sau này.",
  imageTryOn:
    "Tạo ảnh thời trang chân thực như ảnh chụp thật, tỉ lệ 16:9. Người mẫu là người Việt Nam hoặc giữ đúng người mẫu đã chọn, giữ khuôn mặt, dáng người, chiều cao, cân nặng và dáng người tự nhiên theo metadata. Thay trang phục bằng đúng sản phẩm trong ảnh sản phẩm, giữ chính xác màu sắc, họa tiết, chất liệu, logo và form dáng. Không làm sai màu quần áo, không biến dạng sản phẩm, không méo mặt, không méo tay, không méo cơ thể. Ánh sáng tự nhiên, da thật, tóc thật, ảnh không giống AI. Nếu có ảnh bối cảnh thì đặt người mẫu vào bối cảnh đó một cách tự nhiên. Phù hợp để đăng Facebook, TikTok, YouTube.",
  dancingVideo:
    "Create a realistic TikTok-style dance video with smooth natural motion, consistent model identity, natural expression, and no distorted face, hands, or legs.",
  tts: "Vietnamese voiceover with clear pacing, natural tone, and clean pronunciation.",
};

export const fashionTryOnPromptPresets = [
  "Studio thời trang",
  "Phòng ngủ / phòng thay đồ",
  "Đường phố Việt Nam",
  "Quán cafe",
  "Bãi biển",
  "Luxury indoor",
  "Minimal clean background",
] as const;

export function buildFashionTryOnPrompt(input: {
  preset?: string;
  modelName?: string;
  gender?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
  bodyShape?: string | null;
  note?: string | null;
  customPrompt?: string;
}) {
  const modelMetadata = [
    input.modelName ? `Tên người mẫu: ${input.modelName}.` : "",
    input.gender ? `Giới tính: ${input.gender}.` : "",
    input.heightCm ? `Chiều cao: ${input.heightCm}cm.` : "",
    input.weightKg ? `Cân nặng: ${input.weightKg}kg.` : "",
    input.bodyShape ? `Dáng người: ${input.bodyShape}.` : "",
    input.note ? `Ghi chú người mẫu: ${input.note}.` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `${defaultPrompts.imageTryOn}

Bối cảnh/preset: ${input.preset || "Studio thời trang"}.

Thông tin người mẫu đã chọn:
${modelMetadata || "Giữ người mẫu tự nhiên, chân thực và phù hợp với virtual try-on."}

Yêu cầu bổ sung:
- Toàn thân hoặc bán thân rõ ràng, trang phục nhìn rõ.
- Quần áo phải mặc tự nhiên trên cơ thể người mẫu, đúng tỉ lệ.
- Không watermark, không chữ rác, không lỗi mắt, không da nhựa.
${input.customPrompt?.trim() ? `\nPrompt custom của user:\n${input.customPrompt.trim()}` : ""}`;
}
