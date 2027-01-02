/**
 * SafeSpace posts and replies for `npm run db:seed`. The people and stories are
 * invented. Each post is in the one language its author writes in.
 *
 * `hoursAgo` counts back from the seed run, so running the script again makes
 * the feed fresh. `by` is an author number, 0 to AUTHORS.length - 1; replies
 * are spread over the time since the post.
 */
export const AUTHORS = [
  "linh",
  "mya",
  "linh",
  "mya",
  "mya",
  "linh",
  "linh",
  "mya",
  "linh",
  "mya",
  "linh",
  "mya",
  "linh",
  "linh",
  "mya",
  "mya",
];

export const posts = [
  // ─── Today ────────────────────────────────────────────────────────────────
  {
    key: "signed-lease",
    hoursAgo: 0.6,
    by: 0,
    tag: "share",
    lang: "en",
    body: "I signed the lease on my own room today. It has one window and a terrible kitchen and nobody in it will ever shout at me.",
    replies: [
      { by: 3, lang: "en", body: "Reading this on my break and grinning. Congratulations on your terrible kitchen." },
      {
        by: 8,
        lang: "vi",
        body: "Chúc mừng bạn! Căn phòng đầu tiên của mình cũng chỉ có một cửa sổ, mà mình nhớ nó mãi.",
      },
    ],
  },
  {
    key: "me-hoi-nguoi-yeu",
    hoursAgo: 1.8,
    by: 2,
    tag: "lgbtq",
    lang: "vi",
    body: "Hôm nay mẹ hỏi: “Bạn con có ăn được cay không?” Mẹ chưa bao giờ gọi chị ấy là gì cả, nhưng mẹ đã nấu thêm một phần. Mình ngồi trong bếp mà muốn khóc.",
    replies: [
      {
        by: 5,
        lang: "vi",
        body: "Mẹ mình cũng bắt đầu từ một bát cơm như vậy. Hai năm sau mẹ tự nhắn tin hỏi thăm người yêu mình.",
      },
      { by: 9, lang: "en", body: "That extra portion is a whole sentence. I'm so happy for you." },
      { by: 12, lang: "vi", body: "Đọc mà cay mắt theo. Nhớ kể tiếp bữa cơm đó nha!" },
    ],
  },
  {
    key: "night-shift-walk",
    hoursAgo: 3.2,
    by: 1,
    tag: "safety",
    lang: "my",
    body: "ညဆိုင်းဆင်းပြီး အဆောင်ပြန်တဲ့လမ်းက မီးမရှိဘူး။ အခုတော့ တူတူဆင်းတဲ့ အစ်မလေးယောက်နဲ့ ဂိတ်ဝမှာစောင့်ပြီးမှ အတူပြန်ကြတယ်။ တစ်ယောက်တည်းမဟုတ်တော့ စိတ်အေးသွားတယ်။",
    replies: [
      { by: 4, lang: "my", body: "ကျွန်မတို့စက်ရုံမှာလည်း လုပ်ကြည့်မယ်။ ကျေးဇူးပါ အစ်မ။" },
      { by: 7, lang: "my", body: "လမ်းမီးအကြောင်း အဆောင်မှူးကို စာရေးတောင်းတော့ နှစ်ပတ်အတွင်း တပ်ပေးတယ်။ အတူတူ လက်မှတ်ထိုးကြည့်ပါ။" },
    ],
  },
  {
    key: "counselling-first",
    hoursAgo: 5,
    by: 6,
    tag: "support",
    lang: "en",
    body: "First counselling call done. I talked about the weather for ten minutes and she just let me. Then I said the real thing. If you're putting it off: you're allowed to start with the weather.",
    replies: [
      { by: 0, lang: "en", body: "I needed this. I have the number saved under “Dentist” and haven't pressed it yet." },
      { by: 10, lang: "vi", body: "Mình cũng mất ba lần gọi rồi cúp máy mới nói được. Lần thứ tư thì ổn." },
      { by: 6, lang: "en", body: "Three hang-ups still counts as trying. Proud of you both." },
    ],
  },
  {
    key: "luong-bang-nhau",
    hoursAgo: 8,
    by: 8,
    tag: "equality",
    lang: "vi",
    body: "Phát hiện đồng nghiệp nam vào sau mình một năm, cùng vị trí, lương cao hơn hai triệu. Mình đã viết sẵn một trang về những việc mình làm trong năm qua để xin gặp quản lý. Ai từng nói chuyện này rồi cho mình xin kinh nghiệm với.",
    replies: [
      {
        by: 13,
        lang: "vi",
        body: "Mang con số cụ thể: dự án nào, tiết kiệm được bao nhiêu, ai khen. Đừng mở đầu bằng “em xin lỗi”.",
      },
      {
        by: 2,
        lang: "vi",
        body: "Xin lịch hẹn riêng 30 phút và nói trước chủ đề, để họ không thể bảo là chưa chuẩn bị.",
      },
      { by: 9, lang: "en", body: "Practise it out loud with a friend first. It really changed how steady I sounded." },
      { by: 8, lang: "vi", body: "Cảm ơn mọi người. Hẹn thứ Năm rồi, mình sẽ báo lại kết quả!" },
    ],
  },

  // ─── Yesterday ────────────────────────────────────────────────────────────
  {
    key: "passport-back",
    hoursAgo: 25,
    by: 4,
    tag: "support",
    lang: "my",
    body: "အလုပ်ရှင်သိမ်းထားတဲ့ စာရွက်စာတမ်း ပြန်ရပြီ။ ခြောက်လကြာတယ်။ မြန်မာလိုပြောတဲ့ ကူညီရေးဌာနကို ဖုန်းဆက်လိုက်တာ နှစ်ပတ်ပဲ ကြာတယ်။ ကိုယ့်စာရွက်စာတမ်းက ကိုယ့်ဟာပါ။ မကြောက်ပါနဲ့။",
    replies: [
      { by: 1, lang: "my", body: "အရမ်းဝမ်းသာတယ် အစ်မ။ ကျွန်မသူငယ်ချင်းကို ဒီစာပြလိုက်မယ်။" },
      { by: 11, lang: "my", body: "ဘယ်လိုစပြောရလဲ အစ်မ။ ကျွန်မလည်း မပြောရဲသေးဘူး။" },
      { by: 4, lang: "my", body: "အရင်ဆုံး ဖုန်းနဲ့ မေးရုံပါပဲ။ အမည်ပြောစရာမလိုဘူး။ သူတို့က ဘာလုပ်ရမလဲ တစ်ဆင့်ချင်း ပြောပြတယ်။" },
    ],
  },
  {
    key: "haircut",
    hoursAgo: 28,
    by: 12,
    tag: "lgbtq",
    lang: "vi",
    body: "Cắt tóc ngắn rồi! Cô thợ hỏi “cắt cho con trai hả?”, mình nói “cắt cho con ạ”. Cô cười, rồi cắt đẹp nhất từ trước tới giờ.",
    replies: [
      {
        by: 5,
        lang: "vi",
        body: "“Cắt cho con ạ” hay quá trời. Cho xin địa chỉ tiệm theo kiểu quận nào thôi được không?",
      },
      { by: 12, lang: "vi", body: "Bình Thạnh nha. Tiệm nhỏ trong hẻm, cô dễ thương lắm." },
    ],
  },
  {
    key: "phone-checking",
    hoursAgo: 31,
    by: 9,
    tag: "safety",
    lang: "en",
    body: "He used to ask for my phone every night, “just to check”. I thought that was love because he was so calm about it. It took my sister asking “do you ever check his?” for me to hear it properly.",
    replies: [
      { by: 6, lang: "en", body: "Your sister asked exactly the right question." },
      {
        by: 13,
        lang: "vi",
        body: "Ở đây trong mục Học hỏi có bài về dấu hiệu kiểm soát, mình đọc mà thấy chính mình ngày trước.",
      },
      { by: 3, lang: "en", body: "The calm part is what confused me too. Thank you for putting it into words." },
    ],
  },
  {
    key: "burmese-class",
    hoursAgo: 35,
    by: 7,
    tag: "share",
    lang: "my",
    body: "ဒီနေ့ ဈေးမှာ ဗီယက်နမ်လို ဈေးဆစ်တတ်သွားပြီ။ ဈေးသည်အဒေါ်က ရယ်ပြီး သံပုရာသီး နှစ်လုံး အပိုထည့်ပေးတယ်။ သေးသေးလေးပေမဲ့ ဒီမြို့က ကျွန်မကို လက်ခံလိုက်သလိုပဲ။",
    replies: [
      { by: 14, lang: "my", body: "သံပုရာသီးနှစ်လုံးက အောင်လက်မှတ်ပဲ။ ဂုဏ်ယူပါတယ်။" },
      { by: 10, lang: "vi", body: "Mình nhờ điện thoại dịch bài này. Chào mừng bạn đến với thành phố nhé!" },
    ],
  },
  {
    key: "brother-dishes",
    hoursAgo: 40,
    by: 13,
    tag: "equality",
    lang: "vi",
    body: "Giỗ ông nội năm nay, em trai mình đứng dậy rửa bát cùng các chị. Mấy bác nhìn. Nó bảo: “Cháu cũng ăn mà.” Nhỏ vậy thôi mà mình vui cả tuần.",
    replies: [
      { by: 8, lang: "vi", body: "“Cháu cũng ăn mà” phải in lên tường bếp." },
      { by: 2, lang: "vi", body: "Em trai quốc dân!" },
    ],
  },

  // ─── Earlier this week ────────────────────────────────────────────────────
  {
    key: "harassment-spa",
    hoursAgo: 52,
    by: 3,
    tag: "safety",
    lang: "en",
    body: "I work front desk. A regular guest kept “accidentally” touching my back. I started writing down dates and times, and two colleagues did the same. Yesterday we took it to the manager together, and he's banned. Write it down. Do it together.",
    replies: [
      { by: 0, lang: "en", body: "Three notebooks beat one excuse. Well done, all of you." },
      { by: 5, lang: "vi", body: "Cảm ơn bạn đã kể. Mình làm nhà hàng, tối nay mình sẽ bắt đầu ghi lại." },
      { by: 11, lang: "my", body: "ရက်စွဲနဲ့ ရေးမှတ်ထားဖို့ အကြံကောင်းပါပဲ။ ကျေးဇူးတင်ပါတယ်။" },
    ],
  },
  {
    key: "roommate-worry",
    hoursAgo: 60,
    by: 10,
    tag: "support",
    lang: "vi",
    body: "Bạn cùng phòng mình dạo này hay có vết bầm và bảo là vấp cầu thang. Nhà mình không có cầu thang. Mình nên nói gì để bạn ấy không khép lại?",
    replies: [
      {
        by: 6,
        lang: "vi",
        body: "Đừng hỏi “ai làm?”. Thử nói “mình lo cho bạn, lúc nào muốn kể mình cũng nghe”. Rồi để cửa mở.",
      },
      {
        by: 9,
        lang: "en",
        body: "My friend said “you can sleep in my room any night, no questions”. Months later I used it. It mattered.",
      },
      {
        by: 13,
        lang: "vi",
        body: "Có thể lưu sẵn số hỗ trợ trong điện thoại của bạn, để khi bạn ấy sẵn sàng thì có ngay.",
      },
      {
        by: 10,
        lang: "vi",
        body: "Tối qua mình nói câu đầu tiên. Bạn ấy chưa kể, nhưng ngồi lại với mình rất lâu. Cảm ơn mọi người.",
      },
    ],
  },
  {
    key: "pronoun-meeting",
    hoursAgo: 70,
    by: 5,
    tag: "lgbtq",
    lang: "en",
    body: "My team lead corrected someone else's pronoun for me in a meeting, then carried on with the slides. No speech, no fuss. That's the dream, honestly.",
    replies: [
      { by: 12, lang: "en", body: "“Then carried on with the slides” is my love language." },
      { by: 2, lang: "vi", body: "Ước gì công ty mình cũng nhẹ nhàng được như vậy." },
    ],
  },
  {
    key: "homesick-rain",
    hoursAgo: 78,
    by: 14,
    tag: "share",
    lang: "my",
    body: "မိုးရွာရင် အိမ်ကို ပိုလွမ်းတယ်။ ဒီည မုန့်ဟင်းခါးချက်တော့ ဘေးခန်းက ဗီယက်နမ်အစ်မက အနံ့ရလို့ တံခါးလာခေါက်တယ်။ အခု အတူထိုင်စားနေကြတယ်။",
    replies: [
      { by: 7, lang: "my", body: "မုန့်ဟင်းခါးက သူငယ်ချင်းရှာပေးတတ်တယ်။" },
      { by: 0, lang: "en", body: "I want to live in this building." },
      { by: 4, lang: "my", body: "ငါးပိ ဘယ်မှာဝယ်လဲ အစ်မ။ လိုက်ရှာတာ မတွေ့သေးဘူး။" },
    ],
  },
  {
    key: "divorce-papers",
    hoursAgo: 90,
    by: 13,
    tag: "support",
    lang: "vi",
    body: "Hôm nay mình nộp đơn ly hôn. Một mình đi, một mình về, ăn một tô phở tái thật to. Chị tư vấn dặn mình sao ba bản giấy tờ và gửi một bản ở nhà người quen. Ghi lại đây cho ai cần.",
    replies: [
      { by: 8, lang: "vi", body: "Mạnh mẽ quá. Tô phở đó là xứng đáng lắm." },
      { by: 9, lang: "en", body: "Three copies, one somewhere safe. Saving this. Wishing you quiet days ahead." },
      { by: 10, lang: "vi", body: "Mình đang chuẩn bị giấy tờ, cảm ơn chị đã chỉ." },
    ],
  },
  {
    key: "football-girls",
    hoursAgo: 101,
    by: 15,
    tag: "equality",
    lang: "en",
    body: "Started a Sunday football game for women near the canal. First week: four of us and a dog. This week: nineteen, two grandmothers keeping score, same dog.",
    replies: [
      { by: 3, lang: "en", body: "The dog is clearly the captain." },
      { by: 12, lang: "vi", body: "Cho mình tham gia với! Mình chỉ biết chạy thôi có sao không?" },
      { by: 15, lang: "en", body: "Running is the whole game. Come along!" },
    ],
  },
  {
    key: "location-sharing",
    hoursAgo: 112,
    by: 6,
    tag: "safety",
    lang: "en",
    body: "Small reminder: check who can see your location. I found an old sharing link still switched on, eight months after I left. Google Maps: tap your photo, then Location sharing.",
    replies: [
      { by: 0, lang: "en", body: "Just checked. There was one. Thank you, truly." },
      { by: 13, lang: "vi", body: "Mình vừa chỉ cho em gái kiểm tra luôn. Cảm ơn bạn." },
    ],
  },
  {
    key: "co-giao",
    hoursAgo: 124,
    by: 2,
    tag: "lgbtq",
    lang: "vi",
    body: "Mình là giáo viên. Hôm nay một học sinh nán lại sau giờ học và hỏi “cô ơi, như con có bình thường không?”. Mình nói có, rất bình thường. Hồi bằng tuổi em, mình đã chờ một người lớn nói câu đó.",
    replies: [
      { by: 5, lang: "vi", body: "Cảm ơn cô. Em ấy sẽ nhớ ngày hôm nay rất lâu." },
      { by: 12, lang: "vi", body: "Ước gì hồi đó mình có một cô giáo như vậy." },
      { by: 6, lang: "en", body: "You became the person you were waiting for." },
      { by: 9, lang: "en", body: "Crying at my desk, thank you." },
    ],
  },

  // ─── Older ────────────────────────────────────────────────────────────────
  {
    key: "wages-group",
    hoursAgo: 172,
    by: 11,
    tag: "equality",
    lang: "my",
    body: "အချိန်ပိုကြေး မရတာ သုံးလရှိပြီ။ တစ်ယောက်တည်းပြောတော့ ဘယ်သူမှ နားမထောင်ဘူး။ ဆယ့်နှစ်ယောက် စာရင်းလုပ်ပြီး အတူသွားပြောတော့ ဒီလကစပြီး ပေးမယ်တဲ့။ အတူတူဆို အသံပိုကျယ်တယ်။",
    replies: [
      { by: 4, lang: "my", body: "အသံပိုကျယ်တယ်ဆိုတဲ့စကား အရမ်းကြိုက်တယ်။" },
      { by: 14, lang: "my", body: "ပေးမယ်ဆိုတာ စာနဲ့ရေးခိုင်းထားပါ အစ်မ။" },
    ],
  },
  {
    key: "panic-bus",
    hoursAgo: 190,
    by: 10,
    tag: "support",
    lang: "en",
    body: "Had a panic attack on the bus. A stranger quietly said “five things you can see” and we counted together: a red bag, a fan, someone's noodles… I never got her name. If you're here: it worked.",
    replies: [
      { by: 3, lang: "en", body: "Using “someone's noodles” as an anchor from now on." },
      { by: 8, lang: "vi", body: "Mình cũng dùng cách này: năm thứ nhìn thấy, bốn thứ chạm được. Hiệu quả thật." },
    ],
  },
  {
    key: "con-gai-hoc-xa",
    hoursAgo: 215,
    by: 8,
    tag: "share",
    lang: "vi",
    body: "Hồi xưa nhà chỉ đủ tiền cho một đứa đi học, và đó là anh trai mình. Hôm qua mình, 41 tuổi, nhận bằng trung cấp kế toán. Con gái mình cầm máy chụp hình, run hơn cả mẹ.",
    replies: [
      { by: 13, lang: "vi", body: "Chúc mừng chị! Bức hình đó phải treo ngay phòng khách." },
      { by: 15, lang: "en", body: "Your daughter will tell this story for the rest of her life." },
      { by: 2, lang: "vi", body: "41 tuổi và mới bắt đầu. Ngưỡng mộ chị." },
    ],
  },
  {
    key: "taxi-plate",
    hoursAgo: 240,
    by: 5,
    tag: "safety",
    lang: "vi",
    body: "Mẹo nhỏ khi đi xe về khuya: đọc to biển số xe vào điện thoại như đang gọi cho ai đó, kể cả khi không có ai ở đầu dây. Mình làm mỗi lần, tự nhiên thấy vững hơn.",
    replies: [
      {
        by: 0,
        lang: "en",
        body: "My cousin and I have a code: if I text “did you feed the cat”, she calls me straight away.",
      },
      { by: 10, lang: "vi", body: "Hay quá, mình sẽ hẹn câu mật khẩu với đứa bạn thân." },
    ],
  },
  {
    key: "family-photo",
    hoursAgo: 268,
    by: 12,
    tag: "lgbtq",
    lang: "en",
    body: "Ten years together and we finally took a studio photo, matching áo dài and everything. The photographer said “closer, you're family”. We are.",
    replies: [
      { by: 5, lang: "en", body: "“Closer, you're family.” I'm not okay." },
      { by: 2, lang: "vi", body: "Mười năm! Chúc hai bạn thêm nhiều lần mười năm nữa." },
      { by: 7, lang: "my", body: "အရမ်းလှတဲ့ ဇာတ်လမ်းလေးပါ။ ပျော်ရွှင်ပါစေ။" },
    ],
  },
  {
    key: "clinic-interpreter",
    hoursAgo: 300,
    by: 14,
    tag: "support",
    lang: "my",
    body: "ဆေးခန်းမှာ ကိုယ်ဘာဖြစ်နေလဲ ဗီယက်နမ်လို မပြောတတ်လို့ သုံးလ ရှောင်နေခဲ့တယ်။ စေတနာ့ဝန်ထမ်း စကားပြန်အစ်မက လိုက်ပေးတော့ ဆယ်မိနစ်နဲ့ ပြီးသွားတယ်။ ကြောက်စရာမဟုတ်ဘူးဆိုတာ အခုမှ သိတယ်။",
    replies: [
      { by: 1, lang: "my", body: "စကားပြန်ကို ကူညီရေးဌာနများ စာမျက်နှာမှာ ရှာလို့ရတယ်နော်။" },
      { by: 11, lang: "my", body: "ကျန်းမာပါစေ အစ်မ။ သတ္တိရှိတယ်။" },
    ],
  },
  {
    key: "saying-no",
    hoursAgo: 335,
    by: 9,
    tag: "share",
    lang: "en",
    body: "Things I said no to this month: lending him money again, a family lunch where I'd be the topic, and apologising for either. Things that fell apart as a result: nothing.",
    replies: [
      { by: 6, lang: "en", body: "“Nothing” is the best last word." },
      { by: 13, lang: "vi", body: "Mình cũng đang tập nói không. Tháng này được một lần, tháng sau cố hai lần." },
    ],
  },
  {
    key: "phong-van-thai-san",
    hoursAgo: 372,
    by: 13,
    tag: "equality",
    lang: "vi",
    body: "Đi phỏng vấn, câu đầu tiên: “Em định khi nào sinh con?”. Mình hỏi lại: “Anh có hỏi ứng viên nam câu này không ạ?”. Im lặng vài giây. Mình không nhận việc đó, nhưng mình nhận lại được chính mình.",
    replies: [
      { by: 8, lang: "vi", body: "Câu hỏi lại quá hay, mình xin phép học thuộc." },
      { by: 15, lang: "en", body: "You interviewed them, and they failed." },
      { by: 10, lang: "vi", body: "Chúc bạn sớm gặp nơi xứng đáng hơn." },
    ],
  },
  {
    key: "fake-job-offer",
    hoursAgo: 410,
    by: 4,
    tag: "safety",
    lang: "my",
    body: "သတိပေးချင်လို့ပါ။ “လစာအများကြီး၊ စာချုပ်မလို၊ ဒီည ထွက်ရမယ်” ဆိုတဲ့ အလုပ်ကမ်းလှမ်းမှုမျိုး ရောက်လာရင် မလိုက်ပါနဲ့။ ကျွန်မသူငယ်ချင်း မလိုက်ခင် တစ်ယောက်ယောက်ကို မေးလိုက်လို့ လွတ်သွားတာ။",
    replies: [
      { by: 1, lang: "my", body: "မျှဝေပေးတာ ကျေးဇူးပါ။ ညီမလေးတွေကို ပြောပြထားမယ်။" },
      { by: 6, lang: "en", body: "“Leave tonight, no contract” is always the warning. Glad your friend asked." },
    ],
  },
  {
    key: "binder-market",
    hoursAgo: 455,
    by: 5,
    tag: "lgbtq",
    lang: "vi",
    body: "Lần đầu mặc đồ đúng là mình ra đường. Chuẩn bị tinh thần cho đủ thứ ánh nhìn. Kết quả: chỉ có bà bán xôi nói “áo đẹp đó con”. Vậy thôi. Ngày đẹp trời.",
    replies: [
      { by: 12, lang: "vi", body: "Bà bán xôi có con mắt thời trang!" },
      { by: 2, lang: "vi", body: "Chúc bạn thật nhiều ngày đẹp trời như vậy nữa." },
    ],
  },
  {
    key: "one-year",
    hoursAgo: 500,
    by: 6,
    tag: "share",
    lang: "en",
    body: "One year out. The first month I slept with my shoes on. Last night I fell asleep with the window open, listening to frogs. To anyone in month one: the frogs are coming.",
    replies: [
      { by: 0, lang: "en", body: "Month two here. Holding on for the frogs." },
      { by: 9, lang: "en", body: "I'm going to think about this sentence for a long time." },
      { by: 8, lang: "vi", body: "Cảm ơn bạn đã quay lại kể cho tụi mình nghe." },
      { by: 14, lang: "my", body: "ဖားအော်သံလေးတွေကို ကျွန်မလည်း စောင့်နေမယ်။" },
    ],
  },
  {
    key: "me-chong",
    hoursAgo: 560,
    by: 10,
    tag: "support",
    lang: "vi",
    body: "Mẹ chồng mình là người đầu tiên nói “con không phải chịu đựng đâu”. Mình cứ nghĩ bà sẽ bênh con trai. Hoá ra bà từng ở đúng chỗ của mình, ba mươi năm trước, và khi đó không ai nói với bà câu ấy.",
    replies: [
      { by: 13, lang: "vi", body: "Hai người phụ nữ, ba mươi năm, một câu nói. Ôm cả hai." },
      { by: 3, lang: "en", body: "She broke the chain for you. What a woman." },
    ],
  },
];
