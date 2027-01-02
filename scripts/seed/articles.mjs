/**
 * Learn guides for `npm run db:seed`, in display order (the first six are the
 * colour bands). General information only. The legal points (the 2022 Law on
 * Domestic Violence Prevention and Control, the 2019 Labour Code) and the VI/MY
 * text need expert and native-speaker review before a pilot.
 *
 * Body format (lib/content.ts): blank lines separate blocks, "## " is a
 * heading, "- " lines are a list.
 */
const C = {
  relationships: { en: "Healthy relationships", vi: "Mối quan hệ lành mạnh", my: "ကျန်းမာသော ဆက်ဆံရေး" },
  rights: { en: "Your rights", vi: "Quyền của bạn", my: "သင့်အခွင့်အရေး" },
  safety: { en: "Safety planning", vi: "Kế hoạch an toàn", my: "ဘေးကင်းရေး အစီအစဉ်" },
  lgbtq: { en: "LGBTQ+ life", vi: "Cuộc sống LGBTQ+", my: "LGBTQ+ ဘဝ" },
  work: { en: "Work and migration", vi: "Việc làm và di cư", my: "အလုပ်နှင့် ရွှေ့ပြောင်းသွားလာမှု" },
  wellbeing: { en: "Wellbeing", vi: "Sức khoẻ tinh thần", my: "စိတ်ကျန်းမာရေး" },
};

export const articles = [
  {
    slug: "early-signs-of-control",
    category: C.relationships,
    minutes: 2,
    title: {
      en: "Early signs of control",
      vi: "Dấu hiệu sớm của sự kiểm soát",
      my: "ထိန်းချုပ်မှု၏ အစောပိုင်း လက္ခဏာများ",
    },
    body: {
      en: `Control rarely starts with shouting. It often starts small, and it can look like care. One sign on its own may mean little. A pattern means a lot.

## What it can look like

- They check your phone, or want your passwords "because we have no secrets".
- They sulk or get angry when you see friends or family.
- They decide what you wear, spend or post.
- You plan your day around their mood.

## A question that helps

Ask yourself: could I say no to this, and would the evening still be calm? If the answer is no, that is worth noticing.

## What you can do

- Tell one person you trust what has been happening.
- Keep a little money and your papers where only you can reach them.
- Talk to a counsellor in the Support Hub. You don't have to be ready to leave to ask for help.`,
      vi: `Kiểm soát hiếm khi bắt đầu bằng tiếng quát. Nó thường bắt đầu rất nhỏ và trông giống sự quan tâm. Một dấu hiệu riêng lẻ có thể chưa nói lên điều gì. Nhưng khi nó lặp lại, bạn nên để ý.

## Có thể trông như thế nào

- Họ kiểm tra điện thoại, hoặc đòi mật khẩu "vì mình đâu có gì giấu nhau".
- Họ giận dỗi khi bạn gặp bạn bè hoặc gia đình.
- Họ quyết định bạn mặc gì, tiêu gì, đăng gì.
- Bạn sắp xếp cả ngày theo tâm trạng của họ.

## Một câu hỏi hữu ích

Hãy tự hỏi: mình có thể nói không với việc này, và buổi tối vẫn yên bình chứ? Nếu câu trả lời là không, điều đó đáng để tâm.

## Bạn có thể làm gì

- Kể cho một người bạn tin về những gì đang xảy ra.
- Giữ một ít tiền và giấy tờ ở nơi chỉ bạn lấy được.
- Nói chuyện với chuyên viên tư vấn trong Trung tâm hỗ trợ. Bạn không cần sẵn sàng rời đi mới được nhờ giúp.`,
      my: `ထိန်းချုပ်မှုသည် အော်ဟစ်ခြင်းဖြင့် စလေ့မရှိပါ။ သေးငယ်စွာ စတတ်ပြီး ဂရုစိုက်မှုနှင့် တူတတ်သည်။ လက္ခဏာတစ်ခုတည်းက အဓိပ္ပာယ်မရှိနိုင်ပါ။ ထပ်ခါထပ်ခါ ဖြစ်နေလျှင် သတိပြုပါ။

## မည်သို့ ဖြစ်တတ်သနည်း

- "လျှို့ဝှက်စရာ မရှိဘူးလေ" ဟုဆိုကာ သင့်ဖုန်းကို စစ်ခြင်း၊ စကားဝှက် တောင်းခြင်း။
- သူငယ်ချင်း သို့မဟုတ် မိသားစုနှင့် တွေ့လျှင် စိတ်ဆိုးခြင်း။
- သင် ဘာဝတ်ရမည်၊ ဘာသုံးရမည်၊ ဘာတင်ရမည်ကို ဆုံးဖြတ်ခြင်း။
- သူ့စိတ်အခြေအနေကို ကြည့်ပြီး သင့်တစ်နေ့တာကို စီစဉ်ရခြင်း။

## အထောက်အကူပြုသော မေးခွန်း

ဒါကို ငြင်းလိုက်ရင် ညနေခင်းက ဆက်ပြီး အေးချမ်းနေမလား ဟု ကိုယ့်ကိုယ်ကို မေးကြည့်ပါ။ အဖြေက "မဟုတ်ဘူး" ဆိုလျှင် ဂရုပြုသင့်ပါသည်။

## သင် လုပ်နိုင်သည်များ

- ဖြစ်နေသည်များကို ယုံကြည်ရသူ တစ်ဦးအား ပြောပြပါ။
- ငွေအနည်းငယ်နှင့် စာရွက်စာတမ်းများကို သင်သာ ယူနိုင်သောနေရာတွင် ထားပါ။
- ကူညီရေးဌာနရှိ အကြံပေးသူနှင့် စကားပြောပါ။ အကူအညီတောင်းရန် ထွက်သွားဖို့ အဆင်သင့် ဖြစ်စရာ မလိုပါ။`,
    },
  },
  {
    slug: "domestic-violence-and-the-law",
    category: C.rights,
    minutes: 2,
    title: {
      en: "Violence at home and the law",
      vi: "Bạo lực gia đình và pháp luật",
      my: "အိမ်တွင်းအကြမ်းဖက်မှုနှင့် ဥပဒေ",
    },
    body: {
      en: `Vietnam has a law against domestic violence. The current version was passed in 2022 and has applied since July 2023. This is an overview, not legal advice.

## What counts

Violence is more than hitting. The law also covers emotional, sexual and economic abuse, such as constant insults, forced sex, or taking your wages. It can apply to former spouses and to couples who live together without being married.

## What you can ask for

- Protection, and help to reach a safe place.
- Medical care and a record of your injuries.
- A no-contact decision that orders the person to stay away from you.
- Counselling and legal aid.

## Where to report

You can go to the police or the People's Committee of the commune or ward. Someone else can report for you. If you are in danger now, call 113.

A legal-aid service in the Support Hub can explain what fits your situation.`,
      vi: `Việt Nam có Luật Phòng, chống bạo lực gia đình. Bản hiện hành được thông qua năm 2022 và áp dụng từ tháng 7 năm 2023. Đây là thông tin chung, không phải tư vấn pháp lý.

## Những gì được coi là bạo lực

Bạo lực không chỉ là đánh. Luật còn nói đến bạo lực tinh thần, tình dục và kinh tế, ví dụ thường xuyên xúc phạm, ép quan hệ hoặc lấy hết tiền lương. Luật có thể áp dụng cả với vợ chồng đã ly hôn và người chung sống như vợ chồng.

## Bạn có thể yêu cầu gì

- Được bảo vệ và giúp đến nơi an toàn.
- Được chăm sóc y tế và ghi nhận thương tích.
- Quyết định cấm tiếp xúc, buộc người đó tránh xa bạn.
- Tư vấn tâm lý và trợ giúp pháp lý.

## Báo ở đâu

Bạn có thể đến công an hoặc Uỷ ban nhân dân xã, phường. Người khác cũng có thể báo giúp bạn. Nếu đang nguy hiểm, hãy gọi 113.

Dịch vụ trợ giúp pháp lý trong Trung tâm hỗ trợ có thể giải thích cách phù hợp với hoàn cảnh của bạn.`,
      my: `ဗီယက်နမ်တွင် အိမ်တွင်းအကြမ်းဖက်မှု တားဆီးရေး ဥပဒေ ရှိသည်။ လက်ရှိဥပဒေကို ၂၀၂၂ တွင် အတည်ပြုခဲ့ပြီး ၂၀၂၃ ဇူလိုင်မှ စတင်အသုံးပြုသည်။ ဤစာသည် အထွေထွေအချက်အလက်သာဖြစ်ပြီး ဥပဒေအကြံပေးချက် မဟုတ်ပါ။

## မည်သည်တို့ ပါဝင်သနည်း

အကြမ်းဖက်မှုသည် ရိုက်နှက်ခြင်းသာ မဟုတ်ပါ။ စိတ်ပိုင်း၊ လိင်ပိုင်းနှင့် စီးပွားရေး အကြမ်းဖက်မှုများလည်း ပါဝင်သည်။ ဥပမာ အမြဲစော်ကားခြင်း၊ လိင်ဆက်ဆံရန် အတင်းအကျပ်ပြုခြင်း၊ လုပ်ခကို ယူထားခြင်း။ ကွာရှင်းပြီးသူများနှင့် လက်မထပ်ဘဲ အတူနေသူများကိုလည်း အကျုံးဝင်နိုင်သည်။

## သင် တောင်းဆိုနိုင်သည်များ

- အကာအကွယ်နှင့် လုံခြုံသောနေရာသို့ သွားရန် အကူအညီ။
- ဆေးကုသမှုနှင့် ဒဏ်ရာမှတ်တမ်း။
- ထိုသူအား သင့်အနားမကပ်ရန် တားမြစ်သော ဆုံးဖြတ်ချက်။
- စိတ်ပိုင်းဆိုင်ရာ အကြံပေးမှုနှင့် ဥပဒေအကူအညီ။

## ဘယ်မှာ တိုင်ကြားရမလဲ

ရဲစခန်း သို့မဟုတ် ရပ်ကွက်/ကျေးရွာ ပြည်သူ့ကော်မတီသို့ သွားနိုင်သည်။ အခြားသူက သင့်ကိုယ်စား တိုင်ကြားပေးနိုင်သည်။ ယခု အန္တရာယ်ရှိနေလျှင် 113 ကို ခေါ်ပါ။

ကူညီရေးဌာနရှိ ဥပဒေအကူအညီဌာနက သင့်အခြေအနေနှင့် ကိုက်ညီသည်ကို ရှင်းပြပေးနိုင်သည်။`,
    },
  },
  {
    slug: "a-safety-plan-for-today",
    category: C.safety,
    minutes: 2,
    title: {
      en: "A safety plan for today",
      vi: "Kế hoạch an toàn cho hôm nay",
      my: "ယနေ့အတွက် ဘေးကင်းရေး အစီအစဉ်",
    },
    body: {
      en: `A safety plan is a few decisions made while things are calm, so you don't have to make them when they aren't. Take what fits and leave the rest.

## At home

- Notice which rooms have a way out. Try to avoid the kitchen and bathroom during an argument.
- Agree on a code word with a friend or neighbour that means "call for help".
- Learn two phone numbers by heart.

## A bag, kept somewhere else

- ID, children's papers, and copies of anything important.
- Some cash, keys, a charger and medicine.
- Leave it with someone you trust, or at work.

## If you leave

- Go when the other person is out, if you can.
- Turn off location sharing on your phone.
- Tell the school or your workplace who may not collect your child or ask about you.

Look at your plan again whenever something changes.`,
      vi: `Kế hoạch an toàn là vài quyết định được đưa ra lúc bình yên, để bạn không phải nghĩ khi mọi thứ căng thẳng. Hãy lấy những gì hợp với bạn.

## Ở nhà

- Để ý phòng nào có lối ra. Khi cãi vã, cố tránh bếp và phòng tắm.
- Thống nhất một mật khẩu với bạn hoặc hàng xóm, nghĩa là "hãy gọi giúp".
- Học thuộc hai số điện thoại.

## Một chiếc túi để ở nơi khác

- Giấy tờ tuỳ thân, giấy tờ của con và bản sao những thứ quan trọng.
- Ít tiền mặt, chìa khoá, sạc điện thoại và thuốc.
- Gửi ở nhà người bạn tin hoặc ở chỗ làm.

## Khi rời đi

- Nếu được, hãy đi lúc người kia vắng nhà.
- Tắt chia sẻ vị trí trên điện thoại.
- Báo cho trường học hoặc nơi làm việc biết ai không được đón con hoặc hỏi về bạn.

Xem lại kế hoạch mỗi khi có điều gì thay đổi.`,
      my: `ဘေးကင်းရေးအစီအစဉ်ဆိုသည်မှာ အေးချမ်းချိန်တွင် ကြိုချထားသော ဆုံးဖြတ်ချက်အနည်းငယ် ဖြစ်သည်။ သင်နှင့် ကိုက်ညီသည်ကိုသာ ယူပါ။

## အိမ်တွင်

- ထွက်ပေါက်ရှိသော အခန်းများကို မှတ်ထားပါ။ စကားများချိန် မီးဖိုခန်းနှင့် ရေချိုးခန်းကို ရှောင်ပါ။
- "အကူအညီခေါ်ပေးပါ" ဟု အဓိပ္ပာယ်ရသော စကားဝှက်ကို သူငယ်ချင်း သို့မဟုတ် အိမ်နီးချင်းနှင့် သဘောတူထားပါ။
- ဖုန်းနံပါတ် နှစ်ခုကို အလွတ်ကျက်ထားပါ။

## အခြားနေရာတွင် ထားသော အိတ်

- မှတ်ပုံတင်၊ ကလေးစာရွက်စာတမ်းနှင့် အရေးကြီးစာရွက် မိတ္တူများ။
- ငွေသားအနည်းငယ်၊ သော့၊ ဖုန်းအားသွင်းကြိုးနှင့် ဆေး။
- ယုံကြည်ရသူ သို့မဟုတ် အလုပ်တွင် ထားပါ။

## ထွက်သွားသည့်အခါ

- ဖြစ်နိုင်လျှင် တစ်ဖက်လူ မရှိချိန်တွင် သွားပါ။
- ဖုန်းရှိ တည်နေရာမျှဝေမှုကို ပိတ်ပါ။
- ကလေးကို ဘယ်သူ မကြိုရ၊ သင့်အကြောင်း ဘယ်သူ့ကို မပြောရဆိုသည်ကို ကျောင်း သို့မဟုတ် အလုပ်သို့ ပြောထားပါ။

အခြေအနေပြောင်းတိုင်း အစီအစဉ်ကို ပြန်ကြည့်ပါ။`,
    },
  },
  {
    slug: "coming-out-at-your-pace",
    category: C.lgbtq,
    minutes: 2,
    title: {
      en: "Coming out at your own pace",
      vi: "Công khai theo nhịp của bạn",
      my: "ကိုယ့်အချိန်နှင့်ကိုယ် ဖွင့်ပြောခြင်း",
    },
    body: {
      en: `You don't owe anyone this conversation. You can tell one person, everyone, or no one, and you can change your mind later. Vietnam's Ministry of Health has said clearly that being gay, bisexual or transgender is not an illness.

## Before you tell someone

- Start with the person most likely to be kind.
- Listen to how they talk about LGBTQ+ people on TV. It tells you something.
- If you depend on your family for housing or money, have a place to stay in mind first.

## Ways to begin

- "I want to tell you something because I trust you."
- "You don't have to say anything right now."
- A letter is fine. So is a text message.

## Afterwards

A first reaction is not always the last one. Some people need weeks. Plan something gentle for that evening, with someone who already knows.`,
      vi: `Bạn không nợ ai cuộc trò chuyện này. Bạn có thể nói với một người, với tất cả hoặc không ai cả, và có thể đổi ý sau này. Bộ Y tế đã khẳng định: đồng tính, song tính hay chuyển giới không phải là bệnh.

## Trước khi nói

- Bắt đầu với người có khả năng dịu dàng nhất.
- Để ý cách họ nói về người LGBTQ+ trên tivi. Điều đó cho bạn biết ít nhiều.
- Nếu còn phụ thuộc gia đình về chỗ ở hoặc tiền bạc, hãy nghĩ trước một nơi có thể ở tạm.

## Cách mở lời

- "Con muốn nói với mẹ một chuyện, vì con tin mẹ."
- "Bạn không cần trả lời ngay đâu."
- Viết thư cũng được. Nhắn tin cũng được.

## Sau đó

Phản ứng đầu tiên không phải lúc nào cũng là cuối cùng. Có người cần vài tuần. Tối hôm đó, hãy lên kế hoạch cho một điều nhẹ nhàng, cùng người đã biết chuyện.`,
      my: `ဤစကားကို မည်သူ့ကိုမျှ မဖြစ်မနေ ပြောရန် မလိုပါ။ တစ်ယောက်တည်းကို၊ အားလုံးကို သို့မဟုတ် ဘယ်သူ့ကိုမျှ မပြောဘဲ နေနိုင်ပြီး နောက်မှ စိတ်ပြောင်းလည်း ရသည်။ လိင်တူချစ်သူ၊ လိင်နှစ်မျိုးလုံးကို ချစ်သူ သို့မဟုတ် လိင်ပြောင်းသူ ဖြစ်ခြင်းသည် ရောဂါမဟုတ်ကြောင်း ဗီယက်နမ် ကျန်းမာရေးဝန်ကြီးဌာနက ပြောထားသည်။

## မပြောမီ

- ကြင်နာနိုင်ခြေ အများဆုံးသူနှင့် စပါ။
- တီဗီထဲက LGBTQ+ လူများအကြောင်း သူ ဘယ်လိုပြောသလဲ နားထောင်ပါ။
- နေစရာ သို့မဟုတ် ငွေကြေးအတွက် မိသားစုကို မှီခိုနေရလျှင် ခေတ္တနေနိုင်မည့်နေရာကို ကြိုစဉ်းစားထားပါ။

## စကားစနည်း

- "ယုံကြည်လို့ တစ်ခု ပြောပြချင်တယ်။"
- "အခုချက်ချင်း ဘာမှ ပြန်မပြောလည်း ရပါတယ်။"
- စာရေးလည်း ရသည်။ မက်ဆေ့ချ် ပို့လည်း ရသည်။

## ပြီးနောက်

ပထမဆုံး တုံ့ပြန်မှုသည် နောက်ဆုံး တုံ့ပြန်မှု မဟုတ်တတ်ပါ။ အချို့လူများ ရက်သတ္တပတ်များစွာ လိုသည်။ ထိုညနေအတွက် သိပြီးသားသူ တစ်ဦးနှင့် စိတ်အေးစရာ တစ်ခု စီစဉ်ထားပါ။`,
    },
  },
  {
    slug: "your-papers-belong-to-you",
    category: C.work,
    minutes: 2,
    title: {
      en: "Your papers belong to you",
      vi: "Giấy tờ của bạn là của bạn",
      my: "သင့်စာရွက်စာတမ်းသည် သင့်ဟာ",
    },
    body: {
      en: `Some employers say they will "keep your passport safe". Under Vietnam's Labour Code, an employer may not hold the original of your ID, degrees or certificates.

## Protect yourself early

- Photograph every page of your passport, visa and contract, and send the pictures to someone you trust.
- Give copies, never originals.
- Keep a note of your hours and your pay, week by week.

## If someone has your papers

- Ask for them back in writing. A message is enough, and it is a record.
- Don't sign anything you can't read. Ask for it in your language.
- Contact a migrant or legal-aid service in the Support Hub. They can write or call for you.
- Your embassy or consulate can tell you how to replace a passport.

If you are locked in or threatened, this is an emergency. Call 113.`,
      vi: `Có chủ lao động nói sẽ "giữ hộ chiếu cho an toàn". Theo Bộ luật Lao động, người sử dụng lao động không được giữ bản chính giấy tờ tuỳ thân, văn bằng, chứng chỉ của bạn.

## Tự bảo vệ từ sớm

- Chụp mọi trang hộ chiếu, thị thực và hợp đồng, rồi gửi cho người bạn tin.
- Chỉ đưa bản sao, không đưa bản chính.
- Ghi lại giờ làm và tiền lương theo từng tuần.

## Nếu ai đó đang giữ giấy tờ của bạn

- Yêu cầu trả lại bằng văn bản. Một tin nhắn là đủ, và đó là bằng chứng.
- Đừng ký thứ bạn không đọc được. Hãy yêu cầu bản bằng ngôn ngữ của bạn.
- Liên hệ dịch vụ cho người di cư hoặc trợ giúp pháp lý trong Trung tâm hỗ trợ. Họ có thể viết thư hoặc gọi điện thay bạn.
- Đại sứ quán hoặc lãnh sự quán có thể hướng dẫn cấp lại hộ chiếu.

Nếu bạn bị nhốt hoặc đe doạ, đó là tình huống khẩn cấp. Hãy gọi 113.`,
      my: `အချို့အလုပ်ရှင်များက "ပတ်စပို့ကို လုံခြုံအောင် သိမ်းပေးမယ်" ဟု ပြောတတ်သည်။ ဗီယက်နမ် အလုပ်သမားဥပဒေအရ အလုပ်ရှင်သည် သင့်မှတ်ပုံတင်၊ ဘွဲ့လက်မှတ်၊ အောင်လက်မှတ် မူရင်းများကို သိမ်းထားခွင့် မရှိပါ။

## စောစီးစွာ ကာကွယ်ပါ

- ပတ်စပို့၊ ဗီဇာနှင့် စာချုပ် စာမျက်နှာတိုင်းကို ဓာတ်ပုံရိုက်ပြီး ယုံကြည်ရသူထံ ပို့ထားပါ။
- မိတ္တူသာ ပေးပါ။ မူရင်း မပေးပါနှင့်။
- အလုပ်ချိန်နှင့် လုပ်ခကို အပတ်စဉ် မှတ်ထားပါ။

## တစ်စုံတစ်ယောက်က သိမ်းထားလျှင်

- စာဖြင့် ပြန်တောင်းပါ။ မက်ဆေ့ချ်တစ်စောင်လည်း လုံလောက်ပြီး အထောက်အထား ဖြစ်သည်။
- မဖတ်တတ်သော စာကို လက်မှတ်မထိုးပါနှင့်။ သင့်ဘာသာစကားဖြင့် တောင်းပါ။
- ကူညီရေးဌာနရှိ ရွှေ့ပြောင်းလုပ်သား သို့မဟုတ် ဥပဒေအကူအညီဌာနကို ဆက်သွယ်ပါ။ သင့်ကိုယ်စား စာရေး သို့မဟုတ် ဖုန်းခေါ်ပေးနိုင်သည်။
- ပတ်စပို့အသစ် လုပ်နည်းကို သံရုံး သို့မဟုတ် ကောင်စစ်ဝန်ရုံးတွင် မေးနိုင်သည်။

ပိတ်လှောင်ခံရလျှင် သို့မဟုတ် ခြိမ်းခြောက်ခံရလျှင် အရေးပေါ်ဖြစ်သည်။ 113 ကို ခေါ်ပါ။`,
    },
  },
  {
    slug: "when-a-friend-tells-you",
    category: C.relationships,
    minutes: 2,
    title: {
      en: "When a friend tells you",
      vi: "Khi một người bạn kể với bạn",
      my: "သူငယ်ချင်းက ဖွင့်ပြောလာသည့်အခါ",
    },
    body: {
      en: `If a friend tells you someone is hurting them, you don't need the perfect words. Staying calm and believing them already helps.

## Say

- "I believe you."
- "It's not your fault."
- "What would help right now?"

## Try not to say

- "Why don't you just leave?" Leaving can be the most dangerous moment.
- "He seems so nice."
- "If I were you…"

## Do

- Let them choose the speed. Don't confront the other person.
- Offer something small and real: a sofa, a ride, minding the children.
- Ask if it is safe to text, and what name to use.
- Keep it private, unless someone's life is in danger.

Look after yourself too. Hearing this is heavy, and you can also call a counsellor.`,
      vi: `Nếu một người bạn kể rằng họ đang bị làm đau, bạn không cần lời nói hoàn hảo. Chỉ cần bình tĩnh và tin họ đã là giúp rồi.

## Nên nói

- "Mình tin bạn."
- "Đó không phải lỗi của bạn."
- "Lúc này điều gì sẽ giúp được bạn?"

## Tránh nói

- "Sao không bỏ đi?" Lúc rời đi có thể là lúc nguy hiểm nhất.
- "Trông anh ấy hiền mà."
- "Nếu là mình thì…"

## Nên làm

- Để bạn ấy chọn nhịp độ. Đừng đối chất với người kia.
- Đề nghị điều nhỏ và cụ thể: một chỗ ngủ, một chuyến xe, trông con giúp.
- Hỏi xem nhắn tin có an toàn không và nên lưu tên gì.
- Giữ kín, trừ khi có người nguy hiểm đến tính mạng.

Hãy chăm sóc cả bản thân. Nghe những chuyện này rất nặng, và bạn cũng có thể gọi cho chuyên viên tư vấn.`,
      my: `သူငယ်ချင်းက တစ်စုံတစ်ယောက် နာကျင်အောင်လုပ်နေသည်ဟု ပြောလာလျှင် ပြီးပြည့်စုံသော စကား မလိုပါ။ စိတ်အေးအေးထားပြီး ယုံကြည်ပေးခြင်းကပင် ကူညီရာရောက်သည်။

## ပြောသင့်သည်

- "ငါ နင့်ကို ယုံတယ်။"
- "ဒါ နင့်အပြစ် မဟုတ်ဘူး။"
- "အခု ဘာလုပ်ပေးရင် အဆင်ပြေမလဲ။"

## ရှောင်သင့်သည်

- "ဘာလို့ ထွက်မသွားတာလဲ။" ထွက်သွားချိန်သည် အန္တရာယ်အများဆုံး ဖြစ်တတ်သည်။
- "သူက လူကောင်းပုံပဲ။"
- "ငါသာဆိုရင်…"

## လုပ်သင့်သည်

- အရှိန်ကို သူ့ကို ရွေးခိုင်းပါ။ တစ်ဖက်လူကို သွားမမေးပါနှင့်။
- သေးငယ်ပြီး လက်တွေ့ကျသည်ကို ကမ်းလှမ်းပါ။ အိပ်စရာ၊ လိုက်ပို့ခြင်း၊ ကလေးထိန်းပေးခြင်း။
- စာပို့ရန် လုံခြုံသလား၊ ဘယ်နာမည် သုံးရမလဲ မေးပါ။
- အသက်အန္တရာယ် မရှိလျှင် လျှို့ဝှက်ထားပါ။

ကိုယ့်ကိုယ်ကိုလည်း ဂရုစိုက်ပါ။ ဤသို့ ကြားရခြင်းသည် လေးလံပြီး သင်လည်း အကြံပေးသူကို ခေါ်နိုင်သည်။`,
    },
  },
  {
    slug: "harassment-at-work",
    category: C.work,
    minutes: 2,
    title: {
      en: "Harassment at work",
      vi: "Quấy rối nơi làm việc",
      my: "အလုပ်ခွင်တွင် နှောင့်ယှက်ခြင်း",
    },
    body: {
      en: `Sexual harassment at work can be touching, comments, messages or a "joke" that keeps coming back. Vietnam's Labour Code forbids it, and employers must have rules against it.

## Keep a record

- Date, time, place, what was said or done, and who saw it.
- Save messages and take screenshots.
- Keep the notes off your work computer.

## Report it

- Write to your manager, HR or the trade union. Ask for a reply in writing.
- If others have been through the same, go together.
- A legal-aid service can read your letter before you send it.

## If you need to leave

The Labour Code lets a worker who is sexually harassed at work end the contract without the usual notice period. Get advice first, so you don't lose pay you are owed.`,
      vi: `Quấy rối tình dục nơi làm việc có thể là đụng chạm, lời nói, tin nhắn hoặc một câu "đùa" lặp đi lặp lại. Bộ luật Lao động nghiêm cấm điều này, và nơi làm việc phải có quy định phòng chống.

## Ghi lại

- Ngày, giờ, địa điểm, điều đã nói hoặc làm, và ai chứng kiến.
- Lưu tin nhắn, chụp màn hình.
- Không lưu ghi chép trên máy tính của công ty.

## Báo cáo

- Viết cho quản lý, phòng nhân sự hoặc công đoàn. Yêu cầu trả lời bằng văn bản.
- Nếu người khác cũng bị, hãy đi cùng nhau.
- Dịch vụ trợ giúp pháp lý có thể đọc đơn trước khi bạn gửi.

## Nếu bạn cần nghỉ việc

Bộ luật Lao động cho phép người lao động bị quấy rối tình dục tại nơi làm việc chấm dứt hợp đồng mà không cần báo trước. Hãy hỏi ý kiến trước, để không mất khoản lương bạn được nhận.`,
      my: `အလုပ်ခွင်တွင် လိင်ပိုင်းဆိုင်ရာ နှောင့်ယှက်ခြင်းသည် ထိကိုင်ခြင်း၊ စကား၊ မက်ဆေ့ချ် သို့မဟုတ် ထပ်ခါထပ်ခါ "နောက်ပြောင်" ခြင်း ဖြစ်နိုင်သည်။ ဗီယက်နမ် အလုပ်သမားဥပဒေက တားမြစ်ထားပြီး အလုပ်ရှင်တွင် တားဆီးရေးစည်းမျဉ်း ရှိရမည်။

## မှတ်တမ်းထားပါ

- ရက်စွဲ၊ အချိန်၊ နေရာ၊ ပြောခဲ့ လုပ်ခဲ့သည်များနှင့် မြင်တွေ့သူ။
- မက်ဆေ့ချ်များ သိမ်းပြီး screenshot ရိုက်ပါ။
- မှတ်စုများကို ကုမ္ပဏီကွန်ပျူတာတွင် မထားပါနှင့်။

## တိုင်ကြားပါ

- မန်နေဂျာ၊ HR သို့မဟုတ် အလုပ်သမားသမဂ္ဂသို့ စာရေးပါ။ စာဖြင့် ပြန်ကြားရန် တောင်းပါ။
- အခြားသူများလည်း ကြုံဖူးလျှင် အတူတူသွားပါ။
- မပို့မီ ဥပဒေအကူအညီဌာနက သင့်စာကို ဖတ်ပေးနိုင်သည်။

## အလုပ်ထွက်ရန် လိုလျှင်

အလုပ်ခွင်တွင် လိင်ပိုင်းဆိုင်ရာ နှောင့်ယှက်ခံရသော အလုပ်သမားသည် ကြိုတင်အကြောင်းကြားစရာ မလိုဘဲ စာချုပ်ရပ်စဲနိုင်သည်။ ရစရာလုပ်ခ မဆုံးရှုံးစေရန် အရင် အကြံဉာဏ်ယူပါ။`,
    },
  },
  {
    slug: "money-of-your-own",
    category: C.relationships,
    minutes: 2,
    title: {
      en: "Money of your own",
      vi: "Tiền của riêng bạn",
      my: "ကိုယ်ပိုင်ငွေ",
    },
    body: {
      en: `When someone takes your pay, makes you account for every purchase or stops you from working, that is economic abuse. It is often the reason people feel they can't leave.

## Small steps

- Know what comes in and goes out each month, even if you don't control it yet.
- Open an account in your name only, with a new PIN. Use a phone number and email the other person can't open.
- Put away a small amount regularly. Small and steady is fine.

## Papers worth copying

- Bank books, land or house papers, loans, and your marriage certificate.
- Payslips and your work contract.

## Get support

Legal-aid services can explain shared property and child support. Some groups in the Support Hub offer training and small grants for women starting again.`,
      vi: `Khi ai đó lấy lương của bạn, bắt bạn giải trình từng khoản chi hoặc không cho bạn đi làm, đó là bạo lực kinh tế. Đây thường là lý do khiến nhiều người thấy mình không thể rời đi.

## Những bước nhỏ

- Nắm được mỗi tháng thu bao nhiêu, chi bao nhiêu, kể cả khi bạn chưa được quyết định.
- Mở tài khoản chỉ đứng tên bạn, với mã PIN mới. Dùng số điện thoại và email mà người kia không mở được.
- Để dành đều đặn. Ít mà đều là tốt rồi.

## Giấy tờ nên sao lại

- Sổ tiết kiệm, giấy tờ nhà đất, khoản vay và giấy đăng ký kết hôn.
- Phiếu lương và hợp đồng lao động.

## Tìm hỗ trợ

Dịch vụ trợ giúp pháp lý có thể giải thích về tài sản chung và cấp dưỡng cho con. Một số nhóm trong Trung tâm hỗ trợ có khoá học nghề và vốn nhỏ cho phụ nữ bắt đầu lại.`,
      my: `သင့်လုပ်ခကို ယူထားခြင်း၊ ဝယ်သမျှကို ရှင်းပြခိုင်းခြင်း သို့မဟုတ် အလုပ်မလုပ်ရန် တားခြင်းသည် စီးပွားရေးအကြမ်းဖက်မှု ဖြစ်သည်။ လူများစွာ ထွက်မသွားနိုင်ဟု ခံစားရသည့် အကြောင်းရင်း ဖြစ်တတ်သည်။

## ခြေလှမ်းငယ်များ

- သင် မထိန်းချုပ်ရသေးလျှင်ပင် လစဉ် ဝင်ငွေထွက်ငွေကို သိထားပါ။
- သင့်အမည်တစ်ခုတည်းဖြင့် ဘဏ်စာရင်းဖွင့်ပြီး PIN အသစ် သုံးပါ။ တစ်ဖက်လူ ဖွင့်မရသော ဖုန်းနံပါတ်နှင့် အီးမေးလ် သုံးပါ။
- ပုံမှန် အနည်းငယ်စီ စုပါ။ နည်းနည်းနှင့် မှန်မှန်က ကောင်းသည်။

## မိတ္တူကူးထားသင့်သော စာရွက်များ

- ဘဏ်စာအုပ်၊ အိမ်မြေစာရွက်၊ ချေးငွေနှင့် လက်ထပ်စာချုပ်။
- လစာစာရွက်နှင့် အလုပ်စာချုပ်။

## အကူအညီရယူပါ

ဥပဒေအကူအညီဌာနများက ပူးတွဲပိုင်ဆိုင်မှုနှင့် ကလေးစရိတ်အကြောင်း ရှင်းပြနိုင်သည်။ ကူညီရေးဌာနရှိ အချို့အဖွဲ့များက ပြန်လည်စတင်မည့် အမျိုးသမီးများအတွက် သင်တန်းနှင့် ထောက်ပံ့ငွေငယ် ပေးသည်။`,
    },
  },
  {
    slug: "your-first-counselling-call",
    category: C.wellbeing,
    minutes: 1,
    title: {
      en: "Your first counselling call",
      vi: "Cuộc gọi tư vấn đầu tiên",
      my: "ပထမဆုံး အကြံပေးဖုန်းခေါ်ဆိုမှု",
    },
    body: {
      en: `Most people are nervous before the first call. The person who answers knows that.

## What usually happens

- They say hello and ask if you are safe to talk.
- They ask what you'd like to talk about. "I don't know where to start" is a good answer.
- You don't have to give your real name.

## It may help to

- Call from a private place, or while walking outside.
- Write down one sentence you want to say.
- Ask: "Is this confidential? When would you have to tell someone?"

You can stop at any moment, and you can hang up and call again. If the first counsellor isn't right for you, try another. That is normal.`,
      vi: `Hầu hết mọi người đều hồi hộp trước cuộc gọi đầu tiên. Người nghe máy hiểu điều đó.

## Thường sẽ diễn ra thế nào

- Họ chào và hỏi bạn có đang nói chuyện an toàn không.
- Họ hỏi bạn muốn nói về điều gì. "Tôi không biết bắt đầu từ đâu" là một câu trả lời tốt.
- Bạn không cần cho biết tên thật.

## Có thể giúp bạn

- Gọi ở nơi riêng tư, hoặc khi đang đi bộ bên ngoài.
- Viết sẵn một câu bạn muốn nói.
- Hỏi: "Cuộc gọi này có được giữ kín không? Khi nào chị phải báo cho người khác?"

Bạn có thể dừng bất cứ lúc nào, cúp máy rồi gọi lại. Nếu chuyên viên đầu tiên không hợp, hãy thử người khác. Điều đó rất bình thường.`,
      my: `ပထမဆုံး ဖုန်းမခေါ်မီ လူအများစု စိတ်လှုပ်ရှားကြသည်။ ဖုန်းကိုင်သူက နားလည်ပါသည်။

## ဘာတွေ ဖြစ်တတ်သလဲ

- နှုတ်ဆက်ပြီး စကားပြောရန် လုံခြုံသလား မေးသည်။
- ဘာအကြောင်း ပြောချင်သလဲ မေးသည်။ "ဘယ်က စရမှန်း မသိဘူး" သည် အဖြေကောင်း ဖြစ်သည်။
- အမည်ရင်း ပြောရန် မလိုပါ။

## အထောက်အကူ ဖြစ်နိုင်သည်များ

- သီးသန့်နေရာမှ သို့မဟုတ် အပြင်တွင် လမ်းလျှောက်ရင်း ခေါ်ပါ။
- ပြောချင်သော စာတစ်ကြောင်း ကြိုရေးထားပါ။
- "ဒါ လျှို့ဝှက်ထားပေးမလား၊ ဘယ်အချိန်မှာ တခြားသူကို ပြောရမလဲ" ဟု မေးပါ။

အချိန်မရွေး ရပ်နိုင်ပြီး ဖုန်းချကာ ပြန်ခေါ်နိုင်သည်။ ပထမအကြံပေးသူနှင့် အဆင်မပြေလျှင် အခြားသူကို စမ်းကြည့်ပါ။ ပုံမှန်ပါပဲ။`,
    },
  },
  {
    slug: "getting-home-at-night",
    category: C.safety,
    minutes: 1,
    title: {
      en: "Getting home at night",
      vi: "Về nhà buổi tối",
      my: "ညဘက် အိမ်ပြန်ခြင်း",
    },
    body: {
      en: `Your safety at night should never be only your job. Until every street is well lit, these habits can help.

## Before you go

- Tell someone your route and when you expect to arrive.
- Charge your phone. Save an emergency number on the first screen.
- With a ride app, check the plate and the driver's photo before you get on.

## On the way

- Walk with colleagues after a late shift, and agree on a meeting point.
- Choose the busier road, even if it is longer.
- If someone follows you, go into a shop, a café or a guarded building and stay there.

## Change the street

Dark corners can be fixed. A letter signed by several neighbours to the ward office or the dormitory manager often works better than one complaint.`,
      vi: `An toàn buổi tối không bao giờ nên chỉ là việc của riêng bạn. Trong khi chờ mọi con đường đủ sáng, những thói quen này có thể giúp ích.

## Trước khi đi

- Cho một người biết bạn đi đường nào và khoảng mấy giờ tới.
- Sạc điện thoại. Lưu số khẩn cấp ở màn hình đầu tiên.
- Nếu đặt xe, kiểm tra biển số và ảnh tài xế trước khi lên.

## Trên đường

- Đi cùng đồng nghiệp sau ca muộn và hẹn sẵn một điểm gặp.
- Chọn đường đông người hơn, dù xa hơn.
- Nếu bị đi theo, hãy vào cửa hàng, quán cà phê hoặc toà nhà có bảo vệ và ở lại đó.

## Thay đổi con đường

Góc tối có thể được sửa. Một lá thư có nhiều hàng xóm cùng ký gửi lên phường hoặc quản lý ký túc xá thường hiệu quả hơn một lời phàn nàn.`,
      my: `ညဘက်ဘေးကင်းရေးသည် သင်တစ်ဦးတည်း၏ တာဝန် မဖြစ်သင့်ပါ။ လမ်းတိုင်း မီးလင်းသည်အထိ ဤအလေ့အထများက ကူညီနိုင်သည်။

## မသွားမီ

- ဘယ်လမ်းက သွားမည်၊ ဘယ်အချိန် ရောက်မည်ကို တစ်ယောက်ယောက်အား ပြောထားပါ။
- ဖုန်းအားသွင်းပါ။ အရေးပေါ်နံပါတ်ကို ပထမမျက်နှာပြင်တွင် သိမ်းထားပါ။
- ကားခေါ်အက်ပ် သုံးလျှင် မတက်မီ ယာဉ်နံပါတ်နှင့် ယာဉ်မောင်းဓာတ်ပုံကို စစ်ပါ။

## လမ်းတွင်

- ညဆိုင်းဆင်းပြီး လုပ်ဖော်ကိုင်ဖက်များနှင့် အတူပြန်ပါ။ တွေ့ဆုံမည့်နေရာ သတ်မှတ်ထားပါ။
- ပိုဝေးလျှင်ပင် လူစည်သောလမ်းကို ရွေးပါ။
- နောက်မှ လိုက်လာလျှင် ဆိုင် သို့မဟုတ် လုံခြုံရေးရှိသော အဆောက်အအုံထဲ ဝင်ပြီး နေပါ။

## လမ်းကို ပြောင်းလဲပါ

မှောင်သောနေရာများကို ပြင်နိုင်သည်။ အိမ်နီးချင်းများစွာ လက်မှတ်ထိုးထားသော စာသည် တစ်ယောက်တည်း တိုင်ကြားခြင်းထက် ပိုထိရောက်တတ်သည်။`,
    },
  },
  {
    slug: "calm-in-five-minutes",
    category: C.wellbeing,
    minutes: 1,
    title: {
      en: "Calm in five minutes",
      vi: "Bình tĩnh trong năm phút",
      my: "ငါးမိနစ်အတွင်း စိတ်ငြိမ်ခြင်း",
    },
    body: {
      en: `When panic comes, your body is trying to protect you. These steps tell it that this moment is safe.

## Five, four, three, two, one

- Name five things you can see.
- Touch four things near you.
- Listen for three sounds.
- Find two smells.
- Notice one taste.

## Breathe out longer

Breathe in while you count to four. Breathe out while you count to six. Do it ten times. The long breath out is the part that helps most.

## Afterwards

Drink some water. Put your feet flat on the floor. Tell someone "that was a hard one".

If this happens often, a counsellor or a doctor can help. You don't have to manage it alone.`,
      vi: `Khi cơn hoảng loạn đến, cơ thể đang cố bảo vệ bạn. Những bước này giúp cơ thể hiểu rằng lúc này đang an toàn.

## Năm, bốn, ba, hai, một

- Gọi tên năm thứ bạn nhìn thấy.
- Chạm vào bốn thứ gần bạn.
- Lắng nghe ba âm thanh.
- Tìm hai mùi hương.
- Nhận ra một vị trong miệng.

## Thở ra dài hơn

Hít vào và đếm đến bốn. Thở ra và đếm đến sáu. Làm mười lần. Hơi thở ra thật dài là phần giúp ích nhất.

## Sau đó

Uống chút nước. Đặt hai bàn chân chạm sàn. Nói với ai đó: "Vừa rồi khó thật".

Nếu điều này hay xảy ra, chuyên viên tư vấn hoặc bác sĩ có thể giúp. Bạn không phải tự xoay xở một mình.`,
      my: `ထိတ်လန့်စိတ် ဝင်လာချိန်တွင် သင့်ခန္ဓာကိုယ်က သင့်ကို ကာကွယ်ရန် ကြိုးစားနေခြင်း ဖြစ်သည်။ ဤအဆင့်များက ယခုအချိန် လုံခြုံကြောင်း ခန္ဓာကိုယ်ကို ပြောပြသည်။

## ငါး၊ လေး၊ သုံး၊ နှစ်၊ တစ်

- မြင်ရသော အရာ ငါးခုကို အမည်ခေါ်ပါ။
- အနီးရှိ အရာ လေးခုကို ထိပါ။
- အသံ သုံးမျိုးကို နားထောင်ပါ။
- အနံ့ နှစ်မျိုးကို ရှာပါ။
- အရသာ တစ်မျိုးကို သတိပြုပါ။

## အသက်ကို ရှည်ရှည် ရှူထုတ်ပါ

လေးအထိ ရေတွက်ရင်း ရှူသွင်းပါ။ ခြောက်အထိ ရေတွက်ရင်း ရှူထုတ်ပါ။ ဆယ်ကြိမ် လုပ်ပါ။ ရှည်ရှည်ရှူထုတ်ခြင်းက အထောက်အကူ အပြုဆုံး ဖြစ်သည်။

## ပြီးနောက်

ရေသောက်ပါ။ ခြေဖဝါးကို ကြမ်းပြင်ပေါ် ချထားပါ။ တစ်ယောက်ယောက်ကို "ခုနက တော်တော်ခက်တယ်" ဟု ပြောပါ။

မကြာခဏ ဖြစ်လျှင် အကြံပေးသူ သို့မဟုတ် ဆရာဝန်က ကူညီနိုင်သည်။ တစ်ယောက်တည်း ကိုင်တွယ်စရာ မလိုပါ။`,
    },
  },
  {
    slug: "job-offers-that-are-traps",
    category: C.work,
    minutes: 2,
    title: {
      en: "Job offers that are traps",
      vi: "Lời mời việc làm là cái bẫy",
      my: "ထောင်ချောက်ဖြစ်သော အလုပ်ကမ်းလှမ်းမှုများ",
    },
    body: {
      en: `Traffickers rarely look like strangers in the dark. Often it is a friendly message, a cousin's friend or an online boyfriend with a job across the border.

## Warning signs

- High pay for easy work, with no experience needed.
- "You must leave tonight" or "don't tell your family yet".
- No written contract, no company address, no video call.
- They want to hold your passport or phone, or say you owe them for travel.

## Check before you go

- Look up the company yourself. Don't use only the links they send.
- Ask to speak to someone who works there now.
- Leave the address, a photo of the contract and a check-in time with your family.

## If you are already there

Send your location to someone you trust when it is safe. In Vietnam call 113, or 111 for a child. What happened is not your fault, and you can ask for help whatever your papers say.`,
      vi: `Kẻ mua bán người hiếm khi là người lạ trong bóng tối. Thường đó là một tin nhắn thân thiện, bạn của người anh họ, hoặc một người yêu qua mạng có việc làm bên kia biên giới.

## Dấu hiệu cảnh báo

- Lương cao, việc nhẹ, không cần kinh nghiệm.
- "Phải đi ngay tối nay" hoặc "khoan nói với gia đình".
- Không hợp đồng, không địa chỉ công ty, không chịu gọi video.
- Họ muốn giữ hộ chiếu, điện thoại, hoặc nói bạn nợ tiền đi lại.

## Kiểm tra trước khi đi

- Tự tìm thông tin công ty. Đừng chỉ dùng đường link họ gửi.
- Xin nói chuyện với một người đang làm ở đó.
- Để lại cho gia đình địa chỉ, ảnh hợp đồng và giờ hẹn gọi về.

## Nếu bạn đã ở đó

Khi an toàn, hãy gửi vị trí cho người bạn tin. Ở Việt Nam gọi 113, hoặc 111 nếu là trẻ em. Chuyện xảy ra không phải lỗi của bạn, và bạn có thể nhờ giúp dù giấy tờ thế nào.`,
      my: `လူကုန်ကူးသူများသည် အမှောင်ထဲက လူစိမ်းနှင့် မတူတတ်ပါ။ ဖော်ရွေသော မက်ဆေ့ချ်၊ ဆွေမျိုး၏ သူငယ်ချင်း သို့မဟုတ် နယ်စပ်တစ်ဖက်တွင် အလုပ်ရှိသည်ဆိုသော အွန်လိုင်းချစ်သူ ဖြစ်တတ်သည်။

## သတိပေးလက္ခဏာများ

- အလုပ်လွယ်၊ လစာများ၊ အတွေ့အကြုံ မလို။
- "ဒီည ထွက်ရမယ်" သို့မဟုတ် "မိသားစုကို မပြောနဲ့ဦး"။
- စာချုပ်မရှိ၊ ကုမ္ပဏီလိပ်စာမရှိ၊ ဗီဒီယိုကော မခေါ်။
- ပတ်စပို့ သို့မဟုတ် ဖုန်းကို သိမ်းချင်ခြင်း၊ ခရီးစရိတ် အကြွေးရှိသည်ဟု ပြောခြင်း။

## မသွားမီ စစ်ဆေးပါ

- ကုမ္ပဏီကို ကိုယ်တိုင် ရှာကြည့်ပါ။ သူတို့ပို့သော လင့်ခ်ကိုသာ မသုံးပါနှင့်။
- လက်ရှိ အလုပ်လုပ်နေသူ တစ်ဦးနှင့် စကားပြောခွင့် တောင်းပါ။
- လိပ်စာ၊ စာချုပ်ဓာတ်ပုံနှင့် ဖုန်းဆက်မည့်အချိန်ကို မိသားစုထံ ထားခဲ့ပါ။

## ရောက်နေပြီဆိုလျှင်

လုံခြုံချိန်တွင် ယုံကြည်ရသူထံ တည်နေရာ ပို့ပါ။ ဗီယက်နမ်တွင် 113 ကို ခေါ်ပါ။ ကလေးဖြစ်လျှင် 111 ကို ခေါ်ပါ။ ဖြစ်ခဲ့သည်မှာ သင့်အပြစ် မဟုတ်ပါ။ စာရွက်စာတမ်း မည်သို့ရှိစေ အကူအညီ တောင်းနိုင်သည်။`,
    },
  },
  {
    slug: "safer-online-dating",
    category: C.safety,
    minutes: 2,
    title: {
      en: "Safer online dating",
      vi: "Hẹn hò trực tuyến an toàn hơn",
      my: "ပိုလုံခြုံသော အွန်လိုင်းချိန်းတွေ့ခြင်း",
    },
    body: {
      en: `Meeting people online can be lovely. A few habits keep the choice in your hands.

## Your profile

- Use photos that aren't on your other accounts, so they can't be searched.
- Leave out your workplace, school and neighbourhood.
- If you aren't out, check whether the app can hide you from your contacts.

## The first meeting

- Have a video call first.
- Choose a busy place, and get there and home by yourself.
- Tell a friend who, where and until when.

## If someone threatens to share your pictures

- Don't pay. Paying usually brings more demands.
- Keep the messages and the account name as proof.
- Report it to the app, and talk to a legal-aid service or the police.

Being threatened this way is a crime against you. It is nothing to be ashamed of.`,
      vi: `Quen nhau qua mạng có thể rất vui. Vài thói quen nhỏ giúp bạn luôn là người lựa chọn.

## Hồ sơ của bạn

- Dùng ảnh chưa đăng ở tài khoản khác, để không bị tìm ngược.
- Không ghi nơi làm việc, trường học, khu bạn ở.
- Nếu bạn chưa công khai, xem ứng dụng có thể ẩn bạn với danh bạ hay không.

## Lần gặp đầu tiên

- Gọi video trước.
- Chọn nơi đông người, tự đi và tự về.
- Cho một người bạn biết bạn gặp ai, ở đâu, đến mấy giờ.

## Nếu ai đó doạ phát tán ảnh của bạn

- Đừng trả tiền. Trả tiền thường dẫn đến đòi thêm.
- Giữ lại tin nhắn và tên tài khoản làm bằng chứng.
- Báo cáo với ứng dụng, và nói chuyện với dịch vụ trợ giúp pháp lý hoặc công an.

Bị đe doạ như vậy là hành vi phạm pháp chống lại bạn. Bạn không có gì phải xấu hổ.`,
      my: `အွန်လိုင်းမှ လူသစ်များနှင့် တွေ့ရခြင်းသည် ပျော်စရာ ဖြစ်နိုင်သည်။ အလေ့အထအနည်းငယ်က ရွေးချယ်ခွင့်ကို သင့်လက်ထဲ ထားပေးသည်။

## သင့်ပရိုဖိုင်

- အခြားအကောင့်များတွင် မတင်ထားသော ဓာတ်ပုံကို သုံးပါ။
- အလုပ်၊ ကျောင်းနှင့် နေရပ်ကို မရေးပါနှင့်။
- ဖွင့်မပြောရသေးလျှင် သင့်ဖုန်းစာရင်းထဲကလူများထံမှ ဖျောက်ထားနိုင်သလား စစ်ပါ။

## ပထမဆုံး တွေ့ဆုံခြင်း

- အရင် ဗီဒီယိုကော ခေါ်ပါ။
- လူစည်သောနေရာကို ရွေးပြီး ကိုယ်တိုင်သွား ကိုယ်တိုင်ပြန်ပါ။
- ဘယ်သူနှင့်၊ ဘယ်မှာ၊ ဘယ်အချိန်အထိ ဆိုသည်ကို သူငယ်ချင်းအား ပြောထားပါ။

## ဓာတ်ပုံဖြန့်မည်ဟု ခြိမ်းခြောက်လျှင်

- ငွေမပေးပါနှင့်။ ပေးလျှင် ထပ်တောင်းတတ်သည်။
- မက်ဆေ့ချ်နှင့် အကောင့်အမည်ကို အထောက်အထားအဖြစ် သိမ်းပါ။
- အက်ပ်သို့ တိုင်ကြားပြီး ဥပဒေအကူအညီဌာန သို့မဟုတ် ရဲနှင့် ပြောပါ။

ဤသို့ ခြိမ်းခြောက်ခြင်းသည် သင့်အပေါ် ကျူးလွန်သော ပြစ်မှု ဖြစ်သည်။ ရှက်စရာ မဟုတ်ပါ။`,
    },
  },
  {
    slug: "chosen-family",
    category: C.lgbtq,
    minutes: 1,
    title: {
      en: "Building a chosen family",
      vi: "Xây một gia đình mình chọn",
      my: "ကိုယ်တိုင်ရွေးချယ်သော မိသားစု",
    },
    body: {
      en: `Family can be the people you were born to. It can also be the ones who know how you take your coffee, and who pick up at 2 a.m. Many LGBTQ+ people have both.

## Where it starts

- One regular thing: a weekly meal, a reading group, a football game.
- Showing up twice. The second time is when people remember your name.
- Asking for small help, and giving it.

## Make it steady

- Choose an emergency contact among your friends, and tell them.
- Celebrate Tết together if going home is hard.
- Agree on who has a spare key.

## If you have no one yet

That is a starting point, not a verdict. Groups in the Support Hub welcome newcomers, and SafeSpace is a good place to say hello first.`,
      vi: `Gia đình có thể là những người sinh ra bạn. Cũng có thể là người biết bạn uống cà phê thế nào và nghe máy lúc hai giờ sáng. Nhiều người LGBTQ+ có cả hai.

## Bắt đầu từ đâu

- Một việc đều đặn: bữa cơm hằng tuần, nhóm đọc sách, trận bóng.
- Đến lần thứ hai. Lần thứ hai là lúc mọi người nhớ tên bạn.
- Nhờ giúp những việc nhỏ, và giúp lại.

## Để bền lâu

- Chọn một người bạn làm liên hệ khẩn cấp và nói cho họ biết.
- Cùng nhau đón Tết nếu việc về nhà quá khó.
- Thống nhất ai giữ chìa khoá dự phòng.

## Nếu bạn chưa có ai

Đó là điểm bắt đầu, không phải lời phán quyết. Các nhóm trong Trung tâm hỗ trợ luôn đón người mới, và SafeSpace là nơi tốt để chào nhau trước.`,
      my: `မိသားစုဆိုသည်မှာ မွေးဖွားပေးသူများ ဖြစ်နိုင်သည်။ သင် ကော်ဖီ ဘယ်လိုသောက်သလဲ သိပြီး မနက်နှစ်နာရီတွင် ဖုန်းကိုင်ပေးသူများလည်း ဖြစ်နိုင်သည်။ LGBTQ+ လူများစွာတွင် နှစ်မျိုးလုံး ရှိသည်။

## ဘယ်က စမလဲ

- ပုံမှန်လုပ်သော အရာတစ်ခု။ အပတ်စဉ် ထမင်းဝိုင်း၊ စာဖတ်ဝိုင်း၊ ဘောလုံးပွဲ။
- ဒုတိယအကြိမ် ထပ်သွားပါ။ ဒုတိယအကြိမ်တွင် သင့်အမည်ကို မှတ်မိကြသည်။
- အကူအညီသေးသေးလေး တောင်းပါ၊ ပြန်လည်း ကူညီပါ။

## ခိုင်မြဲစေရန်

- သူငယ်ချင်းတစ်ဦးကို အရေးပေါ်ဆက်သွယ်ရန်သူအဖြစ် ရွေးပြီး ပြောထားပါ။
- အိမ်ပြန်ရန် ခက်လျှင် နှစ်သစ်ကူးကို အတူ ကျင်းပါ။
- အပိုသော့ ဘယ်သူ့ဆီ ထားမလဲ သဘောတူထားပါ။

## ဘယ်သူမှ မရှိသေးလျှင်

ဒါက အစပဲ ဖြစ်ပြီး အဆုံးသတ် မဟုတ်ပါ။ ကူညီရေးဌာနရှိ အဖွဲ့များက လူသစ်များကို ကြိုဆိုသည်။ SafeSpace တွင် အရင် နှုတ်ဆက်ကြည့်ပါ။`,
    },
  },
];
