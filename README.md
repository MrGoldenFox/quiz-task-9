Summary:
This project is a full-stack quiz application built with the MERN stack. Users can take timed quizzes (either whole-quiz or per-question timers), submit answers, see their score, and review correct/incorrect answers. It demonstrates key concepts like state management in React, validation in forms, secure handling of quiz data, and backend evaluation logic.

<!-- Interview Questions & Answers -->

1. How do you manage multiple steps in a form?
   Use a currentStep state (or useReducer) to track progress. Store all data in the parent component and render step-specific UI conditionally. In this project, the quiz uses idx (question index) to display one question at a time while answers persist in state.

2. What is state lifting in React?
   Moving state up to a common ancestor so multiple children can share and update it. For example, answers are kept in the QuizPage parent and passed down to question components.

3. How do you create a countdown timer?
   Use useState for remaining seconds and useEffect with setInterval to decrement it. Clear the interval when time ends or the component unmounts. In this app, the <Timer> component handles both per-quiz and per-question timers.

4. How do you store quiz questions in MongoDB?
   With a schema: each quiz has title, description, optional timeLimitSeconds, perQuestionSeconds, and an array of questions (each containing text + multiple options with one marked isCorrect).

5. What is the best way to calculate scores?
   Compare each submitted answer index with the stored correct option index, count the matches, and compute percentage. The backend handles scoring to ensure security.

6. How do you show correct answers after submission?
   On submission, the backend returns a review object containing each question, the user’s choice, and the correct answer. The frontend then highlights correct (green) and incorrect (red) answers.

7. What is conditional rendering in React?
   Rendering components or UI elements based on conditions (e.g., result ? <Review/> : <Quiz/>). This is used to show either the quiz in progress or the results screen.

8. How do you validate user answers?
   Ensure only one correct option is marked per question when creating quizzes. On submission, check that answers array aligns with the number of questions. The backend also validates request body with Zod.

9. What are controlled components in forms?
   Inputs whose value is tied to React state (value={state} with onChange={setState}). This allows full control and validation. In the quiz app, option selections are stored in state.

10. How do you prevent timer skipping or cheating?
    Keep scoring logic on the backend (never trust frontend).
    Send submission time to server and compare with timeLimitSeconds.
    Disable inputs after time is over.
    Use server-side timestamps if stricter enforcement is required.
