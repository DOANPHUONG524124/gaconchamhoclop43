import type { Lesson, LevelMetadata, Question } from './types.js';

export const LEVEL_METADATA: Record<1 | 2 | 3, LevelMetadata> = {
  1: {
    level: 1,
    name: 'Mức 1: Nhận biết',
    shortTitle: 'Cấp độ 1 · Nhận biết',
    subtitle: 'Tái hiện và ghi nhớ kiến thức cơ bản',
    objective:
      'Học sinh nhận biết và nắm vững các tính chất cơ bản của nước (màu sắc, mùi, vị, hình dạng, hướng chảy, khả năng hòa tan, tính thấm) và các số liệu khoa học quan trọng trong bài học.',
    targetPoints: 3.5,
    accent: 'sky',
  },
  2: {
    level: 2,
    name: 'Mức 2: Thông hiểu',
    shortTitle: 'Cấp độ 2 · Thông hiểu',
    subtitle: 'Kết nối, phân loại và giải thích hiện tượng',
    objective:
      'Học sinh hiểu mối liên hệ giữa tính chất của nước với đời sống; phân biệt được các vật liệu thấm nước/không thấm nước, chất tan/không tan; giải thích được vì sao thiếu nước sinh vật không thể tồn tại.',
    targetPoints: 3.5,
    accent: 'amber',
  },
  3: {
    level: 3,
    name: 'Mức 3: Vận dụng thực tiễn',
    shortTitle: 'Cấp độ 3 · Vận dụng',
    subtitle: 'Xử lý tình huống & vận dụng sáng tạo',
    objective:
      'Học sinh vận dụng các tính chất của nước để giải thích các hiện tượng xung quanh (khơi thông hố ga chống ngập, làm mái nhà dốc, chọn vật liệu chống thấm, pha chế đồ uống) và đưa ra hành động đúng đắn để bảo vệ, tiết kiệm nguồn nước.',
    targetPoints: 3.0,
    accent: 'emerald',
  },
};

export const INITIAL_LESSONS: Lesson[] = [
  // HỌC KÌ I — 16 BÀI HỌC (Khoa học lớp 4)
  {
    id: 'lesson-01',
    number: 1,
    semester: 1,
    topic: 'Chủ đề 1: Chất',
    title: 'Tính chất của nước và nước với cuộc sống',
    description:
      'Khám phá các tính chất đặc trưng của nước, vai trò thiết yếu của nước với con người, sinh vật và cách tiết kiệm nước sạch.',
    unlocked: true,
  },
  {
    id: 'lesson-02',
    number: 2,
    semester: 1,
    topic: 'Chủ đề 1: Chất',
    title: 'Sự chuyển thể của nước và vòng tuần hoàn của nước trong tự nhiên',
    description:
      'Tìm hiểu sự chuyển đổi giữa thể lỏng, thể rắn, thể khí của nước và vòng tuần hoàn kỳ diệu trong tự nhiên.',
    unlocked: false,
  },
  {
    id: 'lesson-03',
    number: 3,
    semester: 1,
    topic: 'Chủ đề 1: Chất',
    title: 'Sự ô nhiễm và bảo vệ nguồn nước. Một số cách làm sạch nước',
    description:
      'Nhận biết nguyên nhân gây ô nhiễm nguồn nước, cách lọc và làm sạch nước đơn giản, nâng cao ý thức bảo vệ nguồn nước.',
    unlocked: false,
  },
  {
    id: 'lesson-04',
    number: 4,
    semester: 1,
    topic: 'Chủ đề 1: Chất',
    title: 'Không khí có ở đâu? Thành phần và tính chất của không khí',
    description:
      'Làm thí nghiệm phát hiện không khí xung quanh ta, tìm hiểu thành phần khí ô-xi, ni-tơ và các tính chất của không khí.',
    unlocked: false,
  },
  {
    id: 'lesson-05',
    number: 5,
    semester: 1,
    topic: 'Chủ đề 1: Chất',
    title: 'Vai trò của không khí và bảo vệ bầu không khí trong lành',
    description:
      'Hiểu vai trò sống còn của không khí đối với sự thở, sự cháy và hành động thiết thực chống ô nhiễm không khí.',
    unlocked: false,
  },
  {
    id: 'lesson-06',
    number: 6,
    semester: 1,
    topic: 'Chủ đề 1: Chất',
    title: 'Gió, bão và phòng chống bão',
    description:
      'Giải thích nguyên nhân sinh ra gió, nhận biết mức độ mạnh của bão và kỹ năng an toàn khi phòng tránh bão.',
    unlocked: false,
  },
  {
    id: 'lesson-07',
    number: 7,
    semester: 1,
    topic: 'Chủ đề 1: Chất',
    title: 'Ôn tập chủ đề Chất',
    description:
      'Hệ thống hóa kiến thức về nước, không khí, gió bão và vận dụng bảo vệ môi trường sống.',
    unlocked: false,
  },
  {
    id: 'lesson-08',
    number: 8,
    semester: 1,
    topic: 'Chủ đề 2: Năng lượng',
    title: 'Ánh sáng và sự truyền ánh sáng',
    description:
      'Phân biệt vật phát sáng và vật được chiếu sáng, tìm hiểu đường truyền thẳng của ánh sáng và bóng của vật.',
    unlocked: false,
  },
  {
    id: 'lesson-09',
    number: 9,
    semester: 1,
    topic: 'Chủ đề 2: Năng lượng',
    title: 'Vai trò của ánh sáng',
    description:
      'Khám phá vai trò của ánh sáng đối với thực vật, động vật, con người và cách bảo vệ đôi mắt sáng khỏe.',
    unlocked: false,
  },
  {
    id: 'lesson-10',
    number: 10,
    semester: 1,
    topic: 'Chủ đề 2: Năng lượng',
    title: 'Âm thanh và sự truyền âm thanh',
    description:
      'Hiểu âm thanh phát ra từ sự rung động của vật và truyền qua không khí, chất lỏng, chất rắn.',
    unlocked: false,
  },
  {
    id: 'lesson-11',
    number: 11,
    semester: 1,
    topic: 'Chủ đề 2: Năng lượng',
    title: 'Âm thanh trong cuộc sống',
    description:
      'Nhận biết lợi ích của âm thanh, tác hại của tiếng ồn và biện pháp giảm thiểu tiếng ồn bảo vệ thính giác.',
    unlocked: false,
  },
  {
    id: 'lesson-12',
    number: 12,
    semester: 1,
    topic: 'Chủ đề 2: Năng lượng',
    title: 'Nhiệt độ và sự truyền nhiệt',
    description:
      'Thực hành sử dụng nhiệt kế đo nhiệt độ và tìm hiểu chiều truyền nhiệt từ vật nóng sang vật lạnh hơn.',
    unlocked: false,
  },
  {
    id: 'lesson-13',
    number: 13,
    semester: 1,
    topic: 'Chủ đề 2: Năng lượng',
    title: 'Vật dẫn nhiệt tốt và vật dẫn nhiệt kém',
    description:
      'Phân loại vật liệu dẫn nhiệt tốt, dẫn nhiệt kém và ứng dụng trong đồ dùng gia đình hằng ngày.',
    unlocked: false,
  },
  {
    id: 'lesson-14',
    number: 14,
    semester: 1,
    topic: 'Chủ đề 2: Năng lượng',
    title: 'Ôn tập chủ đề Năng lượng',
    description:
      'Tổng hợp kiến thức về ánh sáng, âm thanh và nhiệt năng qua các bài tập thực hành sinh động.',
    unlocked: false,
  },
  {
    id: 'lesson-15',
    number: 15,
    semester: 1,
    topic: 'Chủ đề 3: Thực vật và Động vật',
    title: 'Thực vật cần gì để sống?',
    description:
      'Tìm hiểu các yếu tố cần thiết cho thực vật phát triển: nước, ánh sáng, không khí, chất khoáng và nhiệt độ.',
    unlocked: false,
  },
  {
    id: 'lesson-16',
    number: 16,
    semester: 1,
    topic: 'Chủ đề 3: Thực vật và Động vật',
    title: 'Nhu cầu sống của động vật',
    description:
      'Khám phá nhu cầu ánh sáng, không khí, nước, thức ăn và nhiệt độ của các loài động vật quanh ta.',
    unlocked: false,
  },

  // HỌC KÌ II — 14 BÀI HỌC
  {
    id: 'lesson-17',
    number: 17,
    semester: 2,
    topic: 'Chủ đề 3: Thực vật và Động vật',
    title: 'Chăm sóc cây trồng và vật nuôi',
    description:
      'Vận dụng kiến thức về nhu cầu sống để chăm sóc cây xanh và vật nuôi khỏe mạnh.',
    unlocked: false,
  },
  {
    id: 'lesson-18',
    number: 18,
    semester: 2,
    topic: 'Chủ đề 3: Thực vật và Động vật',
    title: 'Ôn tập chủ đề Thực vật và Động vật',
    description:
      'Củng cố kiến thức về nhu cầu sống và cách chăm sóc thế giới thực vật, động vật.',
    unlocked: false,
  },
  {
    id: 'lesson-19',
    number: 19,
    semester: 2,
    topic: 'Chủ đề 4: Nấm',
    title: 'Sự đa dạng của nấm',
    description:
      'Quan sát hình dạng, kích thước, màu sắc phong phú và nơi sống thường gặp của các loài nấm.',
    unlocked: false,
  },
  {
    id: 'lesson-20',
    number: 20,
    semester: 2,
    topic: 'Chủ đề 4: Nấm',
    title: 'Nấm ăn và nấm trong chế biến thực phẩm',
    description:
      'Nhận biết các loại nấm ăn giàu dinh dưỡng và ích lợi của nấm men trong làm bánh, chế biến thức ăn.',
    unlocked: false,
  },
  {
    id: 'lesson-21',
    number: 21,
    semester: 2,
    topic: 'Chủ đề 4: Nấm',
    title: 'Nấm có hại và cách bảo quản thực phẩm',
    description:
      'Phòng tránh nấm độc, nấm mốc gây hỏng thức ăn và học các cách bảo quản thực phẩm đúng khoa học.',
    unlocked: false,
  },
  {
    id: 'lesson-22',
    number: 22,
    semester: 2,
    topic: 'Chủ đề 4: Nấm',
    title: 'Ôn tập chủ đề Nấm',
    description:
      'Ôn luyện tổng hợp về nấm có lợi, nấm có hại và an toàn bảo quản thực phẩm.',
    unlocked: false,
  },
  {
    id: 'lesson-23',
    number: 23,
    semester: 2,
    topic: 'Chủ đề 5: Con người và Sức khỏe',
    title: 'Vai trò của chất dinh dưỡng đối với cơ thể',
    description:
      'Nhận diện 4 nhóm chất dinh dưỡng chính: chất bột đường, chất đạm, chất béo, vi-ta-min và chất khoáng.',
    unlocked: false,
  },
  {
    id: 'lesson-24',
    number: 24,
    semester: 2,
    topic: 'Chủ đề 5: Con người và Sức khỏe',
    title: 'Chế độ ăn uống cân bằng',
    description:
      'Xây dựng thực đơn lành mạnh, đủ chất và uống đủ nước mỗi ngày cho lứa tuổi học sinh tiểu học.',
    unlocked: false,
  },
  {
    id: 'lesson-25',
    number: 25,
    semester: 2,
    topic: 'Chủ đề 5: Con người và Sức khỏe',
    title: 'Một số bệnh liên quan đến dinh dưỡng',
    description:
      'Hiểu nguyên nhân và cách phòng tránh bệnh suy dinh dưỡng, thừa cân béo phì và thiếu máu thiếu sắt.',
    unlocked: false,
  },
  {
    id: 'lesson-26',
    number: 26,
    semester: 2,
    topic: 'Chủ đề 5: Con người và Sức khỏe',
    title: 'Thực phẩm an toàn',
    description:
      'Nhận biết dấu hiệu thực phẩm tươi sạch, đọc hạn sử dụng và phòng tránh ngộ độc thực phẩm.',
    unlocked: false,
  },
  {
    id: 'lesson-27',
    number: 27,
    semester: 2,
    topic: 'Chủ đề 5: Con người và Sức khỏe',
    title: 'Phòng tránh đuối nước',
    description:
      'Ghi nhớ nguyên tắc an toàn khi vui chơi gần ao hồ, sông suối, bể bơi và cách kêu gọi trợ giúp kịp thời.',
    unlocked: false,
  },
  {
    id: 'lesson-28',
    number: 28,
    semester: 2,
    topic: 'Chủ đề 5: Con người và Sức khỏe',
    title: 'Ôn tập chủ đề Con người và Sức khỏe',
    description:
      'Hệ thống hóa kiến thức dinh dưỡng, an toàn thực phẩm và kỹ năng bảo vệ sức khỏe bản thân.',
    unlocked: false,
  },
  {
    id: 'lesson-29',
    number: 29,
    semester: 2,
    topic: 'Chủ đề 6: Sinh vật và Môi trường',
    title: 'Chuỗi thức ăn trong tự nhiên',
    description:
      'Tìm hiểu mối liên hệ thức ăn giữa thực vật và các loài động vật trong tự nhiên.',
    unlocked: false,
  },
  {
    id: 'lesson-30',
    number: 30,
    semester: 2,
    topic: 'Chủ đề 6: Sinh vật và Môi trường',
    title: 'Vai trò của thực vật trong chuỗi thức ăn',
    description:
      'Khám phá vì sao cây xanh là mắt xích mở đầu quan trọng giúp duy trì sự cân bằng của tự nhiên.',
    unlocked: false,
  },
];

// ĐẦY ĐỦ 20 CÂU HỎI BÀI 1 — PHÂN CHIA THEO 3 CẤP ĐỘ CHINH PHỤC (THÔNG TƯ 27: 3.5đ - 3.5đ - 3.0đ)
export const INITIAL_QUESTIONS: Question[] = [
  // =========================================================================
  // MỨC 1: NHẬN BIẾT (Câu 1 -> Câu 7 | Tổng: 3.5 điểm)
  // =========================================================================
  {
    id: 'l1-q1',
    lessonId: 'lesson-01',
    level: 1,
    order: 1,
    type: 'single_choice',
    prompt: 'Ở điều kiện bình thường, nước có những tính chất nào sau đây?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Là chất lỏng màu trắng đục, có mùi thơm, vị ngọt thanh.' },
      { id: 'B', text: 'Là chất lỏng trong suốt, không màu, không mùi, không vị.' },
      { id: 'C', text: 'Là chất khí trong suốt, không màu, có mùi thơm nhẹ.' },
      { id: 'D', text: 'Là chất lỏng có hình dạng cố định, không mùi, không vị.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Em hãy nhớ lại cốc nước lọc sạch em uống hằng ngày nhé: nhìn xuyên qua được không, có màu hay mùi vị gì không?',
    explanation:
      'Nước sạch ở điều kiện bình thường là chất lỏng trong suốt, không màu, không mùi, không vị và không có hình dạng nhất định.',
  },
  {
    id: 'l1-q2',
    lessonId: 'lesson-01',
    level: 1,
    order: 2,
    type: 'single_choice',
    prompt:
      'Khi rót cùng một lượng nước từ chiếc ca vào một chiếc bát rồi đổ sang chiếc đĩa dẹt, hình dạng của nước thay đổi như thế nào?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Nước giữ nguyên hình dạng của chiếc ca ban đầu.' },
      { id: 'B', text: 'Nước biến thành hình tròn cố định không thay đổi.' },
      { id: 'C', text: 'Nước không có hình dạng nhất định mà có hình dạng của vật chứa nó.' },
      { id: 'D', text: 'Nước lập tức biến thành chất khí bay hơi hết.' },
    ],
    correctOptionIds: ['C'],
    hint: 'Khi đổ nước vào cốc tròn hay chai vuông, em thấy nước có mang dáng của chiếc cốc hay cái chai đó không?',
    explanation:
      'Nước không có hình dạng nhất định; khi đựng trong ca, bát hay đĩa dẹt, nước sẽ mang đúng hình dạng của vật chứa nó.',
  },
  {
    id: 'l1-q3',
    lessonId: 'lesson-01',
    level: 1,
    order: 3,
    type: 'single_choice',
    prompt: 'Trong tự nhiên, nước luôn chảy theo quy luật nào?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Chảy từ thấp lên cao và tụ lại một điểm duy nhất.' },
      { id: 'B', text: 'Chảy từ cao xuống thấp và chảy lan ra khắp mọi phía.' },
      { id: 'C', text: 'Chỉ chuyển động theo đường thẳng và không bao giờ chảy lan.' },
      { id: 'D', text: 'Chảy từ nơi khô cằn sang nơi ẩm ướt theo hình xoắn ốc.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Hãy nghĩ đến dòng thác đổ trên núi xuống hồ và vũng nước khi lỡ làm đổ trên mặt bàn phẳng nhé!',
    explanation:
      'Trong tự nhiên, nước luôn chảy từ cao xuống thấp và khi đổ trên bề mặt phẳng thì chảy lan ra khắp mọi phía.',
  },
  {
    id: 'l1-q4',
    lessonId: 'lesson-01',
    level: 1,
    order: 4,
    type: 'single_choice',
    prompt:
      "Theo số liệu trong mục 'Em có biết' (SGK trang 8), ở nước ta ngành nào sử dụng nhiều nước nhất và chiếm tỉ lệ bao nhiêu?",
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Ngành Công nghiệp chế biến sử dụng khoảng 1/2 nhu cầu cả nước.' },
      { id: 'B', text: 'Ngành Nông nghiệp, sử dụng khoảng 2/3 nhu cầu sử dụng nước trên phạm vi cả nước.' },
      { id: 'C', text: 'Ngành Du lịch và Khách sạn sử dụng khoảng 3/4 nhu cầu cả nước.' },
      { id: 'D', text: 'Ngành Giao thông đường thủy chiếm khoảng 1/3 nhu cầu cả nước.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Nước ta có rất nhiều cánh đồng lúa, vườn cây ăn quả cần tưới tiêu mỗi ngày — đó là ngành nào nhỉ?',
    explanation:
      'Theo mục "Em có biết" (SGK Khoa học 4 trang 8), ngành Nông nghiệp sử dụng nhiều nước nhất, chiếm khoảng 2/3 nhu cầu sử dụng nước của cả nước.',
  },
  {
    id: 'l1-q5',
    lessonId: 'lesson-01',
    level: 1,
    order: 5,
    type: 'single_choice',
    prompt:
      'Nước chiếm một lượng lớn trọng lượng cơ thể sinh vật. Con người và sinh vật sẽ chết nếu mất lượng nước là bao nhiêu?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Mất từ 1/50 đến 1/30 lượng nước trong cơ thể.' },
      { id: 'B', text: 'Mất từ 1/10 đến 1/5 lượng nước trong cơ thể.' },
      { id: 'C', text: 'Mất toàn bộ 100% lượng nước trong cơ thể.' },
      { id: 'D', text: 'Chỉ cần mất từ 1/100 lượng nước trong cơ thể.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Con người không cần mất hết 100% nước mới nguy hiểm đâu! Chỉ cần mất khoảng từ 10% (1/10) đến 20% (1/5) lượng nước là đã không thể sống được.',
    explanation:
      'Nước giữ vai trò sống còn: nếu mất từ 1/10 đến 1/5 lượng nước trong cơ thể, con người và sinh vật sẽ chết.',
  },
  {
    id: 'l1-q6',
    lessonId: 'lesson-01',
    level: 1,
    order: 6,
    type: 'fill_wordbank',
    prompt:
      'Hãy chọn các từ thích hợp trong khung từ gợi ý dưới đây để điền vào chỗ trống (...) trong các câu sau:',
    subtitle: 'Bấm chọn từ trong khung để điền vào từng ô trống (0,1 điểm/ý)',
    points: 0.6,
    wordBank: [
      'khắp mọi phía',
      'trong suốt',
      'chất lỏng',
      'từ cao xuống thấp',
      'hình dạng nhất định',
      'không mùi',
    ],
    blanks: [
      {
        id: 'b1',
        label: 'a) Ô trống (1)',
        beforeText: 'a) Nước là một',
        afterText: '',
        acceptedAnswers: ['chất lỏng'],
        displayAnswer: 'chất lỏng',
      },
      {
        id: 'b2',
        label: 'a) Ô trống (2)',
        beforeText: 'ở trạng thái',
        afterText: ', không màu,',
        acceptedAnswers: ['trong suốt'],
        displayAnswer: 'trong suốt',
      },
      {
        id: 'b3',
        label: 'a) Ô trống (3)',
        beforeText: '',
        afterText: 'và không vị.',
        acceptedAnswers: ['không mùi'],
        displayAnswer: 'không mùi',
      },
      {
        id: 'b4',
        label: 'b) Ô trống (4)',
        beforeText: 'b) Nước không có',
        afterText: 'mà nó mang hình dạng của vật chứa nó.',
        acceptedAnswers: ['hình dạng nhất định'],
        displayAnswer: 'hình dạng nhất định',
      },
      {
        id: 'b5',
        label: 'c) Ô trống (5)',
        beforeText: 'c) Khi đổ trên mặt đất hoặc mặt bàn phẳng, nước chảy',
        afterText: '',
        acceptedAnswers: ['từ cao xuống thấp'],
        displayAnswer: 'từ cao xuống thấp',
      },
      {
        id: 'b6',
        label: 'c) Ô trống (6)',
        beforeText: 'và lan ra',
        afterText: '.',
        acceptedAnswers: ['khắp mọi phía'],
        displayAnswer: 'khắp mọi phía',
      },
    ],
    hint: 'Gợi ý cơ bản: (1) chất lỏng · (2) trong suốt · (3) không mùi · (4) hình dạng nhất định · (5) từ cao xuống thấp · (6) khắp mọi phía.',
    explanation:
      'Đáp án đúng: (1) chất lỏng; (2) trong suốt; (3) không mùi; (4) hình dạng nhất định; (5) từ cao xuống thấp; (6) khắp mọi phía.',
  },
  {
    id: 'l1-q7',
    lessonId: 'lesson-01',
    level: 1,
    order: 7,
    type: 'matching',
    prompt:
      'Hãy nối tên chất hoặc vật ở cột A với tính chất tương ứng của nước ở cột B:',
    subtitle: 'Chọn một mục ở cột A rồi chọn tính chất đúng ở cột B',
    points: 0.4,
    matchingLeft: [
      { id: '1', text: '1. Muối ăn hoặc Đường kính' },
      { id: '2', text: '2. Hạt cát xây dựng hoặc đá sỏi nhỏ' },
      { id: '3', text: '3. Tấm vải bông, khăn bông sợi' },
      { id: '4', text: '4. Áo mưa nilon, chiếc đĩa sứ' },
      { id: '5', text: '5. Tờ giấy ăn, miếng bọt biển mềm' },
    ],
    matchingRight: [
      { id: 'A', text: 'A. Nước thấm qua được' },
      { id: 'B', text: 'B. Nước hòa tan được' },
      { id: 'C', text: 'C. Nước không hòa tan được' },
      { id: 'D', text: 'D. Nước không thấm qua được' },
      { id: 'E', text: 'E. Nước thấm qua rất nhanh' },
    ],
    correctMatches: {
      '1': ['B'],
      '2': ['C'],
      '3': ['A', 'E'],
      '4': ['D'],
      '5': ['E', 'A'],
    },
    hint: 'Gợi ý cơ bản: Đường/muối tan trong nước; cát/sỏi không tan; áo mưa nilon & đĩa sứ ngăn không cho nước thấm; vải và giấy ăn/bọt biển thì thấm nước.',
    explanation:
      '1 – B (Muối/đường hòa tan được); 2 – C (Cát/sỏi không hòa tan được); 3 – A (Vải/khăn thấm qua được); 4 – D (Áo mưa/đĩa sứ không thấm qua được); 5 – E (Giấy ăn/bọt biển thấm rất nhanh).',
  },

  // =========================================================================
  // MỨC 2: THÔNG HIỂU (Câu 8 -> Câu 15 | Tổng: 3.5 điểm)
  // =========================================================================
  {
    id: 'l1-q8',
    lessonId: 'lesson-01',
    level: 2,
    order: 8,
    type: 'single_choice',
    prompt:
      'Vì sao khi uống thuốc viên, thuốc bột hoặc ăn thức ăn vào cơ thể, con người cần uống đủ nước?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Vì nước làm cho thức ăn và thuốc có mùi thơm và vị ngọt dễ chịu hơn.' },
      {
        id: 'B',
        text: 'Vì nước hòa tan các chất dinh dưỡng và thuốc, giúp cơ thể dễ hấp thụ và đào thải chất độc hại.',
      },
      { id: 'C', text: 'Vì nước giúp giữ nguyên hình dạng của thuốc trong dạ dày suốt cả ngày.' },
      { id: 'D', text: 'Vì nước ngăn cản cơ thể bài tiết mồ hôi và nước tiểu.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Em hãy nhớ lại tính chất hòa tan của nước: nước giúp hòa tan chất dinh dưỡng và thuốc để cơ thể hấp thụ dễ dàng hơn.',
    explanation:
      'Nước hòa tan các chất dinh dưỡng trong thức ăn và thuốc, giúp cơ thể hấp thụ thuận lợi đồng thời đào thải các chất thừa, chất độc hại ra ngoài.',
  },
  {
    id: 'l1-q9',
    lessonId: 'lesson-01',
    level: 2,
    order: 9,
    type: 'single_choice',
    prompt:
      'Điều gì sẽ xảy ra đối với các loài động vật thủy sinh như cá, tôm, cua nếu dòng sông, ao hồ bị cạn kiệt nguồn nước?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Chúng sẽ tự mọc chân để bò lên bờ và sống bình thường như động vật trên cạn.' },
      { id: 'B', text: 'Chúng vẫn sinh trưởng tốt vì không phụ thuộc vào môi trường nước.' },
      {
        id: 'C',
        text: 'Chúng sẽ chết và có nguy cơ tuyệt chủng vì nước chính là môi trường sống duy nhất của chúng.',
      },
      { id: 'D', text: 'Chúng sẽ lập tức chui sâu xuống lòng đất để ngủ đông vĩnh viễn.' },
    ],
    correctOptionIds: ['C'],
    hint: 'Cá và tôm thở và sống trong môi trường nào? Nếu ao hồ khô cạn thì chúng có sống được không?',
    explanation:
      'Nước là môi trường sống không thể thay thế của các loài thủy sinh như cá, tôm, cua. Nếu nguồn nước cạn kiệt, chúng sẽ chết và có nguy cơ tuyệt chủng.',
  },
  {
    id: 'l1-q10',
    lessonId: 'lesson-01',
    level: 2,
    order: 10,
    type: 'single_choice',
    prompt:
      "Người ta ứng dụng tính chất 'nước chảy từ cao xuống thấp' để xây dựng công trình nổi tiếng nào phục vụ đời sống con người?",
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Các nhà máy nhiệt điện đốt than.' },
      {
        id: 'B',
        text: 'Các nhà máy thủy điện (như thủy điện Hòa Bình, Sơn La) lợi dụng sức nước để quay tua-bin tạo ra điện.',
      },
      { id: 'C', text: 'Giàn khoan khai thác dầu khí trên biển sâu.' },
      { id: 'D', text: 'Các nhà máy điện sử dụng năng lượng gió tự nhiên.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Công trình nào có chữ "thủy" (nghĩa là nước) và dùng sức nước đổ từ đập cao xuống để tạo ra điện nhỉ?',
    explanation:
      'Các nhà máy thủy điện như Hòa Bình, Sơn La ứng dụng tính chất nước chảy từ cao xuống thấp để làm quay tua-bin máy phát điện.',
  },
  {
    id: 'l1-q11',
    lessonId: 'lesson-01',
    level: 2,
    order: 11,
    type: 'multi_choice',
    prompt:
      'Trong những chất dưới đây, những chất nào có thể HÒA TAN được hoàn toàn trong nước ở nhiệt độ phòng?',
    subtitle: 'Chọn 3 đáp án đúng',
    points: 0.4,
    requiredSelectCount: 3,
    options: [
      { id: 'A', text: 'Đường kính trắng' },
      { id: 'B', text: 'Dầu ăn thực vật' },
      { id: 'C', text: 'Muối ăn tinh' },
      { id: 'D', text: 'Cát vàng xây dựng' },
      { id: 'E', text: 'Viên sủi bổ sung vitamin C' },
    ],
    correctOptionIds: ['A', 'C', 'E'],
    hint: 'Gợi ý: Dầu ăn nổi lên trên mặt nước còn cát vàng lắng xuống đáy cốc — vậy 3 chất còn lại đều tan hoàn toàn trong nước đấy!',
    explanation:
      'Đường kính trắng (A), muối ăn tinh (C) và viên sủi vitamin C (E) đều hòa tan hoàn toàn trong nước. Dầu ăn và cát vàng không tan trong nước.',
  },
  {
    id: 'l1-q12',
    lessonId: 'lesson-01',
    level: 2,
    order: 12,
    type: 'multi_choice',
    prompt: 'Những vật dụng, chất liệu nào sau đây KHÔNG THẤM NƯỚC?',
    subtitle: 'Chọn 3 đáp án đúng',
    points: 0.4,
    requiredSelectCount: 3,
    options: [
      { id: 'A', text: 'Vải sợi bông (cotton)' },
      { id: 'B', text: 'Chiếc túi nilon trong suốt' },
      { id: 'C', text: 'Chiếc áo mưa làm bằng nhựa mềm' },
      { id: 'D', text: 'Tờ giấy viết sách học sinh' },
      { id: 'E', text: 'Chiếc thau nhôm hoặc chai thủy tinh' },
    ],
    correctOptionIds: ['B', 'C', 'E'],
    hint: 'Gợi ý: Vải bông và giấy viết gặp nước sẽ bị ướt ngay. Hãy chọn 3 vật làm từ nilon, nhựa mềm, nhôm hoặc thủy tinh nhé!',
    explanation:
      'Túi nilon (B), áo mưa nhựa mềm (C) và thau nhôm/chai thủy tinh (E) là những chất liệu không thấm nước.',
  },
  {
    id: 'l1-q13',
    lessonId: 'lesson-01',
    level: 2,
    order: 13,
    type: 'multi_choice',
    prompt:
      'Những phát biểu nào sau đây nêu đúng vai trò quan trọng của nước đối với con người và sinh vật?',
    subtitle: 'Chọn 3 đáp án đúng',
    points: 0.4,
    requiredSelectCount: 3,
    options: [
      { id: 'A', text: 'Nước là môi trường sống của nhiều loài sinh vật (cá, sen, súng, tôm,...).' },
      { id: 'B', text: 'Nước hòa tan chất dinh dưỡng giúp cơ thể hấp thụ và bài tiết chất độc hại.' },
      { id: 'C', text: 'Nước có thể thay thế hoàn toàn nguồn thức ăn để con người không cần ăn gì khác.' },
      { id: 'D', text: 'Hằng ngày con người cần dùng nước để sinh hoạt.' },
      { id: 'E', text: 'Nước giúp kim loại không bao giờ bị rỉ sét dù để ngoài trời mưa.' },
    ],
    correctOptionIds: ['A', 'B', 'D'],
    hint: 'Gợi ý: Con người vẫn cần ăn thức ăn và kim loại để ngoài mưa dễ bị gỉ sét. Hãy chọn 3 ý đúng về vai trò của nước nhé!',
    explanation:
      'Nước là môi trường sống của nhiều sinh vật (A), giúp hòa tan và hấp thụ dinh dưỡng, bài tiết chất độc (B) và phục vụ sinh hoạt hằng ngày (D).',
  },
  {
    id: 'l1-q14',
    lessonId: 'lesson-01',
    level: 2,
    order: 14,
    type: 'fill_free',
    prompt:
      'Hãy dựa vào kiến thức đã học để tự điền từ ngữ chính xác nhất vào các chỗ trống (...) dưới đây:',
    subtitle: 'Nhập từ thích hợp vào từng ô trống (0,1 điểm/ý)',
    points: 0.4,
    blanks: [
      {
        id: 'f1',
        label: 'Câu a)',
        beforeText: 'a) Nếu thiếu nước kéo dài, cây cối sẽ bị',
        afterText: 'và không thể phát triển được.',
        acceptedAnswers: ['khô héo', 'héo', 'chết', 'khô héo và chết', 'khô héo / chết'],
        displayAnswer: 'khô héo / chết',
      },
      {
        id: 'f2',
        label: 'Câu b)',
        beforeText: 'b) Nước chiếm',
        afterText: 'trọng lượng trong cơ thể con người, động vật và thực vật.',
        acceptedAnswers: ['phần lớn', 'đa số', 'tỉ lệ lớn'],
        displayAnswer: 'phần lớn',
      },
      {
        id: 'f3',
        label: 'Câu c)',
        beforeText: 'c) Người ta thường may áo mưa và ủng đi mưa bằng cao su hoặc nilon vì chúng có đặc tính',
        afterText: 'nước.',
        acceptedAnswers: ['không thấm', 'không thấm qua', 'chống thấm'],
        displayAnswer: 'không thấm',
      },
      {
        id: 'f4',
        label: 'Câu d)',
        beforeText: 'd) Ở nước ta, ngành sử dụng nhiều nước nhất là ngành',
        afterText: ', chiếm tới 2/3 tổng lượng nước sử dụng.',
        acceptedAnswers: ['nông nghiệp'],
        displayAnswer: 'nông nghiệp',
      },
    ],
    hint: 'Gợi ý cơ bản: a) Cây thiếu nước bị "khô héo" hoặc "chết"; b) Nước chiếm "phần lớn" cơ thể; c) Cao su, nilon "không thấm" nước; d) Ngành "nông nghiệp".',
    explanation:
      'Đáp án chính xác: a) khô héo / chết; b) phần lớn; c) không thấm; d) nông nghiệp.',
  },
  {
    id: 'l1-q15',
    lessonId: 'lesson-01',
    level: 2,
    order: 15,
    type: 'matching',
    prompt:
      'Hãy nối từng vai trò của nước ở cột A với ví dụ hoạt động thực tế tương ứng ở cột B:',
    subtitle: 'Nối đúng 4 cặp vai trò của nước trong cuộc sống',
    points: 0.4,
    matchingLeft: [
      { id: '1', text: '1. Nước phục vụ sinh hoạt hằng ngày' },
      { id: '2', text: '2. Nước phục vụ sản xuất nông nghiệp' },
      { id: '3', text: '3. Nước phục vụ sản xuất năng lượng & công nghiệp' },
      { id: '4', text: '4. Nước là môi trường sống của sinh vật' },
    ],
    matchingRight: [
      { id: 'A', text: 'A. Cánh đồng lúa được dẫn nước tưới tiêu xanh tốt' },
      { id: 'B', text: 'B. Bác đầu bếp dùng nước rửa rau, nấu canh, pha trà' },
      { id: 'C', text: 'C. Đầm sen nở hoa ngát hương, đàn cá tung tăng bơi lội' },
      { id: 'D', text: 'D. Nhà máy thủy điện dùng sức nước làm quay tua-bin phát điện' },
    ],
    correctMatches: {
      '1': ['B'],
      '2': ['A'],
      '3': ['D'],
      '4': ['C'],
    },
    hint: 'Gợi ý: Nấu canh/rửa rau là sinh hoạt; tưới lúa là nông nghiệp; nhà máy thủy điện là sản xuất năng lượng; đầm sen & đàn cá là môi trường sống.',
    explanation:
      '1 – B (Sinh hoạt hằng ngày); 2 – A (Sản xuất nông nghiệp); 3 – D (Sản xuất năng lượng & công nghiệp); 4 – C (Môi trường sống của sinh vật).',
  },

  // =========================================================================
  // MỨC 3: VẬN DỤNG THỰC TIỄN (Câu 16 -> Câu 20 | Tổng: 3.0 điểm)
  // =========================================================================
  {
    id: 'l1-q16',
    lessonId: 'lesson-01',
    level: 3,
    order: 16,
    type: 'multi_choice',
    prompt:
      'Khi có mưa bão lớn, đường phố tại nhiều đô thị thường bị ngập nước. Những việc làm nào dưới đây góp phần giúp nước rút nhanh và chống ngập hiệu quả?',
    subtitle: 'Chọn 2 đáp án đúng',
    points: 0.5,
    requiredSelectCount: 2,
    options: [
      { id: 'A', text: 'Khơi thông các hố ga, vớt sạch rác thải, cành cây mắc trên song chắn rác.' },
      { id: 'B', text: 'Quét rác và lá cây khô xuống cống cho đường phố sạch sẽ.' },
      { id: 'C', text: 'Nạo vét bùn đất và rác thải trong các rãnh thoát nước công cộng.' },
      { id: 'D', text: 'Dùng bao cát hoặc tấm ván bịt kín các hố ga để nước không tràn xuống.' },
    ],
    correctOptionIds: ['A', 'C'],
    hint: 'Gợi ý: Để nước chảy nhanh từ mặt đường xuống hệ thống thoát nước, cống và hố ga phải thật thông thoáng, không bị rác hay tấm ván bịt kín.',
    explanation:
      'Khơi thông hố ga, vớt rác trên song chắn rác (A) và nạo vét bùn đất trong rãnh thoát nước (C) giúp nước mưa chảy thoát nhanh, chống ngập úng hiệu quả.',
  },
  {
    id: 'l1-q17',
    lessonId: 'lesson-01',
    level: 3,
    order: 17,
    type: 'multi_choice',
    prompt:
      "Để thực hiện thông điệp 'Tiết kiệm nước là bảo vệ tương lai', ở gia đình và trường học, em NÊN làm những việc nào sau đây?",
    subtitle: 'Chọn 3 đáp án đúng',
    points: 0.5,
    requiredSelectCount: 3,
    options: [
      { id: 'A', text: 'Vặn chặt vòi nước ngay khi không sử dụng hoặc lúc đang xoa xà phòng rửa tay.' },
      { id: 'B', text: 'Để vòi nước tự động chảy tràn bể chứa khi đi làm việc khác.' },
      { id: 'C', text: 'Tận dụng nước rửa rau, vo gạo để tưới cho cây cảnh trong vườn.' },
      { id: 'D', text: 'Báo ngay cho thầy cô hoặc bố mẹ khi thấy vòi nước hay đường ống bị rò rỉ nước.' },
      { id: 'E', text: 'Dùng vòi xịt nước áp lực mạnh để đùa nghịch, té nước với bạn bè ở sân trường.' },
    ],
    correctOptionIds: ['A', 'C', 'D'],
    hint: 'Gợi ý: Hãy chọn 3 hành động đẹp giúp không lãng phí một giọt nước sạch nào nhé!',
    explanation:
      'Khóa vòi nước khi không dùng (A), tận dụng nước vo gạo/rửa rau tưới cây (C) và báo kịp thời khi đường ống rò rỉ (D) là 3 hành động tiết kiệm nước thiết thực.',
  },
  {
    id: 'l1-q18',
    lessonId: 'lesson-01',
    level: 3,
    order: 18,
    type: 'essay',
    prompt: 'Giải thích hiện tượng đời sống dựa trên tính chất của nước:',
    subtitle: 'Câu hỏi tự luận vận dụng (1,0 điểm · gồm 2 ý a và b)',
    points: 1.0,
    essayParts: [
      {
        id: 'p18a',
        label: 'Ý a (0,6 điểm)',
        prompt:
          'Quan sát các ngôi nhà xung quanh, em thấy mái nhà thường được làm dốc và có máng dẫn nước mưa chảy xuống dưới. Người ta đã dựa vào tính chất nào của nước để thiết kế như vậy? Nếu làm mái nhà phẳng hoàn toàn mà không có lối thoát thì điều gì sẽ xảy ra khi trời mưa?',
        points: 0.6,
        sampleAnswer:
          'Người ta dựa vào tính chất "nước chảy từ cao xuống thấp". Nếu làm mái nhà phẳng hoàn toàn không có lối thoát, nước mưa sẽ đọng thành vũng gây ngập, lâu ngày làm thấm dột, nứt trần nhà hoặc nặng mái khi mưa lớn.',
        keywordGroups: [
          ['cao xuống thấp', 'chảy xuống', 'từ cao'],
          ['đọng', 'ngập', 'thấm', 'dột', 'vũng', 'hư', 'sập', 'nứt'],
        ],
      },
      {
        id: 'p18b',
        label: 'Ý b (0,4 điểm)',
        prompt:
          'Khi pha nước chanh đường cho cả nhà uống vào mùa hè, vì sao sau khi cho đường vào nước chanh chúng ta phải dùng thìa khuấy đều? Thao tác này dựa trên tính chất nào của nước?',
        points: 0.4,
        sampleAnswer:
          'Dựa vào tính chất "nước hòa tan được một số chất" (như đường). Dùng thìa khuấy đều giúp các hạt đường phân tán và hòa tan nhanh, đều vào nước, làm cốc nước chanh có vị ngọt đều thơm ngon.',
        keywordGroups: [
          ['hòa tan', 'tan'],
          ['nhanh', 'đều', 'ngọt', 'phân tán'],
        ],
      },
    ],
    hint: 'Gợi ý cơ bản: Ý a nhắc tới tính chất "nước chảy từ cao xuống thấp" và hậu quả nước bị đọng/thấm dột. Ý b nhắc tới tính chất "nước hòa tan một số chất" và việc khuấy giúp đường tan nhanh, ngọt đều.',
    explanation:
      'Ý a: Dựa vào tính chất nước chảy từ cao xuống thấp; nếu mái phẳng không lối thoát, nước mưa đọng vũng gây thấm dột, nứt trần. Ý b: Dựa vào tính chất nước hòa tan một số chất; khuấy đều giúp đường tan nhanh và nước chanh ngọt đều.',
  },
  {
    id: 'l1-q19',
    lessonId: 'lesson-01',
    level: 3,
    order: 19,
    type: 'essay',
    prompt: 'Xử lý tình huống thực tế và rèn luyện ý thức tiết kiệm nước:',
    subtitle: 'Câu hỏi tự luận xử lý tình huống (0,5 điểm)',
    points: 0.5,
    essayParts: [
      {
        id: 'p19',
        label: 'Tình huống bạn Nam',
        prompt:
          "Trong giờ rửa tay sau khi học thể dục tại trường, bạn Nam mở vòi nước thật to rồi quay sang nói chuyện với bạn khác, để mặc nước sạch chảy lãng phí xuống cống. Bạn Nam bảo: 'Nước ở trường nhiều lắm, không lo bị hết đâu!'. Nếu em là bạn cùng lớp với Nam, em sẽ nói gì với Nam? Dựa vào số liệu ngành nông nghiệp sử dụng nước và vai trò sống còn của nước, hãy giải thích vì sao chúng ta cần tiết kiệm nước sạch.",
        points: 0.5,
        sampleAnswer:
          'Em sẽ nhắc Nam khóa vòi nước ngay và khuyên bạn không để nước chảy lãng phí. Giải thích: Nước sạch không phải là vô tận. Nước chiếm phần lớn cơ thể và sinh vật sẽ chết nếu mất 1/10 đến 1/5 lượng nước. Ngành nông nghiệp nước ta cần tới 2/3 tổng lượng nước để tưới tiêu lúa gạo, cây trồng. Lãng phí nước sạch sẽ gây thiếu nước sinh hoạt và ảnh hưởng trực tiếp tới sự sống.',
        keywordGroups: [
          ['khóa vòi', 'tắt vòi', 'vặn chặt', 'khuyên', 'không lãng phí', 'tiết kiệm'],
          ['2/3', 'nông nghiệp', '1/10', '1/5', 'không vô tận', 'thiếu nước', 'sự sống'],
        ],
      },
    ],
    hint: 'Gợi ý cơ bản: Em nhớ nêu 2 ý: (1) Nhắc Nam khóa vòi nước lại ngay; (2) Giải thích vì nước sạch có hạn, nông nghiệp cần tới 2/3 lượng nước và cơ thể mất 1/10 đến 1/5 nước sẽ không thể sống được.',
    explanation:
      'Cần khuyên Nam khóa vòi nước ngay, đồng thời giải thích nước sạch không vô tận: nông nghiệp cần 2/3 tổng lượng nước tưới tiêu, và cơ thể sinh vật sẽ chết nếu mất từ 1/10 đến 1/5 lượng nước.',
  },
  {
    id: 'l1-q20',
    lessonId: 'lesson-01',
    level: 3,
    order: 20,
    type: 'essay',
    prompt: 'Sáng tạo kỹ năng sống từ tính chất thấm nước của vật liệu:',
    subtitle: 'Câu hỏi tự luận kỹ năng sống (0,5 điểm)',
    points: 0.5,
    essayParts: [
      {
        id: 'p20',
        label: 'Tư vấn cho bạn Lan',
        prompt:
          'Gia đình bạn Lan chuẩn bị đi dã ngoại ở bãi biển. Lan muốn chọn một chiếc túi để bảo vệ đồng hồ và điện thoại mang theo đề phòng trời mưa bất ngờ hoặc nước bắn vào làm hỏng đồ. Trong nhà Lan có 4 loại túi: túi giấy xi măng, túi vải canvas, túi nilon có khóa kéo kín và túi vải lưới. Hãy tư vấn cho Lan nên chọn loại túi nào và giải thích rõ lí do dựa trên tính chất thấm nước mà em đã học.',
        points: 0.5,
        sampleAnswer:
          'Em tư vấn Lan nên chọn túi nilon có khóa kéo kín. Vì nilon là chất liệu không thấm nước, khi đóng kín sẽ ngăn hoàn toàn nước mưa và nước biển lọt vào bảo vệ đồng hồ và điện thoại. Các loại túi giấy, vải canvas, túi lưới đều thấm nước hoặc có lỗ hở nên dễ làm ướt hỏng đồ điện tử.',
        keywordGroups: [
          ['túi nilon', 'nilon', 'ni lông'],
          ['không thấm', 'ngăn nước', 'chống thấm', 'không bị ướt'],
        ],
      },
    ],
    hint: 'Gợi ý cơ bản: Trong 4 loại túi đó, loại túi nào làm từ chất liệu KHÔNG THẤM NƯỚC và đóng kín được? Em hãy nêu tên chiếc túi và giải thích vì sao các túi còn lại không an toàn nhé!',
    explanation:
      'Lan nên chọn túi nilon có khóa kéo kín vì nilon không thấm nước, giúp ngăn nước mưa và nước biển lọt vào. Túi giấy, túi vải canvas và túi lưới đều thấm nước hoặc có lỗ hở nên sẽ làm ướt hỏng thiết bị điện tử.',
  },
];
