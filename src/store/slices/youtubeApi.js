import { api } from '../api';

export const youtubeApi = api.injectEndpoints({
  endpoints: (build) => ({
    getRecommendations: build.query({
      query: ({ pdfId, maxResults = 10 }) => ({ url: `/youtube/recommendations/${pdfId}?maxResults=${maxResults}` }),
      providesTags: ['YouTube'],
    }),
    getMyRecommendations: build.query({
      query: () => ({ url: '/youtube/my-recommendations' }),
      providesTags: ['YouTube'],
    }),
    searchVideos: build.query({
      query: ({ q, maxResults = 10 }) => ({ url: `/youtube/search?q=${encodeURIComponent(q)}&maxResults=${maxResults}` }),
      providesTags: ['YouTube'],
    }),
  }),
});

export const { useGetRecommendationsQuery, useGetMyRecommendationsQuery, useSearchVideosQuery } = youtubeApi;


