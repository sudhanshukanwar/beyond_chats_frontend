import { api } from '../api';

export const quizApi = api.injectEndpoints({
  endpoints: (build) => ({
    generateQuiz: build.mutation({
      query: ({ pdfId, quizType, numQuestions = 5, difficulty = 'medium' }) => ({
        url: '/quiz/generate',
        method: 'POST',
        body: { pdfId, quizType, numQuestions, difficulty },
      }),
      invalidatesTags: ['Quiz'],
    }),
    getMyQuizzes: build.query({
      query: () => ({ url: '/quiz/my-quizzes' }),
      providesTags: ['Quiz'],
    }),
    getQuiz: build.query({
      query: (id) => ({ url: `/quiz/${id}` }),
      providesTags: (res, err, id) => [{ type: 'Quiz', id }],
    }),
    submitQuiz: build.mutation({
      query: ({ id, answers }) => ({ url: `/quiz/${id}/submit`, method: 'POST', body: { answers } }),
      invalidatesTags: (res, err, { id }) => [{ type: 'Quiz', id }],
    }),
    getQuizAttempts: build.query({
      query: (id) => ({ url: `/quiz/${id}/attempts` }),
      providesTags: (res, err, id) => [{ type: 'Quiz', id }],
    }),
    deleteQuiz: build.mutation({
      query: (id) => ({ url: `/quiz/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Quiz'],
    }),
  }),
});

export const { useGenerateQuizMutation, useGetMyQuizzesQuery, useGetQuizQuery, useSubmitQuizMutation, useGetQuizAttemptsQuery, useDeleteQuizMutation } = quizApi;


