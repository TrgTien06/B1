// File tổng hợp toàn bộ câu hỏi ôn tập Tiếng Anh B1 (Phần 1-A, Phần 1-B, Phần 2-A Reading, Phần 2-B Cloze Text, Phần 2-C Writing, Phần 3 Listening)
const quizQuestions = [
    ...(typeof quizQuestionsPartA !== 'undefined' ? quizQuestionsPartA : []),
    ...(typeof quizQuestionsPartB !== 'undefined' ? quizQuestionsPartB : []),
    ...(typeof quizQuestionsReading !== 'undefined' ? quizQuestionsReading : []),
    ...(typeof quizQuestionsCloze !== 'undefined' ? quizQuestionsCloze : []),
    ...(typeof quizQuestionsWriting !== 'undefined' ? quizQuestionsWriting : []),
    ...(typeof quizQuestionsListening !== 'undefined' ? quizQuestionsListening : [])
];
