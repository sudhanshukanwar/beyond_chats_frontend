import { api } from '../api';

export const progressApi = api.injectEndpoints({
  endpoints: (build) => ({
    getDashboard: build.query({
      query: () => ({ url: '/progress/dashboard' }),
      providesTags: ['Progress'],
    }),
    updateProgress: build.mutation({
      query: (body) => ({ url: '/progress/update', method: 'POST', body }),
      invalidatesTags: ['Progress'],
    }),
    getTopicProgress: build.query({
      query: (topic) => ({ url: `/progress/topic/${encodeURIComponent(topic)}` }),
      providesTags: ['Progress'],
    }),
    getAnalytics: build.query({
      query: (period = '30') => ({ url: `/progress/analytics?period=${period}` }),
      providesTags: ['Progress'],
    }),
    resetTopic: build.mutation({
      query: (topic) => ({ url: `/progress/topic/${encodeURIComponent(topic)}`, method: 'DELETE' }),
      invalidatesTags: ['Progress'],
    }),
  }),
});

export const { useGetDashboardQuery, useUpdateProgressMutation, useGetTopicProgressQuery, useGetAnalyticsQuery, useResetTopicMutation } = progressApi;


