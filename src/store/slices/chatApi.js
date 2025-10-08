import { api } from '../api';

export const chatApi = api.injectEndpoints({
  endpoints: (build) => ({
    createSession: build.mutation({
      query: (title) => ({ url: '/chat/sessions', method: 'POST', body: { title } }),
      invalidatesTags: ['Chat'],
    }),
    getSessions: build.query({
      query: () => ({ url: '/chat/sessions' }),
      providesTags: ['Chat'],
    }),
    getMessages: build.query({
      query: (sessionId) => ({ url: `/chat/sessions/${sessionId}/messages` }),
      providesTags: (res, err, id) => [{ type: 'Chat', id }],
    }),
    sendMessage: build.mutation({
      query: ({ sessionId, message, pdfId }) => ({
        url: `/chat/sessions/${sessionId}/messages`,
        method: 'POST',
        body: { message, pdfId },
      }),
      invalidatesTags: (res, err, { sessionId }) => [{ type: 'Chat', id: sessionId }],
    }),
    deleteSession: build.mutation({
      query: (sessionId) => ({ url: `/chat/sessions/${sessionId}`, method: 'DELETE' }),
      invalidatesTags: ['Chat'],
    }),
    updateSessionTitle: build.mutation({
      query: ({ sessionId, title }) => ({ url: `/chat/sessions/${sessionId}`, method: 'PUT', body: { title } }),
      invalidatesTags: ['Chat'],
    }),
  }),
});

export const { useCreateSessionMutation, useGetSessionsQuery, useGetMessagesQuery, useSendMessageMutation, useDeleteSessionMutation, useUpdateSessionTitleMutation } = chatApi;


