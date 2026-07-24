// File tổng hợp toàn bộ câu hỏi ôn tập Tiếng Anh B1 (Phần 1-A, Phần 1-B, Phần 2 Writing)
const quizQuestions = [
    ...(typeof quizQuestionsPartA !== 'undefined' ? quizQuestionsPartA : []),
    ...(typeof quizQuestionsPartB !== 'undefined' ? quizQuestionsPartB : []),
    ...(typeof quizQuestionsWriting !== 'undefined' ? quizQuestionsWriting : [])
];
