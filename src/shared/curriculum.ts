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

  // =========================================================================
  // BÀI 3: SỰ Ô NHIỄM VÀ BẢO VỆ NGUỒN NƯỚC. MỘT SỐ CÁCH LÀM SẠCH NƯỚC
  // 20 CÂU HỎI — PHÂN CHIA THEO 3 CẤP ĐỘ CHINH PHỤC (THÔNG TƯ 27: 3.5đ - 3.5đ - 3.0đ)
  // =========================================================================

  // =========================================================================
  // MỨC 1: NHẬN BIẾT (Câu 1 -> Câu 7 | Tổng: 3.5 điểm)
  // =========================================================================
  {
    id: 'l3-q1',
    lessonId: 'lesson-03',
    level: 1,
    order: 1,
    type: 'single_choice',
    prompt: 'Dấu hiệu nào sau đây giúp em nhận biết nguồn nước đang bị ô nhiễm?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Nước trong suốt, không màu, không mùi, không vị và không chứa chất bẩn.' },
      { id: 'B', text: 'Nước có màu đục hoặc màu lạ, có mùi hôi tanh, chứa chất bẩn và vi sinh vật gây hại.' },
      { id: 'C', text: 'Nước mát lạnh, không có cặn lắng và không có váng bọt trên bề mặt.' },
      { id: 'D', text: 'Nước đã được đun sôi để nguội và đựng trong bình thủy tinh sạch.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Nước sạch thì trong suốt, không màu, không mùi, không vị. Vậy nước bị ô nhiễm sẽ có những biểu hiện trái ngược nào?',
    explanation:
      'Nước bị ô nhiễm thường có màu lạ hoặc vẩn đục, có mùi hôi, tanh, vị lạ, chứa nhiều chất bẩn, chất độc hại và vi sinh vật gây bệnh.',
  },
  {
    id: 'l3-q2',
    lessonId: 'lesson-03',
    level: 1,
    order: 2,
    type: 'single_choice',
    prompt: 'Nguyên nhân nào sau đây trực tiếp gây ô nhiễm nguồn nước sông, ao, hồ?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Trồng nhiều cây xanh dọc hai bên bờ sông để giữ đất.' },
      { id: 'B', text: 'Xả rác thải, phân, nước thải sinh hoạt và nước thải nhà máy chưa xử lý ra sông, hồ.' },
      { id: 'C', text: 'Thu gom rác thải nhựa đúng nơi quy định và tái chế.' },
      { id: 'D', text: 'Xây dựng hệ thống xử lý nước thải đạt chuẩn trước khi xả ra môi trường.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Hãy nghĩ đến những thứ con người thải bừa bãi xuống dòng sông, mương nước làm nước bị bẩn và bốc mùi nhé!',
    explanation:
      'Xả rác thải, phân, nước thải sinh hoạt và nước thải công nghiệp chưa qua xử lý trực tiếp xuống sông, hồ là nguyên nhân chính gây ô nhiễm nguồn nước.',
  },
  {
    id: 'l3-q3',
    lessonId: 'lesson-03',
    level: 1,
    order: 3,
    type: 'single_choice',
    prompt:
      'Sử dụng nguồn nước bị ô nhiễm để ăn uống và sinh hoạt dễ khiến con người mắc những nhóm bệnh nào sau đây?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Chỉ gây mỏi mắt khi đọc sách vào buổi tối.' },
      { id: 'B', text: 'Các bệnh đường tiêu hóa (tiêu chảy, tả, thương hàn), bệnh ngoài da và đau mắt.' },
      { id: 'C', text: 'Chỉ làm tóc khô xơ, hoàn toàn không ảnh hưởng đến sức khỏe.' },
      { id: 'D', text: 'Giúp cơ thể tăng cường sức đề kháng tốt hơn.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Trong nước bẩn có nhiều vi khuẩn, ký sinh trùng và hóa chất độc hại dễ xâm nhập qua đường ăn uống và tiếp xúc da, mắt.',
    explanation:
      'Dùng nước ô nhiễm dễ gây các bệnh về đường tiêu hóa (tả, lỵ, thương hàn, tiêu chảy), bệnh ngoài da, đau mắt hột và nhiều bệnh nguy hiểm khác.',
  },
  {
    id: 'l3-q4',
    lessonId: 'lesson-03',
    level: 1,
    order: 4,
    type: 'single_choice',
    prompt: 'Những cách nào sau đây thường được dùng để làm sạch nước trong thực tế?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Lọc nước, khử trùng (bằng clo hoặc tia cực tím) và đun sôi nước.' },
      { id: 'B', text: 'Khuấy đều cặn bùn lên rồi múc uống ngay khi nước còn đục.' },
      { id: 'C', text: 'Đổ thêm dầu ăn vào chậu nước để bụi bẩn nổi lên mặt nước.' },
      { id: 'D', text: 'Để nước bẩn ngoài nắng trong vài phút rồi dùng để nấu ăn.' },
    ],
    correctOptionIds: ['A'],
    hint: 'Trong bài học Khoa học 4, có ba biện pháp quen thuộc để loại bỏ chất bẩn và diệt vi khuẩn trong nước là gì nhỉ?',
    explanation:
      'Một số cách làm sạch nước phổ biến là lọc nước (loại bỏ chất không tan, cặn bẩn), khử trùng và đun sôi (tiêu diệt vi khuẩn, vi sinh vật gây bệnh).',
  },
  {
    id: 'l3-q5',
    lessonId: 'lesson-03',
    level: 1,
    order: 5,
    type: 'single_choice',
    prompt: 'Để uống nước hằng ngày an toàn cho sức khỏe, chúng ta cần làm gì?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Uống trực tiếp nước sông, nước ao khi thấy mặt nước trông khá trong.' },
      { id: 'B', text: 'Uống nước đã được đun sôi để nguội hoặc nước sạch qua xử lý đạt chuẩn uống trực tiếp.' },
      { id: 'C', text: 'Chỉ cần lọc nước qua mảnh vải mỏng là có thể uống ngay.' },
      { id: 'D', text: 'Pha nước lã chưa đun với đường hoặc chanh để diệt hết vi khuẩn.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Mảnh vải mỏng hay mắt thường có nhìn thấy và giữ lại được vi khuẩn siêu nhỏ trong nước không?',
    explanation:
      'Nước uống an toàn phải được đun sôi để nguội (hoặc lọc qua hệ thống đạt chuẩn uống trực tiếp) để tiêu diệt hết vi khuẩn gây bệnh.',
  },
  {
    id: 'l3-q6',
    lessonId: 'lesson-03',
    level: 1,
    order: 6,
    type: 'fill_wordbank',
    prompt:
      'Hãy chọn các từ thích hợp trong khung từ gợi ý dưới đây để hoàn thành các nhận xét về ô nhiễm và làm sạch nước:',
    subtitle: 'Bấm chọn từ trong khung để điền vào từng ô trống (0,1 điểm/ý)',
    points: 0.6,
    wordBank: [
      'nước thải',
      'vi khuẩn',
      'lọc nước',
      'đun sôi',
      'mùi hôi',
      'tiết kiệm',
    ],
    blanks: [
      {
        id: 'l3b1',
        label: 'a) Dấu hiệu nước bẩn',
        beforeText: 'a) Nước bị ô nhiễm thường có màu lạ, vẩn đục và có',
        afterText: 'khó chịu.',
        acceptedAnswers: ['mùi hôi'],
        displayAnswer: 'mùi hôi',
      },
      {
        id: 'l3b2',
        label: 'b) Nguồn gây ô nhiễm',
        beforeText: 'b) Việc xả rác và',
        afterText: 'chưa qua xử lý xuống sông hồ làm nguồn nước bị ô nhiễm nặng.',
        acceptedAnswers: ['nước thải'],
        displayAnswer: 'nước thải',
      },
      {
        id: 'l3b3',
        label: 'c) Tác nhân gây bệnh',
        beforeText: 'c) Nguồn nước bẩn chứa nhiều chất độc hại và',
        afterText: 'gây bệnh cho con người.',
        acceptedAnswers: ['vi khuẩn'],
        displayAnswer: 'vi khuẩn',
      },
      {
        id: 'l3b4',
        label: 'd) Tách chất không tan',
        beforeText: 'd) Phương pháp',
        afterText: 'qua cát, sỏi, bông giúp giữ lại cặn bẩn và chất không tan.',
        acceptedAnswers: ['lọc nước'],
        displayAnswer: 'lọc nước',
      },
      {
        id: 'l3b5',
        label: 'e) Diệt mầm bệnh',
        beforeText: 'e) Cần',
        afterText: 'nước rồi để nguội trước khi uống để tiêu diệt hết mầm bệnh.',
        acceptedAnswers: ['đun sôi'],
        displayAnswer: 'đun sôi',
      },
      {
        id: 'l3b6',
        label: 'f) Bảo vệ nguồn nước',
        beforeText: 'f) Mọi người cần giữ vệ sinh nguồn nước và sử dụng nước',
        afterText: 'hằng ngày.',
        acceptedAnswers: ['tiết kiệm'],
        displayAnswer: 'tiết kiệm',
      },
    ],
    hint: 'Gợi ý: Đọc kỹ từng câu xem câu đó nói về dấu hiệu ("mùi hôi"), nguyên nhân ("nước thải"), mầm bệnh ("vi khuẩn"), cách làm sạch ("lọc nước", "đun sôi") hay thói quen tốt ("tiết kiệm").',
    explanation:
      'Đáp án đúng lần lượt là: a) mùi hôi; b) nước thải; c) vi khuẩn; d) lọc nước; e) đun sôi; f) tiết kiệm.',
  },
  {
    id: 'l3-q7',
    lessonId: 'lesson-03',
    level: 1,
    order: 7,
    type: 'matching',
    prompt:
      'Hãy nối tên biện pháp hoặc tác nhân ở cột A với ý nghĩa tương ứng ở cột B:',
    subtitle: 'Chọn một mục ở cột A rồi chọn nội dung tương ứng ở cột B',
    points: 0.4,
    matchingLeft: [
      { id: '1', text: '1. Lọc nước qua bông, cát, sỏi' },
      { id: '2', text: '2. Đun sôi nước ở 100°C' },
      { id: '3', text: '3. Than hoạt tính trong bình lọc' },
      { id: '4', text: '4. Nước thải nhà máy chưa xử lý' },
      { id: '5', text: '5. Khử trùng nước bằng clo đúng liều lượng' },
    ],
    matchingRight: [
      { id: 'A', text: 'A. Tiêu diệt vi khuẩn và hầu hết mầm bệnh nhờ nhiệt độ cao' },
      { id: 'B', text: 'B. Giữ lại các hạt cặn, bùn đất và chất bẩn không tan' },
      { id: 'C', text: 'C. Hấp thụ một số chất độc, khử màu và mùi lạ trong nước' },
      { id: 'D', text: 'D. Diệt vi khuẩn gây bệnh trong xử lý nước sinh hoạt quy mô lớn' },
      { id: 'E', text: 'E. Chứa hóa chất độc hại gây ô nhiễm nặng cho sông, hồ' },
    ],
    correctMatches: {
      '1': ['B'],
      '2': ['A'],
      '3': ['C'],
      '4': ['E'],
      '5': ['D'],
    },
    hint: 'Gợi ý: Cát sỏi giữ cặn; đun sôi dùng nhiệt diệt vi khuẩn; than hoạt tính khử mùi màu; clo diệt khuẩn nước sinh hoạt; nước thải nhà máy gây ô nhiễm.',
    explanation:
      'Lọc qua bông/cát/sỏi giúp giữ cặn bẩn không tan; đun sôi dùng nhiệt diệt vi khuẩn; than hoạt tính khử màu, mùi; nước thải chưa xử lý gây ô nhiễm; clo dùng để khử trùng nước sinh hoạt.',
  },

  // =========================================================================
  // MỨC 2: THÔNG HIỂU (Câu 8 -> Câu 15 | Tổng: 3.5 điểm)
  // =========================================================================
  {
    id: 'l3-q8',
    lessonId: 'lesson-03',
    level: 2,
    order: 8,
    type: 'single_choice',
    prompt:
      'Vì sao nước đục sau khi lọc qua lớp cát, sỏi và bông gòn đã nhìn thấy trong suốt nhưng vẫn KHÔNG nên uống trực tiếp ngay?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Vì bông và cát làm nước bị đông cứng lại thành đá.' },
      {
        id: 'B',
        text: 'Vì bộ lọc đơn giản chỉ giữ được chất không tan, không diệt hết được vi khuẩn và các chất độc hòa tan.',
      },
      { id: 'C', text: 'Vì nước sau khi lọc luôn mất hết tính chất lỏng.' },
      { id: 'D', text: 'Vì nước trong suốt là nước đã bị nhiễm mặn hoàn toàn.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Các lớp cát, sỏi, bông giữ được rác và hạt bùn nhỏ, nhưng vi khuẩn siêu nhỏ và chất hòa tan có đi qua được không?',
    explanation:
      'Lọc qua bông, cát, sỏi chỉ tách được chất bẩn không tan. Vi khuẩn kích thước siêu nhỏ và nhiều chất hòa tan vẫn còn trong nước nên cần đun sôi hoặc xử lý đạt chuẩn mới uống được.',
  },
  {
    id: 'l3-q9',
    lessonId: 'lesson-03',
    level: 2,
    order: 9,
    type: 'single_choice',
    prompt:
      'Trong mô hình bình lọc nước đơn giản, lớp than hoạt tính có tác dụng nổi bật nào mà lớp sỏi và cát không làm tốt bằng?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Đun nóng nước lên 100°C để làm nước sôi.' },
      { id: 'B', text: 'Khử mùi hôi, giảm màu lạ và hấp thụ một số chất độc hại trong nước.' },
      { id: 'C', text: 'Biến nước ngọt thành nước muối mặn.' },
      { id: 'D', text: 'Tạo ra nhiều bọt xà phòng để rửa sạch cặn bùn.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Than hoạt tính có cấu trúc rất xốp với nhiều lỗ nhỏ li ti giúp "giữ lại" mùi lạ và chất độc đấy!',
    explanation:
      'Than hoạt tính có bề mặt xốp giúp hấp thụ nhiều tạp chất hòa tan, chất độc hại, đồng thời khử màu và mùi lạ hiệu quả hơn cát, sỏi.',
  },
  {
    id: 'l3-q10',
    lessonId: 'lesson-03',
    level: 2,
    order: 10,
    type: 'single_choice',
    prompt:
      'Nếu nguồn nước sông, ao hồ bị ô nhiễm nặng bởi hóa chất và thuốc trừ sâu, điều gì sẽ xảy ra với sinh vật và con người?',
    subtitle: 'Chọn 1 đáp án đúng nhất',
    points: 0.5,
    options: [
      { id: 'A', text: 'Cá tôm lớn nhanh hơn và rau quả tưới bằng nước đó sẽ sạch hơn.' },
      {
        id: 'B',
        text: 'Sinh vật dưới nước bị chết; cây trồng và vật nuôi hấp thụ chất độc, gây hại ngược lại cho sức khỏe con người.',
      },
      { id: 'C', text: 'Chỉ có cá nhỏ bị ảnh hưởng, còn con người dùng nước đó vẫn hoàn toàn an toàn.' },
      { id: 'D', text: 'Chất độc sẽ tự biến mất ngay lập tức khi chảy xuống hạ lưu.' },
    ],
    correctOptionIds: ['B'],
    hint: 'Hãy nghĩ đến mối liên hệ giữa nước – cá tôm, cây trồng – và bữa ăn hằng ngày của con người.',
    explanation:
      'Nước ô nhiễm làm sinh vật thủy sinh chết hàng loạt; các chất độc còn tích tụ trong cây trồng, vật nuôi và đi vào cơ thể người gây bệnh tật nguy hiểm.',
  },
  {
    id: 'l3-q11',
    lessonId: 'lesson-03',
    level: 2,
    order: 11,
    type: 'multi_choice',
    prompt:
      'Những hoạt động nào của con người là nguyên nhân gây Ô NHIỄM nguồn nước?',
    subtitle: 'Chọn 3 đáp án đúng',
    points: 0.4,
    requiredSelectCount: 3,
    options: [
      { id: 'A', text: 'Vứt rác thải nhựa, xác động vật chết xuống kênh rạch, sông suối.' },
      { id: 'B', text: 'Phun thuốc trừ sâu, bón phân hóa học quá mức làm rửa trôi xuống ao hồ.' },
      { id: 'C', text: 'Trồng cây gây rừng đầu nguồn để giữ đất và điều hòa dòng chảy.' },
      { id: 'D', text: 'Xả nước thải từ chuồng trại chăn nuôi và nhà máy chưa xử lý ra môi trường.' },
      { id: 'E', text: 'Xây dựng nhà vệ sinh tự hoại đúng quy cách, cách xa giếng nước.' },
    ],
    correctOptionIds: ['A', 'B', 'D'],
    hint: 'Gợi ý: Trồng cây đầu nguồn và làm nhà vệ sinh hợp chuẩn giúp bảo vệ nguồn nước. Hãy chọn 3 hành vi đưa chất bẩn và hóa chất ra sông hồ nhé!',
    explanation:
      'Vứt rác và xác động vật xuống sông suối, lạm dụng thuốc trừ sâu/phân hóa học và xả nước thải chăn nuôi, công nghiệp chưa xử lý đều gây ô nhiễm nguồn nước.',
  },
  {
    id: 'l3-q12',
    lessonId: 'lesson-03',
    level: 2,
    order: 12,
    type: 'multi_choice',
    prompt: 'Những việc làm nào sau đây góp phần BẢO VỆ nguồn nước sạch?',
    subtitle: 'Chọn 3 đáp án đúng',
    points: 0.4,
    requiredSelectCount: 3,
    options: [
      { id: 'A', text: 'Thu gom rác thải đúng nơi quy định, không vứt rác xuống cống rãnh hay ao hồ.' },
      { id: 'B', text: 'Rửa bình xịt thuốc trừ sâu trực tiếp ngay tại bờ sông, suối.' },
      { id: 'C', text: 'Xử lý nước thải sinh hoạt, chăn nuôi trước khi thải ra môi trường.' },
      { id: 'D', text: 'Sử dụng tiết kiệm nước sạch và khóa chặt vòi nước sau khi dùng.' },
      { id: 'E', text: 'Đổ dầu ăn thừa và hóa chất tẩy rửa mạnh xuống cống thoát nước mưa.' },
    ],
    correctOptionIds: ['A', 'C', 'D'],
    hint: 'Gợi ý: Rửa bình thuốc trừ sâu ở sông suối hay đổ dầu thừa xuống cống đều làm nước bị nhiễm độc. Hãy chọn 3 hành động bảo vệ nguồn nước!',
    explanation:
      'Bỏ rác đúng nơi quy định, xử lý nước thải trước khi thải ra môi trường và sử dụng nước tiết kiệm là những việc làm thiết thực để bảo vệ nguồn nước.',
  },
  {
    id: 'l3-q13',
    lessonId: 'lesson-03',
    level: 2,
    order: 13,
    type: 'multi_choice',
    prompt: 'Những nhận định nào sau đây ĐÚNG về các cách làm sạch nước?',
    subtitle: 'Chọn 3 đáp án đúng',
    points: 0.4,
    requiredSelectCount: 3,
    options: [
      { id: 'A', text: 'Lọc nước giúp tách bỏ các chất không tan như bùn đất, lá cây, hạt cát.' },
      { id: 'B', text: 'Đun sôi nước giúp tiêu diệt phần lớn vi khuẩn và ký sinh trùng gây bệnh.' },
      { id: 'C', text: 'Mọi loại nước nhìn thấy trong suốt đều có thể uống ngay mà không cần xử lý.' },
      { id: 'D', text: 'Nước sau khi lắng phèn chua hoặc lọc vẫn cần khử trùng hoặc đun sôi mới dùng để uống.' },
      { id: 'E', text: 'Chỉ cần nhỏ vài giọt nước chanh vào nước ao là nước sạch hoàn toàn.' },
    ],
    correctOptionIds: ['A', 'B', 'D'],
    hint: 'Gợi ý: Nước trong suốt chưa chắc đã sạch vi khuẩn, và nước chanh không thể khử trùng nước ao. Hãy chọn 3 nhận định khoa học đúng!',
    explanation:
      'Lọc tách chất không tan, đun sôi diệt vi khuẩn, và nước sau khi lắng phèn/lọc thô vẫn cần đun sôi hoặc khử trùng đạt chuẩn trước khi uống.',
  },
  {
    id: 'l3-q14',
    lessonId: 'lesson-03',
    level: 2,
    order: 14,
    type: 'fill_free',
    prompt:
      'Hãy dựa vào kiến thức Bài 3 để tự điền từ ngữ thích hợp vào các chỗ trống (...) dưới đây:',
    subtitle: 'Nhập từ thích hợp vào từng ô trống (0,1 điểm/ý)',
    points: 0.4,
    blanks: [
      {
        id: 'l3f1',
        label: 'Câu a)',
        beforeText: 'a) Nước bị ô nhiễm có thể chứa các chất độc hại và',
        afterText: 'gây bệnh cho người và động vật.',
        acceptedAnswers: ['vi khuẩn', 'vi sinh vật', 'mầm bệnh', 'ký sinh trùng'],
        displayAnswer: 'vi khuẩn',
      },
      {
        id: 'l3f2',
        label: 'Câu b)',
        beforeText: 'b) Trong bể lọc nước, lớp',
        afterText: 'giúp khử mùi lạ và hấp thụ một số chất độc hại.',
        acceptedAnswers: ['than hoạt tính', 'than'],
        displayAnswer: 'than hoạt tính',
      },
      {
        id: 'l3f3',
        label: 'Câu c)',
        beforeText: 'c) Trước khi uống nước, chúng ta cần',
        afterText: 'rồi để nguội để tiêu diệt hết mầm bệnh.',
        acceptedAnswers: ['đun sôi', 'nấu sôi'],
        displayAnswer: 'đun sôi',
      },
      {
        id: 'l3f4',
        label: 'Câu d)',
        beforeText: 'd) Bảo vệ nguồn nước sạch là trách nhiệm của',
        afterText: 'trong cộng đồng.',
        acceptedAnswers: ['mọi người', 'tất cả mọi người', 'chúng ta', 'mỗi người'],
        displayAnswer: 'mọi người',
      },
    ],
    hint: 'Gợi ý cơ bản: a) sinh vật siêu nhỏ gây bệnh ("vi khuẩn" / "mầm bệnh"); b) loại than dùng lọc nước ("than hoạt tính"); c) làm nóng tới 100°C ("đun sôi"); d) ai cần chung tay bảo vệ ("mọi người").',
    explanation:
      'Đáp án chính xác: a) vi khuẩn (hoặc vi sinh vật / mầm bệnh); b) than hoạt tính; c) đun sôi; d) mọi người.',
  },
  {
    id: 'l3-q15',
    lessonId: 'lesson-03',
    level: 2,
    order: 15,
    type: 'matching',
    prompt:
      'Hãy nối mỗi hành động ở cột A với hệ quả thực tế tương ứng đối với nguồn nước ở cột B:',
    subtitle: 'Nối đúng 4 cặp hành động và hệ quả',
    points: 0.4,
    matchingLeft: [
      { id: '1', text: '1. Xả nước thải chưa xử lý ra sông hồ' },
      { id: '2', text: '2. Lọc nước đục rồi đun sôi để nguội' },
      { id: '3', text: '3. Lạm dụng thuốc trừ sâu trên đồng ruộng' },
      { id: '4', text: '4. Trồng cây xanh và thu gom rác ven bờ kênh' },
    ],
    matchingRight: [
      { id: 'A', text: 'A. Giúp giữ nguồn nước sạch, hạn chế xói mòn và rác trôi xuống nước' },
      { id: 'B', text: 'B. Hóa chất ngấm xuống đất và trôi ra ao hồ gây độc cho sinh vật' },
      { id: 'C', text: 'C. Làm nước chuyển màu đen, bốc mùi hôi và cá tôm bị chết' },
      { id: 'D', text: 'D. Loại bỏ được cặn bẩn và tiêu diệt vi khuẩn để uống an toàn' },
    ],
    correctMatches: {
      '1': ['C'],
      '2': ['D'],
      '3': ['B'],
      '4': ['A'],
    },
    hint: 'Gợi ý: Nước thải làm nước đen hôi; lọc rồi đun sôi giúp uống an toàn; thuốc trừ sâu ngấm xuống đất; trồng cây & gom rác giữ nước sạch.',
    explanation:
      'Nước thải chưa xử lý làm nước đen, hôi và cá chết; lọc rồi đun sôi giúp nước uống an toàn; thuốc trừ sâu làm nhiễm độc đất và ao hồ; trồng cây và gom rác giúp bảo vệ nguồn nước.',
  },

  // =========================================================================
  // MỨC 3: VẬN DỤNG THỰC TIỄN (Câu 16 -> Câu 20 | Tổng: 3.0 điểm)
  // =========================================================================
  {
    id: 'l3-q16',
    lessonId: 'lesson-03',
    level: 3,
    order: 16,
    type: 'multi_choice',
    prompt:
      'Sau trận mưa lũ lớn, nước giếng và nước ao quanh nhà bị vẩn đục, cuốn theo nhiều bùn đất. Gia đình em nên làm những việc nào dưới đây để có nước dùng an toàn?',
    subtitle: 'Chọn 2 đáp án đúng',
    points: 0.5,
    requiredSelectCount: 2,
    options: [
      {
        id: 'A',
        text: 'Dùng nước đục trực tiếp để rửa rau sống và đánh răng vì thấy không có mùi hôi.',
      },
      {
        id: 'B',
        text: 'Làm trong nước (lắng phèn hoặc lọc qua cát, sỏi, than), sau đó khử trùng và đun sôi mới uống.',
      },
      {
        id: 'C',
        text: 'Thau rửa, khử trùng giếng nước theo hướng dẫn của y tế và ưu tiên dùng nước sạch dự trữ.',
      },
      {
        id: 'D',
        text: 'Chỉ cần để chậu nước đục đứng yên 10 phút rồi múc lớp nước phía trên uống ngay.',
      },
    ],
    correctOptionIds: ['B', 'C'],
    hint: 'Gợi ý: Nước sau lũ chứa rất nhiều bùn đất và mầm bệnh nguy hiểm. Cần làm trong, khử trùng, đun sôi kỹ và vệ sinh lại giếng nước.',
    explanation:
      'Sau mưa lũ cần làm trong và lọc bỏ cặn bẩn rồi khử trùng, đun sôi kỹ trước khi ăn uống; đồng thời vệ sinh, khử trùng giếng theo hướng dẫn y tế và dùng nước sạch dự trữ.',
  },
  {
    id: 'l3-q17',
    lessonId: 'lesson-03',
    level: 3,
    order: 17,
    type: 'multi_choice',
    prompt:
      'Là học sinh lớp 4, em có thể thực hiện những việc làm thiết thực nào hằng ngày để góp phần bảo vệ nguồn nước sạch?',
    subtitle: 'Chọn 3 đáp án đúng',
    points: 0.5,
    requiredSelectCount: 3,
    options: [
      { id: 'A', text: 'Không vứt rác thải, vỏ bánh kẹo xuống mương nước, ao hồ hay sân trường.' },
      { id: 'B', text: 'Khóa vòi nước khi không sử dụng và báo người lớn khi thấy đường ống rò rỉ.' },
      { id: 'C', text: 'Đổ thức ăn thừa và dầu mỡ trực tiếp xuống bồn rửa cho nhanh sạch bát đĩa.' },
      { id: 'D', text: 'Tham gia dọn vệ sinh kênh mương, nhắc nhở bạn bè cùng giữ gìn nguồn nước sạch.' },
      { id: 'E', text: 'Tự ý xả nước máy thật mạnh để rửa đồ chơi ngoài sân suốt buổi chiều.' },
    ],
    correctOptionIds: ['A', 'B', 'D'],
    hint: 'Gợi ý: Đổ dầu mỡ xuống bồn rửa dễ gây tắc cống và ô nhiễm, còn xả nước chơi đùa gây lãng phí. Hãy chọn 3 hành động đẹp của học sinh chăm ngoan!',
    explanation:
      'Không vứt rác xuống nguồn nước, khóa vòi tiết kiệm nước và tham gia vệ sinh, tuyên truyền bảo vệ nguồn nước là 3 việc làm thiết thực phù hợp với học sinh lớp 4.',
  },
  {
    id: 'l3-q18',
    lessonId: 'lesson-03',
    level: 3,
    order: 18,
    type: 'essay',
    prompt: 'Thực hành thiết kế bình lọc nước đơn giản và nguyên tắc uống nước an toàn:',
    subtitle: 'Câu hỏi tự luận vận dụng (1,0 điểm · gồm 2 ý a và b)',
    points: 1.0,
    essayParts: [
      {
        id: 'l3p18a',
        label: 'Ý a (0,6 điểm)',
        prompt:
          'Khi tự làm bình lọc nước đơn giản từ chai nhựa cắt đáy lộn ngược gồm các lớp: bông gòn ở dưới cùng, tiếp theo là cát sạch, than hoạt tính và lớp sỏi nhỏ ở trên cùng. Theo em, lớp sỏi và cát giúp ích gì, còn lớp than hoạt tính có tác dụng gì trong bình lọc này?',
        points: 0.6,
        sampleAnswer:
          'Lớp sỏi và cát giúp giữ lại các hạt cặn, bùn đất, rác bẩn kích thước lớn đến nhỏ không tan trong nước. Lớp than hoạt tính có tác dụng hấp thụ chất độc hại, khử màu lạ và mùi hôi của nước.',
        keywordGroups: [
          ['cặn', 'bùn', 'rác', 'chất bẩn', 'không tan', 'giữ lại'],
          ['than hoạt tính', 'mùi', 'màu', 'chất độc', 'hấp thụ'],
        ],
      },
      {
        id: 'l3p18b',
        label: 'Ý b (0,4 điểm)',
        prompt:
          'Sau khi lọc qua chiếc bình trên, nước chảy xuống cốc đã trong hơn rất nhiều. Em có thể uống ngay cốc nước đó không? Vì sao và em cần làm thêm bước nào để đảm bảo an toàn?',
        points: 0.4,
        sampleAnswer:
          'Không thể uống ngay được vì bình lọc đơn giản không diệt được vi khuẩn và các chất độc hòa tan siêu nhỏ. Em cần đun sôi nước rồi để nguội (hoặc xử lý khử trùng đạt chuẩn) trước khi uống.',
        keywordGroups: [
          ['không', 'chưa', 'không thể'],
          ['vi khuẩn', 'mầm bệnh', 'chất hòa tan'],
          ['đun sôi', 'nấu sôi', 'khử trùng'],
        ],
      },
    ],
    hint: 'Gợi ý: Ý a nêu tác dụng giữ cặn của sỏi/cát và tác dụng khử màu, mùi, chất độc của than hoạt tính. Ý b khẳng định KHÔNG uống ngay vì còn vi khuẩn, và cần ĐUN SÔI.',
    explanation:
      'Ý a: Sỏi, cát giữ cặn bẩn không tan; than hoạt tính khử màu, mùi và hấp thụ chất độc. Ý b: Không uống ngay vì còn vi khuẩn/chất hòa tan; phải đun sôi để nguội trước khi uống.',
  },
  {
    id: 'l3-q19',
    lessonId: 'lesson-03',
    level: 3,
    order: 19,
    type: 'essay',
    prompt: 'Xử lý tình huống bảo vệ nguồn nước tại khu dân cư:',
    subtitle: 'Câu hỏi tự luận xử lý tình huống (0,5 điểm)',
    points: 0.5,
    essayParts: [
      {
        id: 'l3p19',
        label: 'Tình huống ở dòng mương gần nhà',
        prompt:
          'Cuối tuần, em thấy một bạn nhỏ định ném túi rác sinh hoạt và vỏ chai nhựa xuống dòng mương dẫn nước gần nhà. Bạn ấy nói: "Nước chảy liên tục nên rác sẽ trôi đi mất, không sao đâu!". Nếu ở đó, em sẽ khuyên bạn điều gì và giải thích tác hại của việc làm đó đối với nguồn nước và sức khỏe mọi người?',
        points: 0.5,
        sampleAnswer:
          'Em sẽ ngăn bạn lại và khuyên bạn mang túi rác bỏ vào thùng rác đúng nơi quy định. Giải thích: Rác không tự biến mất mà làm tắc dòng chảy, phân hủy gây ô nhiễm nguồn nước, làm cá tôm chết và tạo điều kiện cho vi khuẩn gây bệnh lây lan ảnh hưởng sức khỏe người dân.',
        keywordGroups: [
          ['thùng rác', 'đúng nơi', 'không vứt', 'ngăn', 'khuyên'],
          ['ô nhiễm', 'tắc', 'vi khuẩn', 'bệnh', 'sức khỏe', 'cá'],
        ],
      },
    ],
    hint: 'Gợi ý: Em nhớ nêu 2 ý: (1) Khuyên bạn bỏ rác vào thùng rác đúng nơi quy định; (2) Giải thích rác làm tắc mương, gây ô nhiễm nước, hại sinh vật và sức khỏe con người.',
    explanation:
      'Cần khuyên bạn bỏ rác đúng nơi quy định, không ném xuống mương vì rác gây tắc nghẽn dòng chảy, làm ô nhiễm nguồn nước, hại sinh vật và lây truyền bệnh tật cho con người.',
  },
  {
    id: 'l3-q20',
    lessonId: 'lesson-03',
    level: 3,
    order: 20,
    type: 'essay',
    prompt: 'Vận dụng kiến thức làm sạch và tiết kiệm nước trong gia đình:',
    subtitle: 'Câu hỏi tự luận kỹ năng sống (0,5 điểm)',
    points: 0.5,
    essayParts: [
      {
        id: 'l3p20',
        label: 'Tình huống ở gia đình em',
        prompt:
          'Giả sử khu phố nhà em vừa trải qua một trận mưa lớn khiến nước máy tạm thời hơi có cặn nhẹ và mùi clo hơn bình thường. Để bảo đảm an toàn khi nấu ăn và uống nước cho cả nhà, em sẽ đề xuất với bố mẹ cách xử lý nước như thế nào? Vì sao chúng ta phải luôn bảo vệ và dùng tiết kiệm nguồn nước sạch?',
        points: 0.5,
        sampleAnswer:
          'Em đề xuất bố mẹ lọc nước qua bình lọc (có than hoạt tính để khử mùi clo và giữ cặn), sau đó đun sôi để nguội trước khi uống. Chúng ta cần bảo vệ và tiết kiệm nước vì nguồn nước sạch có hạn, rất cần thiết cho sự sống và sức khỏe của con người, sinh vật.',
        keywordGroups: [
          ['lọc', 'than hoạt tính', 'đun sôi'],
          ['có hạn', 'sự sống', 'sức khỏe', 'tiết kiệm', 'bảo vệ'],
        ],
      },
    ],
    hint: 'Gợi ý: Em hãy nêu cách lọc sạch cặn/mùi (dùng bình lọc có than hoạt tính) rồi đun sôi để nguội, đồng thời giải thích nước sạch có hạn và rất quan trọng với sự sống.',
    explanation:
      'Nên lọc bỏ cặn và khử mùi clo bằng thiết bị lọc phù hợp rồi đun sôi để nguội khi uống. Nguồn nước sạch có hạn và giữ vai trò sống còn nên cần bảo vệ và tiết kiệm mỗi ngày.',
  },
];
